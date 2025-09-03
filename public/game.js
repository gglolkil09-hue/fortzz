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
        const size = player.tankSize || (30 * (1 + (player.level - 1) * 0.1));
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
        ctx.fillStyle = `hsl(${45 + Math.sin(time) * 30}, 100%, ${70 + Math.sin(time * 2) * 15}%)`;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, 3, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.shadowBlur = 0;
    }
    
    // Enhanced bullet trail system
    addBulletTrail(x, y) {
        // Only add trail points occasionally to avoid performance issues
        if (Math.random() < 0.5) {
            this.bulletTrails.push({
                x: x,
                y: y,
                time: performance.now(),
                life: 1.0
            });
        }
        
        // Remove old trails more efficiently
        this.bulletTrails = this.bulletTrails.filter(trail => {
            const age = performance.now() - trail.time;
            return age < 300; // 300ms trail lifetime
        });
    }
    
    // Enhanced trail rendering with better performance
    drawBulletTrails() {
        if (this.bulletTrails.length === 0) return;
        
        const ctx = this.ctx;
        const currentTime = performance.now();
        
        ctx.save();
        ctx.globalCompositeOperation = 'lighter'; // Additive blending
        
        this.bulletTrails.forEach(trail => {
            const age = currentTime - trail.time;
            const life = Math.max(0, 1 - age / 300);
            const pos = this.worldToScreen(trail.x, trail.y);
            
            if (life > 0) {
                ctx.fillStyle = `rgba(255, 215, 0, ${life * 0.6})`;
                ctx.beginPath();
                ctx.arc(pos.x, pos.y, 2 * life, 0, Math.PI * 2);
                ctx.fill();
            }
        });
        
        ctx.restore();
    }
    
    // Enhanced particle effects system
    createParticles(x, y, type) {
        const particles = [];
        const count = type === 'cannon' ? 15 : 8;
        
        for (let i = 0; i < count; i++) {
            particles.push({
                x: x,
                y: y,
                vx: (Math.random() - 0.5) * 8,
                vy: (Math.random() - 0.5) * 8,
                life: 1.0,
                maxLife: type === 'cannon' ? 1000 : 600,
                color: type === 'cannon' ? '#FF8C00' : '#FFD700'
            });
        }
        return particles;
    }
    
    updateParticles() {
        this.hitEffects.forEach(effect => {
            if (effect.particles) {
                effect.particles = effect.particles.filter(particle => {
                    particle.x += particle.vx;
                    particle.y += particle.vy;
                    particle.vx *= 0.98; // Friction
                    particle.vy *= 0.98;
                    
                    const age = Date.now() - effect.time;
                    particle.life = Math.max(0, 1 - age / particle.maxLife);
                    
                    return particle.life > 0;
                });
            }
        });
    }
    
    drawParticles() {
        const ctx = this.ctx;
        
        this.hitEffects.forEach(effect => {
            if (effect.particles) {
                effect.particles.forEach(particle => {
                    if (particle.life > 0) {
                        const pos = this.worldToScreen(particle.x, particle.y);
                        
                        ctx.save();
                        ctx.globalAlpha = particle.life;
                        ctx.fillStyle = particle.color;
                        ctx.beginPath();
                        ctx.arc(pos.x, pos.y, 2 + particle.life * 2, 0, Math.PI * 2);
                        ctx.fill();
                        ctx.restore();
                    }
                });
            }
        });
    }
    
    // Enhanced explosion effects
    drawExplosions() {
        const ctx = this.ctx;
        const currentTime = Date.now();
        
        this.cannonEffects = this.cannonEffects.filter(effect => {
            const age = currentTime - effect.time;
            const life = Math.max(0, 1 - age / effect.duration);
            
            if (life > 0) {
                const pos = this.worldToScreen(effect.x, effect.y);
                const radius = (1 - life) * 40; // Expanding explosion
                
                // Explosion ring
                ctx.save();
                ctx.strokeStyle = `rgba(255, 140, 0, ${life})`;
                ctx.lineWidth = 4;
                ctx.beginPath();
                ctx.arc(pos.x, pos.y, radius, 0, Math.PI * 2);
                ctx.stroke();
                
                // Inner glow
                ctx.fillStyle = `rgba(255, 200, 100, ${life * 0.3})`;
                ctx.beginPath();
                ctx.arc(pos.x, pos.y, radius * 0.6, 0, Math.PI * 2);
                ctx.fill();
                
                ctx.restore();
                return true;
            }
            return false;
        });
    }
    
    // Main enhanced rendering loop with better organization
    render() {
        const currentTime = performance.now();
        this.deltaTime = currentTime - this.lastTime;
        this.lastTime = currentTime;
        
        // Clear canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Update camera position
        this.updateCamera();
        
        // Draw background elements
        this.drawGrid();
        
        // Draw walls
        this.walls.forEach(wall => this.drawWall(wall));
        
        // Draw shapes
        this.shapes.forEach(shape => this.drawShape(shape));
        
        // Draw bullets and trails
        this.drawBulletTrails();
        this.bullets.forEach(bullet => this.drawBullet(bullet));
        
        // Draw players
        Object.values(this.players).forEach(player => this.drawTank(player));
        
        // Draw visual effects
        this.updateParticles();
        this.drawParticles();
        this.drawExplosions();
        
        // Draw boundaries
        this.drawBoundaries();
        
        // Draw minimap and update UI
        this.drawMinimap();
        this.updateLeaderboard();
        this.updateHealthBar();
        
        // Continue rendering
        requestAnimationFrame(() => this.render());
    }
    
    // Game state management methods
    setGameState(gameState) {
        this.players = gameState.players || {};
        this.bullets = gameState.bullets || [];
        this.shapes = gameState.shapes || [];
        this.walls = gameState.walls || [];
        this.gameWidth = gameState.gameWidth || 2000;
        this.gameHeight = gameState.gameHeight || 2000;
        this.playerId = gameState.playerId || null;
    }
    
    addPlayer(player) {
        this.players[player.id] = player;
    }
    
    removePlayer(playerId) {
        delete this.players[playerId];
    }
    
    updatePlayer(playerData) {
        if (this.players[playerData.id]) {
            Object.assign(this.players[playerData.id], playerData);
        }
    }
    
    addBullet(bullet) {
        this.bullets.push(bullet);
    }
    
    removeBullet(bulletId) {
        this.bullets = this.bullets.filter(b => b.id !== bulletId);
    }
    
    setBullets(bullets) {
        this.bullets = bullets || [];
    }
    
    updatePlayerHealth(playerId, health) {
        if (this.players[playerId]) {
            this.players[playerId].health = health;
            this.players[playerId].hitTime = Date.now();
        }
    }
    
    respawnPlayer(player) {
        if (this.players[player.id]) {
            Object.assign(this.players[player.id], player);
        }
    }
    
    addShape(shape) {
        this.shapes.push(shape);
    }
    
    removeShape(shapeId) {
        this.shapes = this.shapes.filter(s => s.id !== shapeId);
    }
    
    updateShapeHealth(shapeId, health) {
        const shape = this.shapes.find(s => s.id === shapeId);
        if (shape) {
            shape.health = health;
            shape.hitTime = Date.now();
        }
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
    
    // Draw minimap
    drawMinimap() {
        const minimapCanvas = document.getElementById('minimapCanvas');
        if (!minimapCanvas) return;
        
        const minimapCtx = minimapCanvas.getContext('2d');
        const minimapSize = 200;
        const scaleX = minimapSize / this.gameWidth;
        const scaleY = minimapSize / this.gameHeight;
        
        // Clear minimap
        minimapCtx.clearRect(0, 0, minimapSize, minimapSize);
        
        // Draw walls on minimap
        minimapCtx.fillStyle = '#666';
        this.walls.forEach(wall => {
            minimapCtx.fillRect(
                wall.x * scaleX,
                wall.y * scaleY,
                wall.width * scaleX,
                wall.height * scaleY
            );
        });
        
        // Draw current player on minimap
        if (this.playerId && this.players[this.playerId]) {
            const player = this.players[this.playerId];
            minimapCtx.fillStyle = '#44ff44';
            minimapCtx.beginPath();
            minimapCtx.arc(
                player.x * scaleX,
                player.y * scaleY,
                3,
                0,
                Math.PI * 2
            );
            minimapCtx.fill();
            
            // Draw direction indicator
            minimapCtx.strokeStyle = '#44ff44';
            minimapCtx.lineWidth = 2;
            minimapCtx.beginPath();
            minimapCtx.moveTo(player.x * scaleX, player.y * scaleY);
            minimapCtx.lineTo(
                (player.x + Math.cos(player.angle) * 15) * scaleX,
                (player.y + Math.sin(player.angle) * 15) * scaleY
            );
            minimapCtx.stroke();
        }
        
        // Draw boundary
        minimapCtx.strokeStyle = '#44ff44';
        minimapCtx.lineWidth = 2;
        minimapCtx.strokeRect(0, 0, minimapSize, minimapSize);
    }
    
    // Update leaderboard
    updateLeaderboard() {
        const leaderboardList = document.getElementById('leaderboardList');
        if (!leaderboardList) return;
        
        // Sort players by level, then by score
        const sortedPlayers = Object.values(this.players)
            .filter(player => player.name)
            .sort((a, b) => {
                if (a.level !== b.level) return b.level - a.level;
                return b.score - a.score;
            })
            .slice(0, 10); // Top 10
        
        let html = '';
        sortedPlayers.forEach((player, index) => {
            const isCurrentPlayer = player.id === this.playerId;
            html += `
                <div class="leaderboard-entry ${isCurrentPlayer ? 'current-player' : ''}">
                    <div class="leaderboard-rank">${index + 1}</div>
                    <div class="leaderboard-name">${player.name || 'Anonymous'}</div>
                    <div class="leaderboard-level">L${player.level}</div>
                </div>
            `;
        });
        
        leaderboardList.innerHTML = html;
    }
    
    // Update health bar
    updateHealthBar() {
        const healthDashes = document.getElementById('healthDashes');
        if (!healthDashes || !this.playerId || !this.players[this.playerId]) return;
        
        const player = this.players[this.playerId];
        const healthPercent = Math.max(0, player.health / 100);
        const totalDashes = 7;
        const healthyDashes = Math.floor(healthPercent * totalDashes);
        
        let dashString = '';
        for (let i = 0; i < totalDashes; i++) {
            if (i < healthyDashes) {
                dashString += '█';
            } else {
                dashString += '░';
            }
        }
        
        healthDashes.textContent = dashString;
        
        // Change color based on health
        if (healthPercent > 0.6) {
            healthDashes.style.color = '#44ff44';
            healthDashes.style.textShadow = '0 0 10px #44ff44, 0 0 20px #44ff44';
        } else if (healthPercent > 0.3) {
            healthDashes.style.color = '#ffaa44';
            healthDashes.style.textShadow = '0 0 10px #ffaa44, 0 0 20px #ffaa44';
        } else {
            healthDashes.style.color = '#ff4444';
            healthDashes.style.textShadow = '0 0 10px #ff4444, 0 0 20px #ff4444';
        }
    }
}

// Initialize enhanced game when page loads
let game;

window.addEventListener('load', () => {
    const canvas = document.getElementById('gameCanvas');
    game = new Game(canvas);
    window.inputHandler = new InputHandler(canvas);
});