const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

// Serve static files from public directory
app.use(express.static(path.join(__dirname, 'public')));

// Game state
const gameState = {
    players: {},
    bullets: [],
    shapes: [],
    walls: [],
    gameWidth: 2000,
    gameHeight: 2000
};

// Game configuration
const TANK_SIZE = 30;
const TANK_SPEED = 3;
const BULLET_SPEED = 8;
const BULLET_SIZE = 8;
const BULLET_LIFETIME = 3000; // 3 seconds
const MAX_HEALTH = 100;
const TANK_DAMAGE = 25;

// Shape and leveling configuration - Updated for new leveling system
const SHAPES = {
    CIRCLE: { size: 20, exp: 10, color: '#4CAF50', maxHealth: 50 },
    TRIANGLE: { size: 25, exp: 20, color: '#FF9800', maxHealth: 100 },
    STAR: { size: 30, exp: 50, color: '#9C27B0', maxHealth: 150 }
};
// New leveling: 10 circles (100 exp) + 5 triangles (100 exp) + 1 star (50 exp) = 250 exp per level
const EXP_TO_LEVEL = [0, 250, 500, 750, 1000, 1250, 1500, 1750, 2000, 2250, 2500, 2750, 3000];
const MAX_SHAPES = 15;

// Wall configuration
const WALL_THICKNESS = 30;

// Utility functions
function generateId() {
    return Math.random().toString(36).substr(2, 9);
}

function distance(pos1, pos2) {
    const dx = pos1.x - pos2.x;
    const dy = pos1.y - pos2.y;
    return Math.sqrt(dx * dx + dy * dy);
}

function checkCollision(obj1, obj2, size1, size2) {
    return distance(obj1, obj2) < (size1 + size2) / 2;
}

// Create a new player
function createPlayer(id, x = null, y = null) {
    return {
        id: id,
        x: x || Math.random() * (gameState.gameWidth - TANK_SIZE) + TANK_SIZE/2,
        y: y || Math.random() * (gameState.gameHeight - TANK_SIZE) + TANK_SIZE/2,
        angle: 0,
        health: MAX_HEALTH,
        score: 0,
        level: 1,
        exp: 0,
        color: `hsl(${Math.random() * 360}, 70%, 50%)`,
        name: `Tank${Math.floor(Math.random() * 1000)}`,
        kills: { circles: 0, triangles: 0, stars: 0 } // Track kills for new leveling system
    };
}

// Calculate level from experience
function calculateLevel(exp) {
    // This function is now replaced by the new kill-based leveling system
    // Kept for compatibility but not used in the new system
    for (let i = EXP_TO_LEVEL.length - 1; i >= 0; i--) {
        if (exp >= EXP_TO_LEVEL[i]) {
            return Math.min(i + 1, 20); // Increased cap to level 20
        }
    }
    return 1;
}

// New leveling function based on kills
function calculateLevelFromKills(kills) {
    const completeSets = Math.min(
        Math.floor(kills.circles / 10),
        Math.floor(kills.triangles / 5),
        Math.floor(kills.stars / 1)
    );
    return completeSets + 1;
}

// Create a shape
function createShape() {
    const shapeTypes = Object.keys(SHAPES);
    const randomType = shapeTypes[Math.floor(Math.random() * shapeTypes.length)];
    const config = SHAPES[randomType];
    
    return {
        id: generateId(),
        type: randomType,
        x: Math.random() * (gameState.gameWidth - config.size) + config.size/2,
        y: Math.random() * (gameState.gameHeight - config.size) + config.size/2,
        health: config.maxHealth,
        maxHealth: config.maxHealth,
        size: config.size,
        exp: config.exp,
        color: config.color
    };
}

// Spawn shapes if needed
function spawnShapes() {
    while (gameState.shapes.length < MAX_SHAPES) {
        gameState.shapes.push(createShape());
    }
}

