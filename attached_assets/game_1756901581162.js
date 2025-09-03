// Enhanced Game engine with better animations and effects
class Game {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.players = {};
        this.bullets = [];
        this.shapes = [];
        this.walls = [];
        this.camera = { x: 0, y: 0 };
        this.targetCamera = { x: 0, y: 0 };
        this.gameWidth = 2000;
        this.gameHeight = 2000;
        this.playerId = null;
        
        // Enhanced visual effects arrays
        this.hitEffects = [];
        this.cannonEffects = [];
        this.particles = [];
        this.muzzleFlashes = [];
        this.bulletTrails = [];
        this.screenShake = { x: 0, y: 0, intensity: 0, duration: 0 };
        
        // Animation timing
        this.lastTime = performance.now();
        this.deltaTime = 0;
        
        // Set canvas size
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());
        
        // Start render loop
        this.render();
    }
    
    resizeCanvas() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }
    
    // Camera always centers player perfectly - no exceptions
    updateCamera() {
        if (this.playerId && this.players[this.playerId]) {
            const player = this.players[this.playerId];
            
            // Always center the player perfectly on screen - instant centering
            this.camera.x = player.x - this.canvas.width / 2;
            this.camera.y = player.y - this.canvas.height / 2;
            
            // Don't limit camera bounds - let player always be centered
            // Remove the bounds restriction so player stays centered everywhere
        }
        
        // Apply screen shake
        if (this.screenShake.intensity > 0) {
            this.screenShake.x = (Math.random() - 0.5) * this.screenShake.intensity;
            this.screenShake.y = (Math.random() - 0.5) * this.screenShake.intensity;
            this.screenShake.intensity *= 0.9; // Decay shake
            
            if (this.screenShake.intensity < 0.1) {
                this.screenShake.intensity = 0;
                this.screenShake.x = 0;
                this.screenShake.y = 0;
            }
        }
    }
    
    // Add screen shake effect
    addScreenShake(intensity, duration = 300) {
        this.screenShake.intensity = Math.max(this.screenShake.intensity, intensity);
        this.screenShake.duration = duration;
    }
    
    // Convert world coordinates to screen coordinates with shake
    worldToScreen(worldX, worldY) {
        return {
            x: worldX - this.camera.x + this.screenShake.x,
            y: worldY - this.camera.y + this.screenShake.y
        };
    }
    
    // Enhanced grid with animated lines
    drawGrid() {
        const ctx = this.ctx;
        const gridSize = 50;
        const time = performance.now() * 0.001;
        
        ctx.strokeStyle = `rgba(51, 51, 51, ${0.3 + Math.sin(time * 0.5) * 0.1})`;
        ctx.lineWidth = 1;
        
        // Vertical lines with subtle animation
        for (let x = -this.camera.x % gridSize; x < this.canvas.width; x += gridSize) {
            const alpha = 0.3 + Math.sin((x + time * 20) * 0.01) * 0.1;
            ctx.strokeStyle = `rgba(51, 51, 51, ${alpha})`;
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, this.canvas.height);
            ctx.stroke();
        }
        
        // Horizontal lines with subtle animation
        for (let y = -this.camera.y % gridSize; y < this.canvas.height; y += gridSize) {
            const alpha = 0.3 + Math.sin((y + time * 20) * 0.01) * 0.1;
            ctx.strokeStyle = `rgba(51, 51, 51, ${alpha})`;
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(this.canvas.width, y);
            ctx.stroke();
        }
    }
    
    // Enhanced boundaries with glow effect
    drawBoundaries() {
        const ctx = this.ctx;
        const topLeft = this.worldToScreen(0, 0);
        const bottomRight = this.worldToScreen(this.gameWidth, this.gameHeight);
        const time = performance.now() * 0.003;
        
        // Glowing boundary effect
        ctx.strokeStyle = `hsl(0, 100%, ${50 + Math.sin(time) * 10}%)`;
        ctx.lineWidth = 4;
        ctx.shadowColor = '#FF4444';
        ctx.shadowBlur = 10;
        ctx.strokeRect(topLeft.x, topLeft.y, bottomRight.x - topLeft.x, bottomRight.y - topLeft.y);
        ctx.shadowBlur = 0;
    }
    
    // Enhanced tank drawing with smooth animations
    drawTank(player) {
        const ctx = this.ctx;
        const pos = this.worldToScreen(player.x, player.y);
        // Use tank size from server if available, otherwise calculate from level
        const size = player.tankSize || (30 * (1 + (player.level - 1) * 0.1)));
        const barrelLength = 25 * (size / 30);
        const time = performance.now() * 0.001;
        
        // Skip if player is destroyed
        if (player.health <= 0) return;
        
        // Enhanced hit effect with multiple phases
        const hitEffect = player.hitTime && (Date.now() - player.hitTime < 300);
        const hitElapsed = hitEffect ? Date.now() - player.hitTime : 0;
        const hitIntensity = hitEffect ? Math.max(0, 1 - hitElapsed / 300) : 0;
        
        ctx.save();
        ctx.translate(pos.x, pos.y);
        
        // Enhanced hit shake with rotation
        if (hitEffect) {
            const shakeAmount = hitIntensity * 4;
            const rotationShake = hitIntensity * 0.1;
            ctx.translate(
                (Math.random() - 0.5) * shakeAmount,
                (Math.random() - 0.5) * shakeAmount
            );
            ctx.rotate((Math.random() - 0.5) * rotationShake);
        }
        
        // Subtle idle animation
        const idleFloat = Math.sin(time * 2 + player.x * 0.01) * 1;
        ctx.translate(0, idleFloat);
        
        // Enhanced shadow with blur
        ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
        ctx.filter = 'blur(2px)';
        ctx.beginPath();
        ctx.arc(3, 3, size / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.filter = 'none';
        
        // Multi-layered hit flash effect
        if (hitEffect) {
            // Outer glow
            ctx.fillStyle = `rgba(255, 255, 255, ${hitIntensity * 0.6})`;
            ctx.beginPath();
            ctx.arc(0, 0, size / 2 + 8, 0, Math.PI * 2);
            ctx.fill();
            
            // Inner flash
            ctx.fillStyle = `rgba(255, 200, 200, ${hitIntensity * 0.8})`;
            ctx.beginPath();
            ctx.arc(0, 0, size / 2 + 4, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // Main tank body with enhanced colors
        const tankColor = hitEffect ? this.flashColor(player.color, hitIntensity) : player.color;
        
        // Outer ring
        ctx.fillStyle = this.darkenColor(tankColor, 20);
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, size / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        
        // Main body
        ctx.fillStyle = tankColor;
        ctx.beginPath();
        ctx.arc(0, 0, size / 2 - 3, 0, Math.PI * 2);
        ctx.fill();
        
        // Inner highlight
        ctx.fillStyle = this.lightenColor(tankColor, 30);
        ctx.beginPath();
        ctx.arc(-3, -3, size / 3, 0, Math.PI * 2);
        ctx.fill();
        
        // Center core
        ctx.fillStyle = this.darkenColor(tankColor, 40);
        ctx.beginPath();
        ctx.arc(0, 0, size / 6, 0, Math.PI * 2);
        ctx.fill();
        
        // Enhanced tank barrel with segments
        ctx.rotate(player.angle);
        
        // Barrel base (wider)
        ctx.fillStyle = this.darkenColor(tankColor, 10);
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2;
        ctx.fillRect(0, -6, barrelLength * 0.7, 12);
        ctx.strokeRect(0, -6, barrelLength * 0.7, 12);
        
        // Barrel tip (narrower)
        ctx.fillStyle = tankColor;
        ctx.fillRect(barrelLength * 0.7, -4, barrelLength * 0.3, 8);
        ctx.strokeRect(barrelLength * 0.7, -4, barrelLength * 0.3, 8);
        
        // Barrel end and muzzle
        ctx.fillStyle = '#333';
        ctx.fillRect(barrelLength, -3, 5, 6);
        ctx.strokeRect(barrelLength, -3, 5, 6);
        
        // Muzzle hole
        ctx.fillStyle = '#000';
        ctx.fillRect(barrelLength + 3, -1, 2, 2);
        
        ctx.restore();
        
        // Enhanced health bar with glow
        this.drawHealthBar(player, pos);
        
        // Player name and level with better styling
        ctx.fillStyle = 'white';
        ctx.strokeStyle = 'black';
        ctx.lineWidth = 2;
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'center';
        ctx.strokeText(`${player.name} [${player.level}]`, pos.x, pos.y - size/2 - 35);
        ctx.fillText(`${player.name} [${player.level}]`, pos.x, pos.y - size/2 - 35);
        
        // Enhanced level indicator with glow
        const levelColor = this.getLevelColor(player.level);
        ctx.fillStyle = levelColor;
        ctx.shadowColor = levelColor;
        ctx.shadowBlur = 5;
        ctx.beginPath();
        ctx.arc(pos.x + size/2 + 8, pos.y - size/2, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        // Level number
        ctx.fillStyle = 'white';
        ctx.font = 'bold 10px Arial';
        ctx.fillText(player.level, pos.x + size/2 + 8, pos.y - size/2 + 3);
    }
    
    // Enhanced color manipulation functions
    lightenColor(color, percent) {
        const num = parseInt(color.replace("#",""), 16);
        const amt = Math.round(2.55 * percent);
        const R = Math.min(255, (num >> 16) + amt);
        const G = Math.min(255, ((num >> 8) & 0x00FF) + amt);
        const B = Math.min(255, (num & 0x0000FF) + amt);
        return `rgb(${R}, ${G}, ${B})`;
    }
    
    darkenColor(color, percent) {
        const num = parseInt(color.replace("#",""), 16);
        const amt = Math.round(2.55 * percent);
        const R = Math.max(0, (num >> 16) - amt);
        const G = Math.max(0, ((num >> 8) & 0x00FF) - amt);
        const B = Math.max(0, (num & 0x0000FF) - amt);
        return `rgb(${R}, ${G}, ${B})`;
    }
    
    // Enhanced level colors with more variety
    getLevelColor(level) {
        const colors = [
            '#888888', '#4CAF50', '#2196F3', '#FF9800', '#E91E63', 
            '#9C27B0', '#F44336', '#00BCD4', '#FFEB3B', '#795548',
            '#FF5722', '#8BC34A', '#3F51B5', '#FFC107', '#9E9E9E'
        ];
        return colors[Math.min(level - 1, colors.length - 1)];
    }
    
    // Enhanced flash effect with HSL manipulation
    flashColor(color, intensity) {
        // Convert to HSL for better color manipulation
        const flashAmount = Math.floor(intensity * 150);
        const hex = color.replace('#', '');
        const r = Math.min(255, parseInt(hex.substr(0, 2), 16) + flashAmount);
        const g = Math.min(255, parseInt(hex.substr(2, 2), 16) + flashAmount);
        const b = Math.min(255, parseInt(hex.substr(4, 2), 16) + flashAmount);
        return `rgb(${r}, ${g}, ${b})`;
    }
    
    // Enhanced shapes with smooth animations
    drawShape(shape) {
        const ctx = this.ctx;
        const pos = this.worldToScreen(shape.x, shape.y);
        const size = shape.size;
        const time = performance.now() * 0.001;
        
        // Floating animation based on shape type
        const floatSpeed = shape.type === 'CIRCLE' ? 1.5 : shape.type === 'TRIANGLE' ? 2 : 1;
        const floatAmount = shape.type === 'STAR' ? 3 : 2;
        const floatOffset = Math.sin(time * floatSpeed + shape.x * 0.01 + shape.y * 0.01) * floatAmount;
        
        // Rotation animation
        const rotationSpeed = shape.type === 'STAR' ? 0.5 : shape.type === 'TRIANGLE' ? 0.3 : 0;
        const rotation = time * rotationSpeed;
        
        // Enhanced hit effect
        const hitEffect = shape.hitTime && (Date.now() - shape.hitTime < 200);
        const hitIntensity = hitEffect ? Math.max(0, 1 - (Date.now() - shape.hitTime) / 200) : 0;
        
        ctx.save();
        ctx.translate(pos.x, pos.y + floatOffset);
        ctx.rotate(rotation);
        
        // Enhanced hit shake
        if (hitEffect) {
            const shakeAmount = hitIntensity * 3;
            ctx.translate(
                (Math.random() - 0.5) * shakeAmount,
                (Math.random() - 0.5) * shakeAmount
            );
        }
        
        // Enhanced shadow with shape-specific blur
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.filter = 'blur(3px)';
        this.drawShapeGeometry(ctx, shape.type, size + 2, 2, 2);
        ctx.fill();
        ctx.filter = 'none';
        
        // Multi-layered hit flash
        if (hitEffect) {
            ctx.fillStyle = `rgba(255, 255, 255, ${hitIntensity * 0.7})`;
            this.drawShapeGeometry(ctx, shape.type, size + 6, 0, 0);
            ctx.fill();
        }
        
        // Main shape with gradient effect
        const shapeColor = hitEffect ? this.flashColor(shape.color, hitIntensity) : shape.color;
        
        // Create gradient based on shape health
        const healthPercent = shape.health / shape.maxHealth;
        const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, size/2);
        gradient.addColorStop(0, this.lightenColor(shapeColor, 20));
        gradient.addColorStop(0.7, shapeColor);
        gradient.addColorStop(1, this.darkenColor(shapeColor, 30));
        
        ctx.fillStyle = gradient;
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2;
        this.drawShapeGeometry(ctx, shape.type, size, 0, 0);
        ctx.fill();
        ctx.stroke();
        
        // Enhanced details based on shape type
        if (shape.type === 'CIRCLE') {
            // Fancy circle with multiple rings and patterns
            const time = performance.now() * 0.002;
            
            // Inner ring with pulsing effect
            const innerSize = size * (0.6 + Math.sin(time * 2) * 0.1);
            ctx.strokeStyle = this.lightenColor(shapeColor, 50);
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(0, 0, innerSize / 2, 0, Math.PI * 2);
            ctx.stroke();
            
            // Rotating pattern inside
            ctx.save();
            ctx.rotate(time);
            ctx.strokeStyle = this.lightenColor(shapeColor, 30);
            ctx.lineWidth = 2;
            for (let i = 0; i < 8; i++) {
                const angle = (i / 8) * Math.PI * 2;
                const x1 = Math.cos(angle) * size * 0.2;
                const y1 = Math.sin(angle) * size * 0.2;
                const x2 = Math.cos(angle) * size * 0.4;
                const y2 = Math.sin(angle) * size * 0.4;
                ctx.beginPath();
                ctx.moveTo(x1, y1);
                ctx.lineTo(x2, y2);
                ctx.stroke();
            }
            ctx.restore();
            
            // Center dot with glow
            ctx.fillStyle = this.lightenColor(shapeColor, 60);
            ctx.shadowColor = shapeColor;
            ctx.shadowBlur = 8;
            ctx.beginPath();
            ctx.arc(0, 0, size * 0.1, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;
        } else if (shape.type === 'STAR') {
            ctx.fillStyle = this.lightenColor(shapeColor, 40);
            this.drawShapeGeometry(ctx, shape.type, size * 0.6, 0, 0);
            ctx.fill();
        }
        
        ctx.restore();
        
        // Enhanced shape health bar
        this.drawShapeHealthBar(shape, { x: pos.x, y: pos.y + floatOffset });
    }
    
    // Enhanced shape geometry with better proportions
    drawShapeGeometry(ctx, type, size, offsetX, offsetY) {
        ctx.beginPath();
        
        switch(type) {
            case 'CIRCLE':
                // Create fancy circle with multiple rings
                ctx.arc(offsetX, offsetY, size / 2, 0, Math.PI * 2);
                break;
            case 'TRIANGLE':
                const height = size * Math.sqrt(3) / 2;
                ctx.moveTo(offsetX, offsetY - height / 2);
                ctx.lineTo(offsetX - size / 2, offsetY + height / 2);
                ctx.lineTo(offsetX + size / 2, offsetY + height / 2);
                ctx.closePath();
                break;
            case 'STAR':
                const spikes = 5;
                const outerRadius = size / 2;
                const innerRadius = outerRadius * 0.4;
                let rot = Math.PI / 2 * 3;
                const step = Math.PI / spikes;
                
                ctx.moveTo(offsetX, offsetY - outerRadius);
                for (let i = 0; i < spikes; i++) {
                    const x = offsetX + Math.cos(rot) * outerRadius;
                    const y = offsetY + Math.sin(rot) * outerRadius;
                    ctx.lineTo(x, y);
                    rot += step;
                    
                    const x2 = offsetX + Math.cos(rot) * innerRadius;
                    const y2 = offsetY + Math.sin(rot) * innerRadius;
                    ctx.lineTo(x2, y2);
                    rot += step;
                }
                ctx.lineTo(offsetX, offsetY - outerRadius);
                ctx.closePath();
                break;
        }
    }
    
    // Enhanced health bars with better styling
    drawHealthBar(player, pos) {
        const ctx = this.ctx;
        const barWidth = 45;
        const barHeight = 8;
        const healthPercent = player.health / 100;
        
        // Background with border
        ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        ctx.fillRect(pos.x - barWidth/2 - 1, pos.y - 28, barWidth + 2, barHeight + 2);
        
        ctx.fillStyle = '#333';
        ctx.fillRect(pos.x - barWidth/2, pos.y - 27, barWidth, barHeight);
        
        // Health bar with gradient
        const gradient = ctx.createLinearGradient(pos.x - barWidth/2, 0, pos.x + barWidth/2, 0);
        if (healthPercent > 0.6) {
            gradient.addColorStop(0, '#4CAF50');
            gradient.addColorStop(1, '#66BB6A');
        } else if (healthPercent > 0.3) {
            gradient.addColorStop(0, '#FFD700');
            gradient.addColorStop(1, '#FFC107');
        } else {
            gradient.addColorStop(0, '#FF4444');
            gradient.addColorStop(1, '#F44336');
        }
        
        ctx.fillStyle = gradient;
        ctx.fillRect(pos.x - barWidth/2, pos.y - 27, barWidth * healthPercent, barHeight);
        
        // Health bar glow effect for low health
        if (healthPercent <= 0.3) {
            ctx.shadowColor = '#FF4444';
            ctx.shadowBlur = 5;
            ctx.fillRect(pos.x - barWidth/2, pos.y - 27, barWidth * healthPercent, barHeight);
            ctx.shadowBlur = 0;
        }
        
        // Border
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 1;
        ctx.strokeRect(pos.x - barWidth/2, pos.y - 27, barWidth, barHeight);
    }
    
    drawShapeHealthBar(shape, pos) {
        const ctx = this.ctx;
        const barWidth = shape.size + 15;
        const barHeight = 5;
        const healthPercent = shape.health / shape.maxHealth;
        
        // Background
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(pos.x - barWidth/2, pos.y - shape.size/2 - 18, barWidth, barHeight);
        
        // Health bar with color coding
        const gradient = ctx.createLinearGradient(pos.x - barWidth/2, 0, pos.x + barWidth/2, 0);
        if (healthPercent > 0.6) {
            gradient.addColorStop(0, '#4CAF50');
            gradient.addColorStop(1, '#66BB6A');
        } else if (healthPercent > 0.3) {
            gradient.addColorStop(0, '#FFD700');
            gradient.addColorStop(1, '#FFC107');
        } else {
            gradient.addColorStop(0, '#FF4444');
            gradient.addColorStop(1, '#F44336');
        }
        
        ctx.fillStyle = gradient;
        ctx.fillRect(pos.x - barWidth/2, pos.y - shape.size/2 - 18, barWidth * healthPercent, barHeight);
        
        // Border
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 1;
        ctx.strokeRect(pos.x - barWidth/2, pos.y - shape.size/2 - 18, barWidth, barHeight);
    }
    
    // Enhanced walls with 3D effect
    drawWall(wall) {
        const ctx = this.ctx;
        const topLeft = this.worldToScreen(wall.x, wall.y);
        
        // Enhanced shadow
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(topLeft.x + 4, topLeft.y + 4, wall.width, wall.height);
        
        // Main wall with gradient
        const gradient = ctx.createLinearGradient(topLeft.x, topLeft.y, topLeft.x, topLeft.y + wall.height);
        gradient.addColorStop(0, '#666');
        gradient.addColorStop(0.5, '#555');
        gradient.addColorStop(1, '#444');
        
        ctx.fillStyle = gradient;
        ctx.fillRect(topLeft.x, topLeft.y, wall.width, wall.height);
        
        // Enhanced borders for 3D effect
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 2;
        ctx.strokeRect(topLeft.x, topLeft.y, wall.width, wall.height);
        
        // Top highlight
        ctx.strokeStyle = '#777';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(topLeft.x, topLeft.y);
        ctx.lineTo(topLeft.x + wall.width, topLeft.y);
        ctx.stroke();
        
        // Left highlight
        ctx.beginPath();
        ctx.moveTo(topLeft.x, topLeft.y);
        ctx.lineTo(topLeft.x, topLeft.y + wall.height);
        ctx.stroke();
    }
    
    // Enhanced bullet with trails and glow
    drawBullet(bullet) {
        const ctx = this.ctx;
        const pos = this.worldToScreen(bullet.x, bullet.y);
        const time = performance.now() * 0.01;
        
        // Add bullet trail
        this.addBulletTrail(bullet.x, bullet.y);
        
        // Draw bullet with glow effect
        ctx.shadowColor = '#FFD700';
        ctx.shadowBlur = 8;
        
        // Outer glow
        ctx.fillStyle = 'rgba(255, 215, 0, 0.3)';
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, 8, 0, Math.PI * 2);
        ctx.fill();
        
        // Main bullet
        ctx.fillStyle = '#FFD700';
        ctx.strokeStyle = '#FFA500';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        
        // Inner core with animation
        ctx.fillStyle = `hsl(45, 100%, ${70 + Math.sin(time + bullet.x) * 20}%)`;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, 3, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.shadowBlur = 0;
    }
    
    // Optimized bullet trail system
    addBulletTrail(x, y) {
        // Limit number of trails for performance
        if (this.bulletTrails.length < 50) {
            this.bulletTrails.push({
                x: x,
                y: y,
                time: performance.now(),
                life: 1.0
            });
        }
        
        // Remove old trails more efficiently
        this.bulletTrails = this.bulletTrails.filter(trail => {
            trail.life -= 0.15; // Faster decay
            return trail.life > 0;
        });
    }
    
    // Draw bullet trails
    drawBulletTrails() {
        const ctx = this.ctx;
        
        this.bulletTrails.forEach(trail => {
            const pos = this.worldToScreen(trail.x, trail.y);
            ctx.fillStyle = `rgba(255, 215, 0, ${trail.life * 0.3})`;
            ctx.beginPath();
            ctx.arc(pos.x, pos.y, 2 * trail.life, 0, Math.PI * 2);
            ctx.fill();
        });
    }
    
    // Add muzzle flash when shooting
    addMuzzleFlash(x, y, angle) {
        this.muzzleFlashes.push({
            x: x,
            y: y,
            angle: angle,
            time: performance.now(),
            duration: 100
        });
    }
    
    // Draw muzzle flashes
    drawMuzzleFlashes() {
        const ctx = this.ctx;
        const now = performance.now();
        
        for (let i = this.muzzleFlashes.length - 1; i >= 0; i--) {
            const flash = this.muzzleFlashes[i];
            const elapsed = now - flash.time;
            const progress = elapsed / flash.duration;
            
            if (progress >= 1) {
                this.muzzleFlashes.splice(i, 1);
                continue;
            }
            
            const pos = this.worldToScreen(flash.x, flash.y);
            const intensity = 1 - progress;
            
            ctx.save();
            ctx.translate(pos.x, pos.y);
            ctx.rotate(flash.angle);
            
            // Flash shape
            ctx.fillStyle = `rgba(255, 255, 100, ${intensity * 0.8})`;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(15 * intensity, -5 * intensity);
            ctx.lineTo(25 * intensity, 0);
            ctx.lineTo(15 * intensity, 5 * intensity);
            ctx.closePath();
            ctx.fill();
            
            ctx.restore();
        }
    }
    
    // Enhanced hit effects with multiple particle types
    createParticles(x, y, type) {
        const particles = [];
        const count = type === 'cannon' ? 20 : 12;
        const colors = type === 'cannon' ? 
            ['#FF6B6B', '#FFD93D', '#FF8E53', '#FFF', '#FFB347'] : 
            ['#FFF', '#FFE4B5', '#FFB347', '#FFD700'];
        
        for (let i = 0; i < count; i++) {
            const speed = type === 'cannon' ? 8 + Math.random() * 8 : 4 + Math.random() * 6;
            const angle = Math.random() * Math.PI * 2;
            
            particles.push({
                x: x,
                y: y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: 1,
                maxLife: 1,
                decay: 0.015 + Math.random() * 0.02,
                size: type === 'cannon' ? 2 + Math.random() * 4 : 1 + Math.random() * 3,
                color: colors[Math.floor(Math.random() * colors.length)],
                gravity: type === 'cannon' ? 0.1 : 0.05,
                rotation: Math.random() * Math.PI * 2,
                rotationSpeed: (Math.random() - 0.5) * 0.2
            });
        }
        return particles;
    }
    
    // Enhanced hit effects drawing
    drawHitEffects() {
        const ctx = this.ctx;
        const now = Date.now();
        
        for (let i = this.hitEffects.length - 1; i >= 0; i--) {
            const effect = this.hitEffects[i];
            const elapsed = now - effect.time;
            const progress = elapsed / effect.duration;
            
            if (progress >= 1) {
                this.hitEffects.splice(i, 1);
                continue;
            }
            
            // Draw enhanced particles
            effect.particles.forEach(particle => {
                if (particle.life <= 0) return;
                
                const pos = this.worldToScreen(particle.x, particle.y);
                const alpha = particle.life / particle.maxLife;
                
                ctx.save();
                ctx.translate(pos.x, pos.y);
                ctx.rotate(particle.rotation);
                
                // Particle glow
                ctx.shadowColor = particle.color;
                ctx.shadowBlur = particle.size * 2;
                ctx.fillStyle = particle.color.includes('rgb') ? 
                    particle.color.replace(')', `, ${alpha})`) : 
                    `rgba(255, 255, 255, ${alpha})`;
                
                // Draw particle as small rectangle for spark effect
                const size = particle.size * particle.life;
                ctx.fillRect(-size/2, -size/2, size, size);
                
                ctx.restore();
                
                // Update particle with enhanced physics
                particle.x += particle.vx;
                particle.y += particle.vy;
                particle.vy += particle.gravity;
                particle.life -= particle.decay;
                particle.vx *= 0.98;
                particle.vy *= 0.98;
                particle.rotation += particle.rotationSpeed;
            });
            
            // Enhanced explosion ring for cannon effects
            if (effect.type === 'cannon') {
                const pos = this.worldToScreen(effect.x, effect.y);
                const ringSize = progress * 60;
                const alpha = (1 - progress) * 0.8;
                
                // Multiple rings for better effect
                for (let ring = 0; ring < 3; ring++) {
                    const size = ringSize + ring * 10;
                    const ringAlpha = alpha * (1 - ring * 0.3);
                    
                    ctx.strokeStyle = `rgba(255, 107, 107, ${ringAlpha})`;
                    ctx.lineWidth = 4 - ring;
                    ctx.beginPath();
                    ctx.arc(pos.x, pos.y, size, 0, Math.PI * 2);
                    ctx.stroke();
                }
            }
        }
    }
    
    // Enhanced cannon destruction effects
    drawCannonEffects() {
        const ctx = this.ctx;
        const now = Date.now();
        
        for (let i = this.cannonEffects.length - 1; i >= 0; i--) {
            const effect = this.cannonEffects[i];
            const elapsed = now - effect.time;
            const progress = elapsed / effect.duration;
            
            if (progress >= 1) {
                this.cannonEffects.splice(i, 1);
                continue;
            }
            
            const pos = this.worldToScreen(effect.x, effect.y);
            const alpha = 1 - progress;
            
            // Multiple spinning debris pieces
            for (let piece = 0; piece < 4; piece++) {
                ctx.save();
                ctx.translate(pos.x, pos.y);
                ctx.rotate(progress * Math.PI * 6 + piece * Math.PI * 0.5);
                ctx.scale(alpha, alpha);
                
                const gray = Math.floor(100 + piece * 30);
                ctx.fillStyle = `rgba(${gray}, ${gray}, ${gray}, ${alpha})`;
                
                // Different shapes for debris
                if (piece % 2 === 0) {
                    ctx.fillRect(-8, -2, 16, 4);
                } else {
                    ctx.beginPath();
                    ctx.arc(0, 0, 6, 0, Math.PI * 2);
                    ctx.fill();
                }
                
                ctx.restore();
            }
        }
    }
    
    // Main enhanced render function
    render() {
        const currentTime = performance.now();
        this.deltaTime = currentTime - this.lastTime;
        this.lastTime = currentTime;
        
        // Clear canvas with slight fade effect for trails
        this.ctx.fillStyle = 'rgba(42, 42, 42, 0.1)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Clear completely for crisp rendering
        this.ctx.fillStyle = '#2a2a2a';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Update camera with enhanced effects
        this.updateCamera();
        
        // Draw background elements
        this.drawGrid();
        this.drawBoundaries();
        
        // Reduced trail drawing for better performance
        if (this.deltaTime < 50) { // Only draw trails if performance is good
            this.drawBulletTrails();
        }
        
        // Draw walls
        this.walls.forEach(wall => {
            this.drawWall(wall);
        });
        
        // Draw hit effects and particles
        this.drawHitEffects();
        
        // Draw all shapes with enhanced effects
        this.shapes.forEach(shape => {
            this.drawShape(shape);
        });
        
        // Draw all players with enhanced animations
        for (let playerId in this.players) {
            this.drawTank(this.players[playerId]);
        }
        
        // Draw bullets with enhanced effects
        this.bullets.forEach(bullet => {
            this.drawBullet(bullet);
        });
        
        // Draw muzzle flashes
        this.drawMuzzleFlashes();
        
        // Draw cannon destruction effects
        this.drawCannonEffects();
        
        // Draw minimap in bottom-left corner
        this.drawMinimap();
        
        // Draw leaderboard in top-right corner
        this.drawLeaderboard();
        
        // Draw health bar in center-bottom
        this.drawHealthBar();
        
        // Continue render loop
        requestAnimationFrame(() => this.render());
    }
    
    // Game state management functions remain the same but with enhanced effects
    setGameState(gameState) {
        this.players = gameState.players;
        this.bullets = gameState.bullets;
        this.shapes = gameState.shapes || [];
        this.walls = gameState.walls || [];
        this.gameWidth = gameState.gameWidth;
        this.gameHeight = gameState.gameHeight;
        this.playerId = gameState.playerId;
    }
    
    addPlayer(player) {
        this.players[player.id] = player;
    }
    
    removePlayer(playerId) {
        delete this.players[playerId];
    }
    
    updatePlayer(playerData) {
        if (this.players[playerData.id]) {
            this.players[playerData.id].x = playerData.x;
            this.players[playerData.id].y = playerData.y;
            this.players[playerData.id].angle = playerData.angle;
        }
    }
    
    addBullet(bullet) {
        this.bullets.push(bullet);
        // Add muzzle flash effect
        if (bullet.playerId === this.playerId) {
            this.addMuzzleFlash(bullet.x, bullet.y, Math.atan2(bullet.vy, bullet.vx));
        }
    }
    
    removeBullet(bulletId) {
        this.bullets = this.bullets.filter(bullet => bullet.id !== bulletId);
    }
    
    setBullets(bullets) {
        this.bullets = bullets;
    }
    
    updatePlayerHealth(playerId, health) {
        if (this.players[playerId]) {
            this.players[playerId].health = health;
            this.players[playerId].hitTime = Date.now();
            
            // Add screen shake for current player when hit
            if (playerId === this.playerId) {
                this.addScreenShake(8, 200);
            }
        }
    }
    
    respawnPlayer(player) {
        this.players[player.id] = player;
    }
    
    // Shape management with enhanced effects
    addShape(shape) {
        this.shapes.push(shape);
    }
    
    removeShape(shapeId) {
        this.shapes = this.shapes.filter(shape => shape.id !== shapeId);
    }
    
    updateShapeHealth(shapeId, health) {
        const shape = this.shapes.find(s => s.id === shapeId);
        if (shape) {
            shape.health = health;
            shape.hitTime = Date.now();
        }
    }

    // Minimap in bottom-left corner
    drawMinimap() {
        if (!this.playerId || !this.players[this.playerId]) return;
        
        const ctx = this.ctx;
        const minimapSize = 150;
        const margin = 20;
        const x = margin;
        const y = this.canvas.height - minimapSize - margin;
        
        // Save current state
        ctx.save();
        
        // Draw minimap background
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(x, y, minimapSize, minimapSize);
        
        // Draw minimap border
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, minimapSize, minimapSize);
        
        // Calculate scale
        const scaleX = minimapSize / this.gameWidth;
        const scaleY = minimapSize / this.gameHeight;
        const scale = Math.min(scaleX, scaleY);
        
        // Draw game area bounds on minimap
        ctx.strokeStyle = '#444';
        ctx.lineWidth = 1;
        const mapWidth = this.gameWidth * scale;
        const mapHeight = this.gameHeight * scale;
        const mapX = x + (minimapSize - mapWidth) / 2;
        const mapY = y + (minimapSize - mapHeight) / 2;
        ctx.strokeRect(mapX, mapY, mapWidth, mapHeight);
        
        // Draw walls on minimap instead of shapes
        ctx.fillStyle = '#666';
        this.walls.forEach(wall => {
            const wallX = mapX + (wall.x * scale);
            const wallY = mapY + (wall.y * scale);
            const wallW = wall.width * scale;
            const wallH = wall.height * scale;
            ctx.fillRect(wallX, wallY, wallW, wallH);
        });
        
        // Draw other players on minimap
        ctx.fillStyle = '#ffaa00';
        for (let playerId in this.players) {
            if (playerId !== this.playerId) {
                const player = this.players[playerId];
                const playerX = mapX + (player.x * scale);
                const playerY = mapY + (player.y * scale);
                ctx.fillRect(playerX - 2, playerY - 2, 4, 4);
            }
        }
        
        // Draw current player on minimap (always centered in view)
        const currentPlayer = this.players[this.playerId];
        const myX = mapX + (currentPlayer.x * scale);
        const myY = mapY + (currentPlayer.y * scale);
        
        // Draw player as a bright dot
        ctx.fillStyle = '#00ff00';
        ctx.beginPath();
        ctx.arc(myX, myY, 4, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw direction indicator
        ctx.strokeStyle = '#00ff00';
        ctx.lineWidth = 2;
        const dirX = myX + Math.cos(currentPlayer.angle) * 8;
        const dirY = myY + Math.sin(currentPlayer.angle) * 8;
        ctx.beginPath();
        ctx.moveTo(myX, myY);
        ctx.lineTo(dirX, dirY);
        ctx.stroke();
        
        ctx.restore();
    }
    
    // Leaderboard in top-right corner
    drawLeaderboard() {
        const ctx = this.ctx;
        const width = 200;
        const margin = 20;
        const x = this.canvas.width - width - margin;
        const y = margin;
        
        // Get all players and sort by score
        const sortedPlayers = Object.values(this.players).sort((a, b) => b.score - a.score);
        const maxPlayers = Math.min(5, sortedPlayers.length); // Show top 5
        const height = 30 + (maxPlayers * 25) + 10;
        
        // Save current state
        ctx.save();
        
        // Draw background
        ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        ctx.fillRect(x, y, width, height);
        
        // Draw border
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, width, height);
        
        // Draw title
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 16px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('LEADERBOARD', x + width/2, y + 20);
        
        // Draw players
        ctx.font = '14px Arial';
        ctx.textAlign = 'left';
        for (let i = 0; i < maxPlayers; i++) {
            const player = sortedPlayers[i];
            const playerY = y + 40 + (i * 25);
            
            // Highlight current player
            if (player.id === this.playerId) {
                ctx.fillStyle = 'rgba(0, 255, 0, 0.2)';
                ctx.fillRect(x + 5, playerY - 15, width - 10, 20);
            }
            
            // Rank number
            ctx.fillStyle = '#ffaa00';
            ctx.fillText(`${i + 1}.`, x + 10, playerY);
            
            // Player name (use actual name or shortened ID)
            ctx.fillStyle = '#fff';
            const playerName = player.name || player.id.substring(0, 10);
            ctx.fillText(playerName, x + 30, playerY);
            
            // Score
            ctx.fillStyle = '#00ff00';
            ctx.textAlign = 'right';
            ctx.fillText(player.score.toString(), x + width - 10, playerY);
            ctx.textAlign = 'left';
        }
        
        ctx.restore();
    }
    
    // Health bar in center-bottom as dashed line
    drawHealthBar() {
        if (!this.playerId || !this.players[this.playerId]) return;
        
        const player = this.players[this.playerId];
        const ctx = this.ctx;
        const barWidth = 300;
        const barHeight = 8;
        const x = (this.canvas.width - barWidth) / 2;
        const y = this.canvas.height - 50;
        
        ctx.save();
        
        // Background (empty health)
        ctx.fillStyle = 'rgba(100, 100, 100, 0.7)';
        ctx.fillRect(x, y, barWidth, barHeight);
        
        // Health percentage
        const healthPercent = player.health / TANK_HEALTH;
        const healthWidth = barWidth * healthPercent;
        
        // Dashed health bar
        ctx.setLineDash([8, 4]); // Dash pattern: 8px dash, 4px gap
        ctx.lineWidth = barHeight;
        ctx.strokeStyle = healthPercent > 0.5 ? '#4CAF50' : healthPercent > 0.25 ? '#FF9800' : '#F44336';
        ctx.beginPath();
        ctx.moveTo(x, y + barHeight/2);
        ctx.lineTo(x + healthWidth, y + barHeight/2);
        ctx.stroke();
        
        ctx.restore();
    }
    
    setShapes(shapes) {
        this.shapes = shapes;
    }
    
    // Enhanced hit effect with screen shake
    addHitEffect(x, y, type = 'hit') {
        this.hitEffects.push({
            x: x,
            y: y,
            type: type,
            time: Date.now(),
            duration: type === 'cannon' ? 1000 : 400,
            particles: this.createParticles(x, y, type)
        });
        
        // Add screen shake for cannon hits
        if (type === 'cannon') {
            this.addScreenShake(5, 150);
        }
    }
    
    // Enhanced cannon destruction with better effects
    addCannonDestruction(x, y) {
        this.addHitEffect(x, y, 'cannon');
        
        this.cannonEffects.push({
            x: x,
            y: y,
            time: Date.now(),
            duration: 1000
        });
        
        // Add significant screen shake for explosions
        this.addScreenShake(12, 300);
    }
}

// Initialize enhanced game when page loads
let game;
let inputHandler;

window.addEventListener('load', () => {
    const canvas = document.getElementById('gameCanvas');
    game = new Game(canvas);
    inputHandler = new InputHandler(canvas);
});