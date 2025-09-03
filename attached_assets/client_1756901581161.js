// Enhanced Input handling with smooth animations
class InputHandler {
    constructor(canvas) {
        this.canvas = canvas;
        this.keys = {};
        this.mousePos = { x: 0, y: 0 };
        this.mouseAngle = 0;
        this.lastShootTime = 0;
        this.shootCooldown = 100; // ms between shots
        
        this.setupEventListeners();
    }
    
    setupEventListeners() {
        // Keyboard events with enhanced handling
        window.addEventListener('keydown', (e) => {
            this.keys[e.key] = true;
            this.keys[e.code] = true;
            
            // Handle Q key for auto-shoot toggle with enhanced feedback
            if (e.key.toLowerCase() === 'q' && !e.repeat && socket && socket.connected) {
                autoShootEnabled = !autoShootEnabled;
                socket.emit('autoShootToggle', autoShootEnabled);
                this.showAutoShootStatus();
                
                // Add visual feedback to game
                if (game) {
                    game.addScreenShake(3, 100);
                }
            }
            
            // Prevent default for movement keys
            if (['w', 'a', 's', 'd', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
                e.preventDefault();
            }
        });
        
        window.addEventListener('keyup', (e) => {
            this.keys[e.key] = false;
            this.keys[e.code] = false;
        });
        
        // Enhanced mouse events
        this.canvas.addEventListener('mousemove', (e) => {
            const rect = this.canvas.getBoundingClientRect();
            this.mousePos.x = e.clientX - rect.left;
            this.mousePos.y = e.clientY - rect.top;
            this.updateMouseAngle();
        });
        
        this.canvas.addEventListener('click', (e) => {
            this.handleShoot();
        });
        
        // Enhanced touch support for mobile
        this.canvas.addEventListener('touchstart', (e) => {
            e.preventDefault();
            const touch = e.touches[0];
            const rect = this.canvas.getBoundingClientRect();
            this.mousePos.x = touch.clientX - rect.left;
            this.mousePos.y = touch.clientY - rect.top;
            this.updateMouseAngle();
            this.handleShoot();
        });
        
        this.canvas.addEventListener('touchmove', (e) => {
            e.preventDefault();
            const touch = e.touches[0];
            const rect = this.canvas.getBoundingClientRect();
            this.mousePos.x = touch.clientX - rect.left;
            this.mousePos.y = touch.clientY - rect.top;
            this.updateMouseAngle();
        });
        
        // Prevent context menu
        this.canvas.addEventListener('contextmenu', (e) => {
            e.preventDefault();
        });
    }
    
    // Enhanced shooting with cooldown and effects
    handleShoot() {
        const now = Date.now();
        if (socket && socket.connected && now - this.lastShootTime > this.shootCooldown) {
            socket.emit('playerShoot', { mouseAngle: this.mouseAngle });
            this.lastShootTime = now;
            
            // Add visual feedback
            if (game) {
                game.addScreenShake(2, 50);
            }
        }
    }
    
    // Enhanced auto-shoot status with better animation
    showAutoShootStatus() {
        const notification = document.createElement('div');
        notification.textContent = autoShootEnabled ? '⚡ AUTO-FIRE: ON ⚡' : '❌ AUTO-FIRE: OFF ❌';
        notification.style.cssText = `
            position: fixed;
            top: 20%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: ${autoShootEnabled ? 
                'linear-gradient(45deg, #4CAF50, #66BB6A)' : 
                'linear-gradient(45deg, #F44336, #EF5350)'};
            color: white;
            padding: 20px 30px;
            border-radius: 15px;
            font-size: 18px;
            font-weight: bold;
            z-index: 1000;
            box-shadow: 0 8px 25px rgba(0, 0, 0, 0.3);
            border: 2px solid rgba(255, 255, 255, 0.2);
            animation: autoShootNotification 2.5s ease-out forwards;
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 2500);
    }
    
    updateMouseAngle() {
        if (game && game.playerId && game.players[game.playerId]) {
            const player = game.players[game.playerId];
            const playerScreen = game.worldToScreen(player.x, player.y);
            
            const dx = this.mousePos.x - playerScreen.x;
            const dy = this.mousePos.y - playerScreen.y;
            this.mouseAngle = Math.atan2(dy, dx);
        }
    }
    
    getInputState() {
        return {
            keys: { ...this.keys },
            mouseAngle: this.mouseAngle
        };
    }
}

// Enhanced Socket.io client
let socket = null;

// UI elements
const healthValue = document.getElementById('healthValue');
const scoreValue = document.getElementById('scoreValue');
const levelValue = document.getElementById('levelValue');
const expValue = document.getElementById('expValue');
const expNeeded = document.getElementById('expNeeded');
const playerCountValue = document.getElementById('playerCountValue');
const respawnScreen = document.getElementById('respawnScreen');
const finalScore = document.getElementById('finalScore');
const respawnBtn = document.getElementById('respawnBtn');

// Lobby elements
const lobbyScreen = document.getElementById('lobbyScreen');
const playerNameInput = document.getElementById('playerName');
const joinGameBtn = document.getElementById('joinGameBtn');
const onlineCount = document.getElementById('onlineCount');

// Game state tracking
let playerScore = 0;
let playerLevel = 1;
let playerExp = 0;
let isAlive = true;
let inLobby = true;
let autoShootEnabled = false;

// Experience thresholds for leveling
const EXP_TO_LEVEL = [0, 100, 300, 600, 1000, 1500, 2100, 2800, 3600, 4500, 5500];

// Enhanced lobby functions
function showLobby() {
    lobbyScreen.classList.remove('hidden');
    lobbyScreen.style.animation = 'fadeIn 0.5s ease-out';
    inLobby = true;
    
    const instructions = document.getElementById('instructions');
    if (instructions) {
        instructions.classList.remove('hidden');
        instructions.style.animation = 'slideInRight 0.5s ease-out';
    }
}

function hideLobby() {
    lobbyScreen.style.animation = 'fadeOut 0.5s ease-out';
    setTimeout(() => {
        lobbyScreen.classList.add('hidden');
    }, 500);
    inLobby = false;
    
    const instructions = document.getElementById('instructions');
    if (instructions) {
        instructions.style.animation = 'slideOutRight 0.5s ease-out';
        setTimeout(() => {
            instructions.classList.add('hidden');
        }, 500);
    }
}

function joinGame() {
    const playerName = playerNameInput.value.trim() || 'Tank Commander';
    
    // Enhanced join button animation
    joinGameBtn.style.transform = 'scale(0.95)';
    joinGameBtn.style.background = 'linear-gradient(45deg, #45a049, #4CAF50)';
    
    setTimeout(() => {
        joinGameBtn.style.transform = 'scale(1)';
        joinGameBtn.style.background = 'linear-gradient(45deg, #4CAF50, #45a049)';
    }, 150);
    
    // Connect to server
    socket = io();
    setupSocketEvents();
    
    // Wait for connection then send player name
    socket.on('connect', () => {
        socket.emit('setPlayerName', playerName);
    });
    
    hideLobby();
}

// Initialize lobby on page load
showLobby();

// Enhanced lobby event listeners
joinGameBtn.addEventListener('click', joinGame);
playerNameInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        joinGame();
    }
});

// Enhanced socket setup function
function setupSocketEvents() {
    socket.on('connect', () => {
        console.log('🔗 Connected to battle server');
    });

    socket.on('gameState', (gameState) => {
        if (game) {
            game.setGameState(gameState);
            updatePlayerCount();
            updateUI();
        }
    });

    socket.on('playerJoined', (player) => {
        if (game) {
            game.addPlayer(player);
            updatePlayerCount();
            showPlayerJoinedNotification(player.name);
        }
    });

    socket.on('playerLeft', (playerId) => {
        if (game) {
            game.removePlayer(playerId);
            updatePlayerCount();
        }
    });

    socket.on('playerUpdate', (playerData) => {
        if (game) {
            game.updatePlayer(playerData);
        }
    });

    socket.on('bulletCreated', (bullet) => {
        if (game) {
            game.addBullet(bullet);
        }
    });

    socket.on('bulletRemoved', (data) => {
        if (game) {
            if (typeof data === 'string') {
                game.removeBullet(data);
            } else {
                game.removeBullet(data.bulletId);
                if (data.hitTarget && data.x && data.y) {
                    game.addCannonDestruction(data.x, data.y);
                }
            }
        }
    });

    socket.on('bulletsUpdate', (bullets) => {
        if (game) {
            game.setBullets(bullets);
        }
    });

    socket.on('playerDamaged', (data) => {
        if (game) {
            game.updatePlayerHealth(data.playerId, data.health);
            
            if (data.playerId === game.playerId) {
                updateUI();
                showDamageEffect();
            }
        }
    });

    socket.on('playerDestroyed', (data) => {
        if (game) {
            if (game.players[data.killerId]) {
                game.players[data.killerId].score += 50;
            }
            
            if (data.playerId === game.playerId) {
                isAlive = false;
                showRespawnScreen();
                game.addScreenShake(20, 500);
            }
        }
    });

    socket.on('playerRespawned', (player) => {
        if (game) {
            game.respawnPlayer(player);
            
            if (player.id === game.playerId) {
                isAlive = true;
                hideRespawnScreen();
                updateUI();
                showRespawnEffect();
            }
        }
    });

    // Shape event listeners
    socket.on('shapeSpawned', (shape) => {
        if (game) {
            game.addShape(shape);
        }
    });

    socket.on('shapeDestroyed', (shapeId) => {
        if (game) {
            game.removeShape(shapeId);
        }
    });

    socket.on('shapeDamaged', (data) => {
        if (game) {
            game.updateShapeHealth(data.shapeId, data.health);
        }
    });

    // Removed shape position updates since shapes no longer move

    // Enhanced leveling event listeners
    socket.on('playerLevelUp', (data) => {
        if (game && data.playerId === game.playerId) {
            playerLevel = data.level;
            playerExp = data.exp;
            updateUI();
            showLevelUpEffect();
            game.addScreenShake(8, 300);
        }
    });

    socket.on('playerExpGained', (data) => {
        if (game && data.playerId === game.playerId) {
            playerExp = data.exp;
            updateUI();
            showExpGainEffect(data.gained);
        }
    });
    
    socket.on('cannonDestroyed', (data) => {
        if (game) {
            game.addCannonDestruction(data.x, data.y);
        }
    });
    
    socket.on('hitEffect', (data) => {
        if (game) {
            game.addHitEffect(data.x, data.y, data.type || 'hit');
        }
    });

    socket.on('disconnect', () => {
        console.log('❌ Disconnected from server');
        showLobby();
    });
}

// Optimized input handling with 30 FPS for better performance
setInterval(() => {
    if (socket && socket.connected && inputHandler && isAlive) {
        const inputState = inputHandler.getInputState();
        socket.emit('playerMove', inputState);
    }
}, 1000/30); // Reduced to 30 FPS for less network load

// Enhanced UI functions with animations
function updateUI() {
    if (game && game.playerId && game.players[game.playerId]) {
        const player = game.players[game.playerId];
        
        // Animated health update
        const newHealth = Math.max(0, Math.round(player.health));
        if (newHealth !== parseInt(healthValue.textContent)) {
            healthValue.style.transform = 'scale(1.1)';
            setTimeout(() => {
                healthValue.style.transform = 'scale(1)';
            }, 200);
        }
        healthValue.textContent = newHealth;
        
        // Animated score update
        if (player.score > playerScore) {
            scoreValue.classList.add('score-popup');
            setTimeout(() => scoreValue.classList.remove('score-popup'), 600);
        }
        scoreValue.textContent = player.score;
        
        levelValue.textContent = player.level || 1;
        expValue.textContent = player.exp || 0;
        
        const nextLevelExp = EXP_TO_LEVEL[player.level] || EXP_TO_LEVEL[EXP_TO_LEVEL.length - 1];
        expNeeded.textContent = nextLevelExp;
        
        playerScore = player.score;
        playerLevel = player.level || 1;
        playerExp = player.exp || 0;
        
        // Enhanced low health warning
        const healthElement = document.getElementById('health');
        if (player.health <= 25) {
            healthElement.classList.add('low-health');
        } else {
            healthElement.classList.remove('low-health');
        }
    }
}

// Enhanced effect functions
function showLevelUpEffect() {
    const notification = document.createElement('div');
    notification.innerHTML = `
        <div style="font-size: 28px; margin-bottom: 10px;">🎉 LEVEL UP! 🎉</div>
        <div style="font-size: 20px;">Level ${playerLevel}</div>
        <div style="font-size: 14px; margin-top: 5px;">New abilities unlocked!</div>
    `;
    notification.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: linear-gradient(45deg, #FFD700, #FFA500, #FF8C00);
        color: #000;
        padding: 25px 40px;
        border-radius: 20px;
        font-weight: bold;
        z-index: 1000;
        box-shadow: 0 0 40px rgba(255, 215, 0, 0.8), 0 0 80px rgba(255, 215, 0, 0.4);
        border: 3px solid rgba(255, 255, 255, 0.8);
        text-align: center;
        animation: levelUpExplosion 3s ease-out forwards;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        if (notification.parentNode) {
            notification.parentNode.removeChild(notification);
        }
    }, 3000);
}

function showExpGainEffect(gained) {
    const notification = document.createElement('div');
    notification.textContent = `+${gained} EXP`;
    notification.style.cssText = `
        position: fixed;
        top: 25%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: linear-gradient(45deg, #9C27B0, #E91E63);
        color: white;
        padding: 12px 25px;
        border-radius: 12px;
        font-size: 20px;
        font-weight: bold;
        z-index: 1000;
        box-shadow: 0 4px 20px rgba(156, 39, 176, 0.4);
        border: 2px solid rgba(255, 255, 255, 0.2);
        animation: expGainFloat 2s ease-out forwards;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        if (notification.parentNode) {
            notification.parentNode.removeChild(notification);
        }
    }, 2000);
}

function showDamageEffect() {
    const overlay = document.createElement('div');
    overlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: radial-gradient(circle, transparent 60%, rgba(255, 0, 0, 0.3) 100%);
        pointer-events: none;
        z-index: 500;
        animation: damageFlash 0.3s ease-out;
    `;
    
    document.body.appendChild(overlay);
    
    setTimeout(() => {
        if (overlay.parentNode) {
            overlay.parentNode.removeChild(overlay);
        }
    }, 300);
}

function showRespawnEffect() {
    const notification = document.createElement('div');
    notification.innerHTML = `
        <div style="font-size: 24px;">🚀 RESPAWNED 🚀</div>
        <div style="font-size: 16px; margin-top: 5px;">Ready for battle!</div>
    `;
    notification.style.cssText = `
        position: fixed;
        top: 30%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: linear-gradient(45deg, #4CAF50, #66BB6A);
        color: white;
        padding: 20px 30px;
        border-radius: 15px;
        font-weight: bold;
        z-index: 1000;
        box-shadow: 0 8px 25px rgba(76, 175, 80, 0.4);
        border: 2px solid rgba(255, 255, 255, 0.2);
        text-align: center;
        animation: respawnBounce 2s ease-out forwards;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        if (notification.parentNode) {
            notification.parentNode.removeChild(notification);
        }
    }, 2000);
}