// Create walls
function createWalls() {
    gameState.walls = [];
    
    // Create many more interior walls for better gameplay
    const walls = [
        // Horizontal walls
        { x: 400, y: 300, width: 200, height: WALL_THICKNESS },
        { x: 1200, y: 500, width: 300, height: WALL_THICKNESS },
        { x: 600, y: 800, width: 150, height: WALL_THICKNESS },
        { x: 1000, y: 1200, width: 250, height: WALL_THICKNESS },
        { x: 300, y: 1400, width: 200, height: WALL_THICKNESS },
        { x: 100, y: 400, width: 180, height: WALL_THICKNESS },
        { x: 800, y: 150, width: 120, height: WALL_THICKNESS },
        { x: 1500, y: 350, width: 160, height: WALL_THICKNESS },
        { x: 250, y: 1000, width: 140, height: WALL_THICKNESS },
        { x: 1300, y: 900, width: 200, height: WALL_THICKNESS },
        { x: 50, y: 700, width: 100, height: WALL_THICKNESS },
        { x: 1700, y: 600, width: 150, height: WALL_THICKNESS },
        
        // Vertical walls
        { x: 500, y: 600, width: WALL_THICKNESS, height: 200 },
        { x: 1400, y: 200, width: WALL_THICKNESS, height: 300 },
        { x: 800, y: 1000, width: WALL_THICKNESS, height: 250 },
        { x: 200, y: 900, width: WALL_THICKNESS, height: 150 },
        { x: 1600, y: 1100, width: WALL_THICKNESS, height: 200 },
        { x: 350, y: 500, width: WALL_THICKNESS, height: 180 },
        { x: 900, y: 300, width: WALL_THICKNESS, height: 120 },
        { x: 1100, y: 750, width: WALL_THICKNESS, height: 160 },
        { x: 650, y: 1300, width: WALL_THICKNESS, height: 140 },
        { x: 1500, y: 800, width: WALL_THICKNESS, height: 200 },
        { x: 100, y: 1200, width: WALL_THICKNESS, height: 100 },
        { x: 1800, y: 400, width: WALL_THICKNESS, height: 150 },
        
        // Square/rectangular blocks
        { x: 700, y: 650, width: 80, height: 80 },
        { x: 1300, y: 1300, width: 100, height: 60 },
        { x: 150, y: 150, width: 60, height: 100 },
        { x: 1650, y: 250, width: 70, height: 70 }
    ];
    
    gameState.walls = walls;
}

// Check collision with walls
function checkWallCollision(x, y, size) {
    for (const wall of gameState.walls) {
        if (x - size/2 < wall.x + wall.width &&
            x + size/2 > wall.x &&
            y - size/2 < wall.y + wall.height &&
            y + size/2 > wall.y) {
            return true;
        }
    }
    return false;
}

