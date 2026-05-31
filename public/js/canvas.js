class DujiangyanCanvas {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.width = this.canvas.width;
        this.height = this.canvas.height;
        
        this.waterParticles = [];
        this.sedimentParticles = [];
        this.animationId = null;
        this.lastTime = 0;
        
        this.state = {
            waterLevel: 8,
            weirHeight: 7,
            inflow: 800,
            sedimentConcentration: 0.8,
            fishMouthWidth: 30,
            fishMouthPosition: 0.5,
            fishMouthAngle: 15
        };
        
        this.calculation = null;
        
        this.baseLayout = {
            minRiverX: 50,
            maxRiverX: 850,
            fishMouthBaseX: 320,
            feishaWeirX: 520,
            baopingkouX: 720,
            riverCenterY: 300,
            riverWidth: 180,
            innerRiverOffset: 60,
            outerRiverOffset: -60
        };
        
        this.layout = { ...this.baseLayout };
        this.updateLayoutFromState();
        
        this.initParticles();
    }
    
    updateLayoutFromState() {
        const positionOffset = (this.state.fishMouthPosition - 0.5) * 200;
        this.layout.fishMouthX = this.baseLayout.fishMouthBaseX + positionOffset;
        this.layout.fishMouthScale = this.state.fishMouthWidth / 30;
        this.layout.fishMouthAngleRad = (this.state.fishMouthAngle - 15) * Math.PI / 180;
    }
    
    initParticles() {
        for (let i = 0; i < 80; i++) {
            this.addWaterParticle(true);
        }
        for (let i = 0; i < 30; i++) {
            this.addSedimentParticle(true);
        }
    }
    
    addWaterParticle(initial = false) {
        const speed = this.calculation ? this.calculation.velocity * 15 : 30;
        this.waterParticles.push({
            x: initial ? Math.random() * this.width : this.layout.minRiverX - 20,
            y: this.layout.riverCenterY + (Math.random() - 0.5) * this.layout.riverWidth * 0.8,
            speed: speed * (0.8 + Math.random() * 0.4),
            size: 3 + Math.random() * 4,
            opacity: 0.4 + Math.random() * 0.3,
            path: 'main',
            pathProgress: 0
        });
    }
    
    addSedimentParticle(initial = false) {
        const speed = this.calculation ? this.calculation.velocity * 12 : 20;
        this.sedimentParticles.push({
            x: initial ? Math.random() * this.width : this.layout.minRiverX - 20,
            y: this.layout.riverCenterY + (Math.random() - 0.5) * this.layout.riverWidth * 0.7,
            speed: speed * (0.7 + Math.random() * 0.3),
            size: 2 + Math.random() * 3,
            opacity: 0.5 + Math.random() * 0.4,
            path: 'main',
            pathProgress: 0,
            flushed: false
        });
    }
    
    updateState(state, calculation) {
        this.state = { ...this.state, ...state };
        this.updateLayoutFromState();
        this.calculation = calculation;
    }
    
    getRiverY(x, baseY, amplitude, frequency) {
        return baseY + Math.sin(x * frequency + Date.now() * 0.001) * amplitude;
    }
    
    drawBackground() {
        const gradient = this.ctx.createLinearGradient(0, 0, 0, this.height);
        gradient.addColorStop(0, '#87ceeb');
        gradient.addColorStop(0.3, '#e0f2fe');
        gradient.addColorStop(1, '#7dd3fc');
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.width, this.height);
        
        this.drawMountain(100, 120, 150, '#6b7280');
        this.drawMountain(250, 100, 120, '#4b5563');
        this.drawMountain(700, 130, 140, '#6b7280');
        
        this.ctx.fillStyle = '#86efac';
        this.ctx.beginPath();
        this.ctx.moveTo(0, this.height);
        this.ctx.lineTo(0, 480);
        for (let x = 0; x <= this.width; x += 20) {
            this.ctx.lineTo(x, 480 + Math.sin(x * 0.02) * 8);
        }
        this.ctx.lineTo(this.width, this.height);
        this.ctx.closePath();
        this.ctx.fill();
    }
    
    drawMountain(x, y, height, color) {
        this.ctx.fillStyle = color;
        this.ctx.beginPath();
        this.ctx.moveTo(x - height * 0.8, y + height * 0.6);
        this.ctx.lineTo(x, y);
        this.ctx.lineTo(x + height * 0.8, y + height * 0.6);
        this.ctx.closePath();
        this.ctx.fill();
        
        this.ctx.fillStyle = '#9ca3af';
        this.ctx.beginPath();
        this.ctx.moveTo(x - height * 0.25, y + height * 0.3);
        this.ctx.lineTo(x, y);
        this.ctx.lineTo(x + height * 0.25, y + height * 0.3);
        this.ctx.closePath();
        this.ctx.fill();
    }
    
    drawRiver() {
        const { riverCenterY, riverWidth, minRiverX, maxRiverX, fishMouthX } = this.layout;
        const waterHeightRatio = Math.min(1, this.state.waterLevel / 15);
        const currentRiverWidth = riverWidth * (0.6 + waterHeightRatio * 0.4);
        
        this.ctx.save();
        
        const riverGradient = this.ctx.createLinearGradient(0, riverCenterY - currentRiverWidth / 2, 0, riverCenterY + currentRiverWidth / 2);
        riverGradient.addColorStop(0, 'rgba(59, 130, 246, 0.7)');
        riverGradient.addColorStop(0.5, 'rgba(37, 99, 235, 0.85)');
        riverGradient.addColorStop(1, 'rgba(29, 78, 216, 0.7)');
        
        this.ctx.fillStyle = riverGradient;
        this.ctx.beginPath();
        
        const topY = riverCenterY - currentRiverWidth / 2;
        const bottomY = riverCenterY + currentRiverWidth / 2;
        
        this.ctx.moveTo(minRiverX, topY);
        for (let x = minRiverX; x <= maxRiverX; x += 5) {
            const wave = Math.sin(x * 0.015 + Date.now() * 0.002) * 3;
            this.ctx.lineTo(x, topY + wave);
        }
        this.ctx.lineTo(maxRiverX, bottomY);
        for (let x = maxRiverX; x >= minRiverX; x -= 5) {
            const wave = Math.sin(x * 0.015 + Date.now() * 0.002 + Math.PI) * 3;
            this.ctx.lineTo(x, bottomY + wave);
        }
        this.ctx.closePath();
        this.ctx.fill();
        
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        this.ctx.lineWidth = 2;
        for (let i = 0; i < 5; i++) {
            const yOffset = (i - 2) * currentRiverWidth / 6;
            this.ctx.beginPath();
            for (let x = minRiverX; x <= maxRiverX; x += 10) {
                const wave = Math.sin(x * 0.02 + Date.now() * 0.003 + i) * 4;
                if (x === minRiverX) {
                    this.ctx.moveTo(x, riverCenterY + yOffset + wave);
                } else {
                    this.ctx.lineTo(x, riverCenterY + yOffset + wave);
                }
            }
            this.ctx.stroke();
        }
        
        this.ctx.restore();
    }
    
    drawFishMouth() {
        const { fishMouthX, riverCenterY, riverWidth, fishMouthScale, fishMouthAngleRad } = this.layout;
        const waterHeightRatio = Math.min(1, this.state.waterLevel / 15);
        const currentRiverWidth = riverWidth * (0.6 + waterHeightRatio * 0.4);
        
        this.ctx.save();
        this.ctx.translate(fishMouthX, riverCenterY);
        this.ctx.rotate(fishMouthAngleRad);
        this.ctx.scale(fishMouthScale, fishMouthScale);
        this.ctx.translate(-fishMouthX, -riverCenterY);
        
        const fishMouthGradient = this.ctx.createLinearGradient(fishMouthX - 40, 0, fishMouthX + 40, 0);
        fishMouthGradient.addColorStop(0, '#6b7280');
        fishMouthGradient.addColorStop(0.5, '#4b5563');
        fishMouthGradient.addColorStop(1, '#6b7280');
        
        this.ctx.fillStyle = fishMouthGradient;
        this.ctx.beginPath();
        this.ctx.moveTo(fishMouthX - 50, riverCenterY - currentRiverWidth * 0.45);
        this.ctx.quadraticCurveTo(fishMouthX + 20, riverCenterY, fishMouthX - 50, riverCenterY + currentRiverWidth * 0.45);
        this.ctx.lineTo(fishMouthX + 30, riverCenterY + currentRiverWidth * 0.35);
        this.ctx.quadraticCurveTo(fishMouthX + 80, riverCenterY, fishMouthX + 30, riverCenterY - currentRiverWidth * 0.35);
        this.ctx.closePath();
        this.ctx.fill();
        
        this.ctx.strokeStyle = '#374151';
        this.ctx.lineWidth = 3 / fishMouthScale;
        this.ctx.stroke();
        
        this.ctx.fillStyle = '#374151';
        for (let i = 0; i < 12; i++) {
            const angle = (i / 12) * Math.PI * 2;
            const rx = fishMouthX - 10 + Math.cos(angle) * 35;
            const ry = riverCenterY + Math.sin(angle) * currentRiverWidth * 0.25;
            this.ctx.beginPath();
            this.ctx.arc(rx, ry, 5, 0, Math.PI * 2);
            this.ctx.fill();
        }
        
        this.ctx.fillStyle = '#1f2937';
        this.ctx.font = `bold ${14 / fishMouthScale}px Microsoft YaHei`;
        this.ctx.textAlign = 'center';
        this.ctx.fillText('鱼嘴', fishMouthX, riverCenterY + 5);
        
        this.ctx.restore();
    }
    
    drawInnerOuterRivers() {
        const { fishMouthX, feishaWeirX, baopingkouX, riverCenterY, riverWidth, innerRiverOffset, outerRiverOffset } = this.layout;
        const waterHeightRatio = Math.min(1, this.state.waterLevel / 15);
        const channelWidth = riverWidth * 0.35 * (0.7 + waterHeightRatio * 0.3);
        
        const outerRatio = this.calculation ? this.calculation.diversionRatio : 0.6;
        const innerRatio = 1 - outerRatio;
        
        this.ctx.save();
        
        const outerGradient = this.ctx.createLinearGradient(0, riverCenterY + outerRiverOffset - channelWidth / 2, 0, riverCenterY + outerRiverOffset + channelWidth / 2);
        outerGradient.addColorStop(0, `rgba(251, 191, 36, ${0.5 + outerRatio * 0.3})`);
        outerGradient.addColorStop(0.5, `rgba(217, 119, 6, ${0.7 + outerRatio * 0.2})`);
        outerGradient.addColorStop(1, `rgba(180, 83, 9, ${0.5 + outerRatio * 0.3})`);
        
        this.ctx.fillStyle = outerGradient;
        this.ctx.beginPath();
        const outerTop = riverCenterY + outerRiverOffset - channelWidth / 2;
        const outerBottom = riverCenterY + outerRiverOffset + channelWidth / 2;
        
        this.ctx.moveTo(fishMouthX + 40, riverCenterY - riverWidth * 0.3);
        for (let x = fishMouthX + 40; x <= this.layout.maxRiverX; x += 5) {
            const wave = Math.sin(x * 0.018 + Date.now() * 0.002) * 3;
            this.ctx.lineTo(x, outerTop + wave);
        }
        this.ctx.lineTo(this.layout.maxRiverX, outerBottom);
        for (let x = this.layout.maxRiverX; x >= fishMouthX + 40; x -= 5) {
            const wave = Math.sin(x * 0.018 + Date.now() * 0.002 + Math.PI) * 3;
            this.ctx.lineTo(x, outerBottom + wave);
        }
        this.ctx.closePath();
        this.ctx.fill();
        
        const innerGradient = this.ctx.createLinearGradient(0, riverCenterY + innerRiverOffset - channelWidth / 2, 0, riverCenterY + innerRiverOffset + channelWidth / 2);
        innerGradient.addColorStop(0, `rgba(52, 211, 153, ${0.5 + innerRatio * 0.3})`);
        innerGradient.addColorStop(0.5, `rgba(5, 150, 105, ${0.7 + innerRatio * 0.2})`);
        innerGradient.addColorStop(1, `rgba(4, 120, 87, ${0.5 + innerRatio * 0.3})`);
        
        this.ctx.fillStyle = innerGradient;
        this.ctx.beginPath();
        const innerTop = riverCenterY + innerRiverOffset - channelWidth / 2;
        const innerBottom = riverCenterY + innerRiverOffset + channelWidth / 2;
        
        this.ctx.moveTo(fishMouthX + 40, riverCenterY + riverWidth * 0.3);
        for (let x = fishMouthX + 40; x <= baopingkouX + 60; x += 5) {
            const wave = Math.sin(x * 0.018 + Date.now() * 0.002 + 1) * 3;
            this.ctx.lineTo(x, innerTop + wave);
        }
        this.ctx.lineTo(baopingkouX + 60, innerBottom);
        for (let x = baopingkouX + 60; x >= fishMouthX + 40; x -= 5) {
            const wave = Math.sin(x * 0.018 + Date.now() * 0.002 + 1 + Math.PI) * 3;
            this.ctx.lineTo(x, innerBottom + wave);
        }
        this.ctx.closePath();
        this.ctx.fill();
        
        this.ctx.fillStyle = '#92400e';
        this.ctx.font = 'bold 12px Microsoft YaHei';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('外江（排洪）', (fishMouthX + this.layout.maxRiverX) / 2, outerTop - 10);
        
        this.ctx.fillStyle = '#065f46';
        this.ctx.font = 'bold 12px Microsoft YaHei';
        this.ctx.fillText('内江（灌溉）', (fishMouthX + baopingkouX) / 2, innerBottom + 25);
        
        this.ctx.restore();
    }
    
    drawFeishaWeir() {
        const { feishaWeirX, riverCenterY, innerRiverOffset, outerRiverOffset } = this.layout;
        const weirHeightRatio = this.state.weirHeight / 12;
        const weirDisplayHeight = 20 + weirHeightRatio * 30;
        
        const weirSubmergence = this.calculation ? this.calculation.weirSubmergence : 1;
        
        this.ctx.save();
        
        const weirGradient = this.ctx.createLinearGradient(0, riverCenterY + innerRiverOffset - weirDisplayHeight / 2, 0, riverCenterY + innerRiverOffset + weirDisplayHeight / 2);
        weirGradient.addColorStop(0, '#d1d5db');
        weirGradient.addColorStop(0.5, '#6b7280');
        weirGradient.addColorStop(1, '#4b5563');
        
        this.ctx.fillStyle = weirGradient;
        this.ctx.fillRect(feishaWeirX - 30, riverCenterY + innerRiverOffset - weirDisplayHeight / 2, 60, weirDisplayHeight);
        
        this.ctx.strokeStyle = '#374151';
        this.ctx.lineWidth = 2;
        this.ctx.strokeRect(feishaWeirX - 30, riverCenterY + innerRiverOffset - weirDisplayHeight / 2, 60, weirDisplayHeight);
        
        if (weirSubmergence > 0) {
            const overflowHeight = Math.min(weirDisplayHeight * 0.4, weirSubmergence * 15);
            this.ctx.fillStyle = 'rgba(251, 191, 36, 0.7)';
            this.ctx.beginPath();
            this.ctx.moveTo(feishaWeirX - 25, riverCenterY + innerRiverOffset - weirDisplayHeight / 2);
            this.ctx.quadraticCurveTo(feishaWeirX, riverCenterY + innerRiverOffset - weirDisplayHeight / 2 - overflowHeight, feishaWeirX + 25, riverCenterY + innerRiverOffset - weirDisplayHeight / 2);
            this.ctx.lineTo(feishaWeirX + 25, riverCenterY + innerRiverOffset - weirDisplayHeight / 2 + 5);
            this.ctx.quadraticCurveTo(feishaWeirX, riverCenterY + innerRiverOffset - weirDisplayHeight / 2 - overflowHeight + 5, feishaWeirX - 25, riverCenterY + innerRiverOffset - weirDisplayHeight / 2 + 5);
            this.ctx.closePath();
            this.ctx.fill();
            
            if (this.calculation && this.calculation.sedimentFlushed > 0) {
                this.ctx.fillStyle = 'rgba(167, 139, 250, 0.6)';
                for (let i = 0; i < 8; i++) {
                    const px = feishaWeirX + (Math.random() - 0.5) * 40;
                    const py = riverCenterY + innerRiverOffset - weirDisplayHeight / 2 - Math.random() * overflowHeight;
                    this.ctx.beginPath();
                    this.ctx.arc(px, py, 3 + Math.random() * 4, 0, Math.PI * 2);
                    this.ctx.fill();
                }
            }
        }
        
        this.ctx.fillStyle = '#374151';
        this.ctx.font = 'bold 12px Microsoft YaHei';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('飞沙堰', feishaWeirX, riverCenterY + innerRiverOffset - weirDisplayHeight / 2 - 15);
        
        this.ctx.restore();
    }
    
    drawBaopingkou() {
        const { baopingkouX, riverCenterY, innerRiverOffset } = this.layout;
        const waterHeightRatio = Math.min(1, this.state.waterLevel / 15);
        const openingHeight = 40 + waterHeightRatio * 25;
        const openingWidth = 35;
        
        this.ctx.save();
        
        const cliffGradient = this.ctx.createLinearGradient(baopingkouX - 40, 0, baopingkouX + 40, 0);
        cliffGradient.addColorStop(0, '#57534e');
        cliffGradient.addColorStop(0.5, '#78716c');
        cliffGradient.addColorStop(1, '#57534e');
        
        this.ctx.fillStyle = cliffGradient;
        this.ctx.beginPath();
        this.ctx.moveTo(baopingkouX - 40, riverCenterY + innerRiverOffset - 80);
        this.ctx.lineTo(baopingkouX - openingWidth / 2, riverCenterY + innerRiverOffset - openingHeight / 2);
        this.ctx.lineTo(baopingkouX - openingWidth / 2, riverCenterY + innerRiverOffset + openingHeight / 2);
        this.ctx.lineTo(baopingkouX - 40, riverCenterY + innerRiverOffset + 80);
        this.ctx.lineTo(baopingkouX - 40, riverCenterY + innerRiverOffset - 80);
        this.ctx.closePath();
        this.ctx.fill();
        
        this.ctx.beginPath();
        this.ctx.moveTo(baopingkouX + 40, riverCenterY + innerRiverOffset - 80);
        this.ctx.lineTo(baopingkouX + openingWidth / 2, riverCenterY + innerRiverOffset - openingHeight / 2);
        this.ctx.lineTo(baopingkouX + openingWidth / 2, riverCenterY + innerRiverOffset + openingHeight / 2);
        this.ctx.lineTo(baopingkouX + 40, riverCenterY + innerRiverOffset + 80);
        this.ctx.lineTo(baopingkouX + 40, riverCenterY + innerRiverOffset - 80);
        this.ctx.closePath();
        this.ctx.fill();
        
        this.ctx.strokeStyle = '#292524';
        this.ctx.lineWidth = 2;
        this.ctx.stroke();
        
        this.ctx.fillStyle = 'rgba(52, 211, 153, 0.8)';
        this.ctx.fillRect(baopingkouX - openingWidth / 2, riverCenterY + innerRiverOffset - openingHeight / 2, openingWidth, openingHeight);
        
        this.ctx.fillStyle = '#292524';
        this.ctx.font = 'bold 14px Microsoft YaHei';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('宝瓶口', baopingkouX, riverCenterY + innerRiverOffset - 90);
        
        this.ctx.font = '11px Microsoft YaHei';
        this.ctx.fillStyle = '#44403c';
        this.ctx.fillText('（节制闸）', baopingkouX, riverCenterY + innerRiverOffset + 100);
        
        this.ctx.restore();
    }
    
    drawParticles(deltaTime) {
        if (!this.calculation) return;
        
        const { fishMouthX, feishaWeirX, baopingkouX, riverCenterY, innerRiverOffset, outerRiverOffset } = this.layout;
        const outerRatio = this.calculation.diversionRatio;
        
        this.waterParticles.forEach((p, index) => {
            const speedFactor = this.calculation.velocity / 3;
            p.x += p.speed * speedFactor * deltaTime * 0.06;
            
            if (p.path === 'main') {
                p.y = riverCenterY + Math.sin(p.x * 0.02) * 30 + (Math.random() - 0.5) * 20;
                
                if (p.x > fishMouthX && p.pathProgress < 0.5) {
                    p.pathProgress = 0.5;
                    if (Math.random() < outerRatio) {
                        p.path = 'outer';
                        p.targetY = riverCenterY + outerRiverOffset;
                    } else {
                        p.path = 'inner';
                        p.targetY = riverCenterY + innerRiverOffset;
                    }
                }
            } else if (p.path === 'outer') {
                p.y += (p.targetY - p.y) * 0.05;
                p.y += Math.sin(p.x * 0.03) * 8;
            } else if (p.path === 'inner') {
                p.y += (p.targetY - p.y) * 0.05;
                p.y += Math.sin(p.x * 0.03) * 8;
                
                if (p.x > feishaWeirX - 30 && p.x < feishaWeirX + 30) {
                    if (this.calculation.weirSubmergence > 0 && Math.random() < 0.02) {
                        p.path = 'outer';
                        p.targetY = riverCenterY + outerRiverOffset;
                    }
                }
                
                if (p.x > baopingkouX + 60) {
                    p.x = this.layout.minRiverX - 20;
                    p.path = 'main';
                    p.pathProgress = 0;
                }
            }
            
            if (p.x > this.layout.maxRiverX + 50) {
                p.x = this.layout.minRiverX - 20;
                p.path = 'main';
                p.pathProgress = 0;
            }
            
            const gradient = this.ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
            if (p.path === 'outer') {
                gradient.addColorStop(0, `rgba(251, 191, 36, ${p.opacity})`);
                gradient.addColorStop(1, 'rgba(251, 191, 36, 0)');
            } else if (p.path === 'inner') {
                gradient.addColorStop(0, `rgba(52, 211, 153, ${p.opacity})`);
                gradient.addColorStop(1, 'rgba(52, 211, 153, 0)');
            } else {
                gradient.addColorStop(0, `rgba(96, 165, 250, ${p.opacity})`);
                gradient.addColorStop(1, 'rgba(96, 165, 250, 0)');
            }
            
            this.ctx.fillStyle = gradient;
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            this.ctx.fill();
        });
        
        this.sedimentParticles.forEach((p, index) => {
            const speedFactor = this.calculation.velocity / 4;
            p.x += p.speed * speedFactor * deltaTime * 0.05;
            
            if (p.path === 'main') {
                p.y = riverCenterY + Math.sin(p.x * 0.02 + 1) * 25 + (Math.random() - 0.5) * 15;
                
                if (p.x > fishMouthX && p.pathProgress < 0.5) {
                    p.pathProgress = 0.5;
                    if (Math.random() < outerRatio * 0.7) {
                        p.path = 'outer';
                        p.targetY = riverCenterY + outerRiverOffset;
                    } else {
                        p.path = 'inner';
                        p.targetY = riverCenterY + innerRiverOffset;
                    }
                }
            } else if (p.path === 'outer') {
                p.y += (p.targetY - p.y) * 0.04;
                p.y += Math.sin(p.x * 0.035) * 6;
            } else if (p.path === 'inner') {
                p.y += (p.targetY - p.y) * 0.04;
                p.y += Math.sin(p.x * 0.035) * 6;
                
                if (p.x > feishaWeirX - 30 && p.x < feishaWeirX + 30) {
                    if (this.calculation.weirSubmergence > 1 && this.calculation.sedimentFlushed > 0 && Math.random() < 0.08) {
                        p.path = 'outer';
                        p.targetY = riverCenterY + outerRiverOffset;
                        p.flushed = true;
                    }
                }
                
                if (p.x > baopingkouX + 40) {
                    p.x = this.layout.minRiverX - 20;
                    p.path = 'main';
                    p.pathProgress = 0;
                    p.flushed = false;
                }
            }
            
            if (p.x > this.layout.maxRiverX + 50) {
                p.x = this.layout.minRiverX - 20;
                p.path = 'main';
                p.pathProgress = 0;
                p.flushed = false;
            }
            
            const color = p.flushed ? '167, 139, 250' : '146, 64, 14';
            const gradient = this.ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
            gradient.addColorStop(0, `rgba(${color}, ${p.opacity})`);
            gradient.addColorStop(1, `rgba(${color}, 0)`);
            
            this.ctx.fillStyle = gradient;
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            this.ctx.fill();
        });
        
        while (this.waterParticles.length < 80) {
            this.addWaterParticle();
        }
        while (this.sedimentParticles.length < 30) {
            this.addSedimentParticle();
        }
    }
    
    drawLabels() {
        const { minRiverX, maxRiverX, riverCenterY } = this.layout;
        
        this.ctx.save();
        
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        this.ctx.font = 'bold 14px Microsoft YaHei';
        this.ctx.textAlign = 'center';
        
        this.ctx.fillStyle = '#1e40af';
        this.ctx.fillText('岷江', minRiverX + 60, riverCenterY - 120);
        
        const arrowY = riverCenterY - 100;
        this.ctx.strokeStyle = '#1e40af';
        this.ctx.lineWidth = 3;
        this.ctx.beginPath();
        this.ctx.moveTo(minRiverX + 30, arrowY);
        this.ctx.lineTo(minRiverX + 100, arrowY);
        this.ctx.lineTo(minRiverX + 90, arrowY - 5);
        this.ctx.moveTo(minRiverX + 100, arrowY);
        this.ctx.lineTo(minRiverX + 90, arrowY + 5);
        this.ctx.stroke();
        
        if (this.calculation) {
            this.ctx.fillStyle = 'rgba(30, 64, 175, 0.9)';
            this.ctx.font = '12px Microsoft YaHei';
            this.ctx.fillText(`流量: ${this.calculation.inflow} m³/s`, minRiverX + 80, riverCenterY - 80);
            this.ctx.fillText(`流速: ${this.calculation.velocity} m/s`, minRiverX + 80, riverCenterY - 60);
            
            const outerPct = Math.round(this.calculation.diversionRatio * 100);
            const innerPct = 100 - outerPct;
            this.ctx.fillStyle = '#92400e';
            this.ctx.font = 'bold 13px Microsoft YaHei';
            this.ctx.fillText(`${outerPct}%`, (this.layout.fishMouthX + maxRiverX) / 2, riverCenterY + this.layout.outerRiverOffset - 30);
            
            this.ctx.fillStyle = '#065f46';
            this.ctx.fillText(`${innerPct}%`, (this.layout.fishMouthX + this.layout.baopingkouX) / 2, riverCenterY + this.layout.innerRiverOffset + 45);
        }
        
        this.ctx.restore();
    }
    
    render(timestamp) {
        const deltaTime = timestamp - this.lastTime;
        this.lastTime = timestamp;
        
        this.ctx.clearRect(0, 0, this.width, this.height);
        
        this.drawBackground();
        this.drawRiver();
        this.drawInnerOuterRivers();
        this.drawFishMouth();
        this.drawFeishaWeir();
        this.drawBaopingkou();
        this.drawParticles(deltaTime);
        this.drawLabels();
        
        this.animationId = requestAnimationFrame((t) => this.render(t));
    }
    
    start() {
        if (!this.animationId) {
            this.lastTime = performance.now();
            this.animationId = requestAnimationFrame((t) => this.render(t));
        }
    }
    
    stop() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
    }
}
