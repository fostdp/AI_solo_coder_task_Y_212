class DiversionChart {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.width = this.canvas.width;
        this.height = this.canvas.height;
        this.data = null;
        this.paramName = '';
        this.paramLabel = '';
        
        this.padding = { top: 30, right: 60, bottom: 50, left: 60 };
        this.chartWidth = this.width - this.padding.left - this.padding.right;
        this.chartHeight = this.height - this.padding.top - this.padding.bottom;
        
        this.colors = {
            diversion: { line: '#667eea', fill: 'rgba(102, 126, 234, 0.1)' },
            flushing: { line: '#f6d365', fill: 'rgba(246, 211, 101, 0.1)' },
            flow: { line: '#10b981', fill: 'rgba(16, 185, 129, 0.15)' }
        };
    }

    setData(data, paramName, paramLabel) {
        this.data = data;
        this.paramName = paramName;
        this.paramLabel = paramLabel;
        this.draw();
    }

    draw() {
        if (!this.data || this.data.length === 0) {
            this.drawPlaceholder();
            return;
        }

        this.ctx.clearRect(0, 0, this.width, this.height);
        
        this.drawGrid();
        this.drawAxes();
        this.drawFlowArea();
        this.drawFlushingLine();
        this.drawDiversionLine();
        this.drawLabels();
        this.drawLegend();
    }

    drawPlaceholder() {
        this.ctx.fillStyle = '#e2e8f0';
        this.ctx.fillRect(0, 0, this.width, this.height);
        
        this.ctx.fillStyle = '#94a3b8';
        this.ctx.font = '16px Microsoft YaHei';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('选择参数后点击"生成曲线"', this.width / 2, this.height / 2);
        this.ctx.font = '12px Microsoft YaHei';
        this.ctx.fillText('查看分流特性变化', this.width / 2, this.height / 2 + 25);
    }

    drawGrid() {
        this.ctx.strokeStyle = '#e2e8f0';
        this.ctx.lineWidth = 1;

        for (let i = 0; i <= 5; i++) {
            const y = this.padding.top + (this.chartHeight / 5) * i;
            this.ctx.beginPath();
            this.ctx.moveTo(this.padding.left, y);
            this.ctx.lineTo(this.width - this.padding.right, y);
            this.ctx.stroke();
        }

        for (let i = 0; i <= 5; i++) {
            const x = this.padding.left + (this.chartWidth / 5) * i;
            this.ctx.beginPath();
            this.ctx.moveTo(x, this.padding.top);
            this.ctx.lineTo(x, this.height - this.padding.bottom);
            this.ctx.stroke();
        }
    }

    drawAxes() {
        this.ctx.strokeStyle = '#64748b';
        this.ctx.lineWidth = 2;
        
        this.ctx.beginPath();
        this.ctx.moveTo(this.padding.left, this.padding.top);
        this.ctx.lineTo(this.padding.left, this.height - this.padding.bottom);
        this.ctx.lineTo(this.width - this.padding.right, this.height - this.padding.bottom);
        this.ctx.stroke();
    }

    getX(param) {
        const params = this.data.map(d => d.param);
        const min = Math.min(...params);
        const max = Math.max(...params);
        const range = max - min || 1;
        return this.padding.left + ((param - min) / range) * this.chartWidth;
    }

    getYLeft(value, min, max) {
        const range = max - min || 1;
        return this.height - this.padding.bottom - ((value - min) / range) * this.chartHeight;
    }

    drawFlowArea() {
        const flows = this.data.map(d => d.outerFlow);
        const maxFlow = Math.max(...flows) * 1.1;
        const minFlow = 0;

        this.ctx.fillStyle = this.colors.flow.fill;
        this.ctx.beginPath();
        this.ctx.moveTo(this.getX(this.data[0].param), this.getYLeft(0, minFlow, maxFlow));
        
        for (let i = 0; i < this.data.length; i++) {
            this.ctx.lineTo(
                this.getX(this.data[i].param),
                this.getYLeft(this.data[i].outerFlow, minFlow, maxFlow)
            );
        }
        
        this.ctx.lineTo(this.getX(this.data[this.data.length - 1].param), this.getYLeft(0, minFlow, maxFlow));
        this.ctx.closePath();
        this.ctx.fill();

        this.ctx.fillStyle = '#64748b';
        this.ctx.font = '11px Microsoft YaHei';
        this.ctx.textAlign = 'right';
        for (let i = 0; i <= 4; i++) {
            const value = (maxFlow / 4) * i;
            const y = this.getYLeft(value, minFlow, maxFlow);
            this.ctx.fillText(value.toFixed(0), this.padding.left - 8, y + 4);
        }
    }

    drawFlushingLine() {
        const flushing = this.data.map(d => d.sedimentFlushed);
        const maxFlush = Math.max(...flushing) * 1.1 || 1;
        const minFlush = 0;

        this.ctx.strokeStyle = this.colors.flushing.line;
        this.ctx.lineWidth = 3;
        this.ctx.lineCap = 'round';
        this.ctx.lineJoin = 'round';
        
        this.ctx.beginPath();
        for (let i = 0; i < this.data.length; i++) {
            const x = this.getX(this.data[i].param);
            const y = this.getYLeft(this.data[i].sedimentFlushed, minFlush, maxFlush);
            if (i === 0) {
                this.ctx.moveTo(x, y);
            } else {
                this.ctx.lineTo(x, y);
            }
        }
        this.ctx.stroke();

        this.ctx.fillStyle = '#64748b';
        this.ctx.font = '11px Microsoft YaHei';
        this.ctx.textAlign = 'left';
        for (let i = 0; i <= 4; i++) {
            const value = (maxFlush / 4) * i;
            const y = this.getYLeft(value, minFlush, maxFlush);
            this.ctx.fillText(value.toFixed(0), this.width - this.padding.right + 8, y + 4);
        }
    }

    drawDiversionLine() {
        const ratios = this.data.map(d => d.diversionRatio);
        const maxRatio = Math.max(0.9, Math.max(...ratios) * 1.1);
        const minRatio = Math.min(0.2, Math.min(...ratios) * 0.9);

        this.ctx.strokeStyle = this.colors.diversion.line;
        this.ctx.lineWidth = 3;
        this.ctx.lineCap = 'round';
        this.ctx.lineJoin = 'round';
        
        this.ctx.beginPath();
        for (let i = 0; i < this.data.length; i++) {
            const x = this.getX(this.data[i].param);
            const y = this.getYLeft(this.data[i].diversionRatio, minRatio, maxRatio);
            if (i === 0) {
                this.ctx.moveTo(x, y);
            } else {
                this.ctx.lineTo(x, y);
            }
        }
        this.ctx.stroke();

        this.ctx.fillStyle = this.colors.diversion.line;
        for (let i = 0; i < this.data.length; i++) {
            if (i % Math.ceil(this.data.length / 10) === 0) {
                const x = this.getX(this.data[i].param);
                const y = this.getYLeft(this.data[i].diversionRatio, minRatio, maxRatio);
                this.ctx.beginPath();
                this.ctx.arc(x, y, 5, 0, Math.PI * 2);
                this.ctx.fill();
            }
        }
    }

    drawLabels() {
        const params = this.data.map(d => d.param);
        const min = Math.min(...params);
        const max = Math.max(...params);

        this.ctx.fillStyle = '#475569';
        this.ctx.font = '12px Microsoft YaHei';
        this.ctx.textAlign = 'center';
        
        for (let i = 0; i <= 5; i++) {
            const value = min + (max - min) / 5 * i;
            const x = this.getX(value);
            this.ctx.fillText(value.toFixed(1), x, this.height - this.padding.bottom + 20);
        }

        this.ctx.font = '13px Microsoft YaHei';
        this.ctx.fillStyle = '#1e293b';
        this.ctx.fillText(this.paramLabel || '参数', this.width / 2, this.height - 10);

        this.ctx.save();
        this.ctx.translate(15, this.height / 2);
        this.ctx.rotate(-Math.PI / 2);
        this.ctx.fillText('流量 / 排沙量 (kg/s)', 0, 0);
        this.ctx.restore();
    }

    drawLegend() {
        const legendItems = [
            { color: this.colors.diversion.line, label: '分流比例 (右轴%)' },
            { color: this.colors.flushing.line, label: '排沙量' },
            { color: this.colors.flow.fill, label: '外江流量', isArea: true }
        ];

        let x = this.padding.left + 10;
        const y = 10;

        legendItems.forEach(item => {
            this.ctx.fillStyle = item.color;
            if (item.isArea) {
                this.ctx.fillRect(x, y, 20, 12);
            } else {
                this.ctx.fillRect(x, y + 4, 20, 4);
            }
            
            this.ctx.fillStyle = '#475569';
            this.ctx.font = '11px Microsoft YaHei';
            this.ctx.textAlign = 'left';
            this.ctx.fillText(item.label, x + 25, y + 12);
            x += 130;
        });
    }
}