function showPlayerJoinedNotification(playerName) {
    const notification = document.createElement('div');
    notification.textContent = `🎮 ${playerName} joined the battle!`;
    notification.style.cssText = `
        position: fixed;
        top: 10%;
        right: 20px;
        background: linear-gradient(45deg, #2196F3, #64B5F6);
        color: white;
        padding: 12px 20px;
        border-radius: 10px;
        font-size: 14px;
        font-weight: bold;
        z-index: 1000;
        box-shadow: 0 4px 15px rgba(33, 150, 243, 0.3);
        border: 1px solid rgba(255, 255, 255, 0.2);
        animation: slideInFromRight 3s ease-out forwards;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        if (notification.parentNode) {
            notification.parentNode.removeChild(notification);
        }
    }, 3000);
}

function updatePlayerCount() {
    if (game) {
        const count = Object.keys(game.players).length;
        playerCountValue.textContent = count;
        
        // Animate count change
        if (count !== parseInt(playerCountValue.dataset.lastCount || '0')) {
            playerCountValue.style.transform = 'scale(1.2)';
            setTimeout(() => {
                playerCountValue.style.transform = 'scale(1)';
            }, 200);
            playerCountValue.dataset.lastCount = count;
        }
    }
}

function showRespawnScreen() {
    finalScore.textContent = playerScore;
    respawnScreen.classList.remove('hidden');
    respawnScreen.style.animation = 'fadeIn 0.5s ease-out';
}

function hideRespawnScreen() {
    respawnScreen.style.animation = 'fadeOut 0.5s ease-out';
    setTimeout(() => {
        respawnScreen.classList.add('hidden');
    }, 500);
}

// Enhanced respawn button handler
respawnBtn.addEventListener('click', () => {
    if (socket && socket.connected) {
        respawnBtn.style.transform = 'scale(0.95)';
        respawnBtn.style.background = '#45a049';
        
        setTimeout(() => {
            respawnBtn.style.transform = 'scale(1)';
            respawnBtn.style.background = '#4CAF50';
        }, 150);
        
        socket.emit('respawn');
    }
});

// Enhanced CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes levelUpExplosion {
        0% { 
            transform: translate(-50%, -50%) scale(0.3); 
            opacity: 0; 
            filter: blur(10px);
        }
        20% { 
            transform: translate(-50%, -50%) scale(1.3); 
            opacity: 1; 
            filter: blur(0px);
        }
        60% { 
            transform: translate(-50%, -50%) scale(1.1); 
            opacity: 1; 
        }
        100% { 
            transform: translate(-50%, -50%) scale(1); 
            opacity: 0; 
        }
    }
    
    @keyframes expGainFloat {
        0% { 
            transform: translate(-50%, -50%) translateY(0) scale(0.8); 
            opacity: 0; 
        }
        20% { 
            transform: translate(-50%, -50%) translateY(-10px) scale(1.1); 
            opacity: 1; 
        }
        100% { 
            transform: translate(-50%, -50%) translateY(-60px) scale(0.9); 
            opacity: 0; 
        }
    }
    
    @keyframes autoShootNotification {
        0% { 
            transform: translate(-50%, -50%) scale(0.5) rotate(-5deg); 
            opacity: 0; 
        }
        20% { 
            transform: translate(-50%, -50%) scale(1.1) rotate(2deg); 
            opacity: 1; 
        }
        80% { 
            transform: translate(-50%, -50%) scale(1) rotate(0deg); 
            opacity: 1; 
        }
        100% { 
            transform: translate(-50%, -50%) scale(0.8) rotate(0deg); 
            opacity: 0; 
        }
    }
    
    @keyframes damageFlash {
        0% { opacity: 0; }
        50% { opacity: 1; }
        100% { opacity: 0; }
    }
    
    @keyframes respawnBounce {
        0% { 
            transform: translate(-50%, -50%) scale(0.5) translateY(50px); 
            opacity: 0; 
        }
        50% { 
            transform: translate(-50%, -50%) scale(1.1) translateY(-10px); 
            opacity: 1; 
        }
        70% { 
            transform: translate(-50%, -50%) scale(0.95) translateY(5px); 
            opacity: 1; 
        }
        100% { 
            transform: translate(-50%, -50%) scale(1) translateY(0); 
            opacity: 0; 
        }
    }
    
    @keyframes slideInFromRight {
        0% { 
            transform: translateX(300px); 
            opacity: 0; 
        }
        20% { 
            transform: translateX(0); 
            opacity: 1; 
        }
        80% { 
            transform: translateX(0); 
            opacity: 1; 
        }
        100% { 
            transform: translateX(300px); 
            opacity: 0; 
        }
    }
    
    @keyframes fadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
    }
    
    @keyframes fadeOut {
        from { opacity: 1; }
        to { opacity: 0; }
    }
    
    @keyframes slideInRight {
        from { transform: translateX(100px); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    
    @keyframes slideOutRight {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100px); opacity: 0; }
    }
`;
document.head.appendChild(style);

// Prevent accidental page refresh
window.addEventListener('beforeunload', (e) => {
    if (!inLobby) {
        e.preventDefault();
        e.returnValue = '';
    }
});