// Socket.io connection handling
io.on('connection', (socket) => {
    console.log('Player connected:', socket.id);

    // Create new player
    gameState.players[socket.id] = createPlayer(socket.id);
    
    // Spawn shapes if needed
    spawnShapes();
    
    // Create walls if they don't exist
    if (gameState.walls.length === 0) {
        createWalls();
    }
    
    // Send initial game state to new player
    socket.emit('gameState', {
        players: gameState.players,
        bullets: gameState.bullets,
        shapes: gameState.shapes,
        walls: gameState.walls,
        gameWidth: gameState.gameWidth,
        gameHeight: gameState.gameHeight,
        playerId: socket.id
    });

    // Notify other players of new player
    socket.broadcast.emit('playerJoined', gameState.players[socket.id]);

    // Handle player movement
    socket.on('playerMove', (data) => {
        const player = gameState.players[socket.id];
        if (!player || player.health <= 0) return;

        const { keys, mouseAngle } = data;
        let newX = player.x;
        let newY = player.y;

        // Handle movement based on keys pressed
        if (keys.w || keys.ArrowUp) newY -= TANK_SPEED;
        if (keys.s || keys.ArrowDown) newY += TANK_SPEED;
        if (keys.a || keys.ArrowLeft) newX -= TANK_SPEED;
        if (keys.d || keys.ArrowRight) newX += TANK_SPEED;

        // Boundary checking
        newX = Math.max(TANK_SIZE/2, Math.min(gameState.gameWidth - TANK_SIZE/2, newX));
        newY = Math.max(TANK_SIZE/2, Math.min(gameState.gameHeight - TANK_SIZE/2, newY));

        // Wall collision checking
        if (!checkWallCollision(newX, newY, TANK_SIZE)) {
            // Update player position and angle
            player.x = newX;
            player.y = newY;
        }
        player.angle = mouseAngle;

        // Broadcast updated position to all players
        io.emit('playerUpdate', {
            id: socket.id,
            x: player.x,
            y: player.y,
            angle: player.angle
        });
    });

    // Handle shooting
    socket.on('playerShoot', (data) => {
        const player = gameState.players[socket.id];
        if (!player || player.health <= 0) return;

        const { mouseAngle } = data;
        const bullet = {
            id: generateId(),
            x: player.x + Math.cos(mouseAngle) * TANK_SIZE/2,
            y: player.y + Math.sin(mouseAngle) * TANK_SIZE/2,
            vx: Math.cos(mouseAngle) * BULLET_SPEED,
            vy: Math.sin(mouseAngle) * BULLET_SPEED,
            playerId: socket.id,
            createdAt: Date.now()
        };

        gameState.bullets.push(bullet);
        io.emit('bulletCreated', bullet);
    });

    // Handle player disconnect
    socket.on('disconnect', () => {
        console.log('Player disconnected:', socket.id);
        delete gameState.players[socket.id];
        socket.broadcast.emit('playerLeft', socket.id);
    });

    // Handle player name setting
    socket.on('setPlayerName', (name) => {
        const player = gameState.players[socket.id];
        if (player && name && name.trim()) {
            player.name = name.trim().substring(0, 15); // Limit name length
            // Send updated player data to all clients
            socket.broadcast.emit('playerJoined', player);
            socket.emit('gameState', {
                players: gameState.players,
                bullets: gameState.bullets,
                shapes: gameState.shapes,
                walls: gameState.walls,
                gameWidth: gameState.gameWidth,
                gameHeight: gameState.gameHeight,
                playerId: socket.id
            });
        }
    });

    // Handle auto-shoot toggle
    socket.on('autoShootToggle', (enabled) => {
        const player = gameState.players[socket.id];
        if (player) {
            player.autoShoot = enabled;
        }
    });

    // Handle respawn
    socket.on('respawn', () => {
        const player = gameState.players[socket.id];
        if (player) {
            // Reset player
            player.x = Math.random() * (gameState.gameWidth - TANK_SIZE) + TANK_SIZE/2;
            player.y = Math.random() * (gameState.gameHeight - TANK_SIZE) + TANK_SIZE/2;
            player.health = MAX_HEALTH;
            player.autoShoot = false;
            // Keep level and exp on respawn
            
            io.emit('playerRespawned', player);
        }
    });
});

// Game loop for bullet physics and collision detection
setInterval(() => {
    // Update bullets
    gameState.bullets = gameState.bullets.filter(bullet => {
        // Update bullet position
        bullet.x += bullet.vx;
        bullet.y += bullet.vy;

        // Remove bullets that are out of bounds, hit walls, or too old
        if (bullet.x < 0 || bullet.x > gameState.gameWidth || 
            bullet.y < 0 || bullet.y > gameState.gameHeight ||
            checkWallCollision(bullet.x, bullet.y, BULLET_SIZE) ||
            Date.now() - bullet.createdAt > BULLET_LIFETIME) {
            io.emit('bulletRemoved', bullet.id);
            return false;
        }

        // Check collision with players
        for (let playerId in gameState.players) {
            const player = gameState.players[playerId];
            if (player.id === bullet.playerId || player.health <= 0) continue;

            if (checkCollision(bullet, player, BULLET_SIZE, TANK_SIZE)) {
                // No knockback - just damage the player
                player.health -= TANK_DAMAGE;
                
                // Award points to shooter
                if (gameState.players[bullet.playerId]) {
                    gameState.players[bullet.playerId].score += 10;
                }

                // Check if player is destroyed
                if (player.health <= 0) {
                    if (gameState.players[bullet.playerId]) {
                        gameState.players[bullet.playerId].score += 50; // Kill bonus
                    }
                    io.emit('playerDestroyed', {
                        playerId: playerId,
                        killerId: bullet.playerId
                    });
                } else {
                    io.emit('playerDamaged', {
                        playerId: playerId,
                        health: player.health
                    });
                }

                // Remove bullet and emit cannon destruction effect
                io.emit('bulletRemoved', {
                    bulletId: bullet.id,
                    hitTarget: true,
                    x: bullet.x,
                    y: bullet.y
                });
                
                // Emit cannon destruction effect
                io.emit('cannonDestroyed', {
                    x: bullet.x,
                    y: bullet.y
                });
                return false;
            }
        }

        // Check collision with shapes
        for (let i = 0; i < gameState.shapes.length; i++) {
            const shape = gameState.shapes[i];
            if (checkCollision(bullet, shape, BULLET_SIZE, shape.size)) {
                // No knockback - shapes stay in place when hit
                // Damage shape
                shape.health -= TANK_DAMAGE;
                
                // Check if shape is destroyed
                if (shape.health <= 0) {
                    // Award experience to shooter using new leveling system
                    if (gameState.players[bullet.playerId]) {
                        const player = gameState.players[bullet.playerId];
                        
                        // Track kills by type
                        if (shape.type === 'CIRCLE') {
                            player.kills.circles++;
                        } else if (shape.type === 'TRIANGLE') {
                            player.kills.triangles++;
                        } else if (shape.type === 'STAR') {
                            player.kills.stars++;
                        }
                        
                        // Award exp and score
                        player.exp += shape.exp;
                        player.score += shape.exp;
                        
                        // Calculate level based on new system: 10 circles + 5 triangles + 1 star = 1 level
                        const completeSets = Math.min(
                            Math.floor(player.kills.circles / 10),
                            Math.floor(player.kills.triangles / 5),
                            Math.floor(player.kills.stars / 1)
                        );
                        const newLevel = completeSets + 1;
                        const leveledUp = newLevel > player.level;
                        player.level = newLevel;
                        
                        if (leveledUp && player.level <= 20) { // Increased level cap
                            // Increase tank size with level (5% per level)
                            player.tankSize = TANK_SIZE * (1 + (player.level - 1) * 0.05);
                            
                            io.emit('playerLevelUp', {
                                playerId: bullet.playerId,
                                level: player.level,
                                exp: player.exp,
                                tankSize: player.tankSize,
                                kills: player.kills
                            });
                        } else {
                            io.emit('playerExpGained', {
                                playerId: bullet.playerId,
                                exp: player.exp,
                                gained: shape.exp,
                                kills: player.kills
                            });
                        }
                    }
                    
                    // Remove shape and spawn new one
                    gameState.shapes.splice(i, 1);
                    gameState.shapes.push(createShape());
                    io.emit('shapeDestroyed', shape.id);
                    io.emit('shapeSpawned', gameState.shapes[gameState.shapes.length - 1]);
                } else {
                    io.emit('shapeDamaged', {
                        shapeId: shape.id,
                        health: shape.health
                    });
                }

                // Remove bullet and emit cannon destruction effect
                io.emit('bulletRemoved', {
                    bulletId: bullet.id,
                    hitTarget: true,
                    x: bullet.x,
                    y: bullet.y
                });
                
                // Emit cannon destruction effect
                io.emit('cannonDestroyed', {
                    x: bullet.x,
                    y: bullet.y
                });
                return false;
            }
        }

        return true;
    });

    // Simplified player update - removed velocity system for better performance
    for (let playerId in gameState.players) {
        const player = gameState.players[playerId];
        
        // Handle auto-shoot
        if (player.autoShoot && Date.now() - (player.lastAutoShot || 0) > 150) {
            const bullet = {
                id: generateId(),
                x: player.x + Math.cos(player.angle) * TANK_SIZE/2,
                y: player.y + Math.sin(player.angle) * TANK_SIZE/2,
                vx: Math.cos(player.angle) * BULLET_SPEED,
                vy: Math.sin(player.angle) * BULLET_SPEED,
                playerId: playerId,
                createdAt: Date.now()
            };
            
            gameState.bullets.push(bullet);
            io.emit('bulletCreated', bullet);
            player.lastAutoShot = Date.now();
        }
    }
    
    // Reduced update frequency - broadcast bullet updates every 2 frames for better performance
    if (gameLoopCounter % 2 === 0) {
        io.emit('bulletsUpdate', gameState.bullets);
    }

}, 1000/60); // 60 FPS server tick rate

// Add game loop counter for optimizations
let gameLoopCounter = 0;
setInterval(() => {
    gameLoopCounter++;
}, 1000/60);

// Start server
const PORT = process.env.PORT || 5000;
server.listen(PORT, '0.0.0.0', () => {
    console.log(`Tank game server running on port ${PORT}`);
});