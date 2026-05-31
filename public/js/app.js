class DujiangyanApp {
    constructor() {
        this.canvas = new DujiangyanCanvas('simulationCanvas');
        this.chart = new DiversionChart('diversionChart');
        this.currentCalculation = null;
        this.bestOptimizationParams = null;
        
        this.initElements();
        this.initEventListeners();
        this.calculate();
        this.canvas.start();
    }
    
    initElements() {
        this.waterLevelSlider = document.getElementById('waterLevel');
        this.weirHeightSlider = document.getElementById('weirHeight');
        this.inflowSlider = document.getElementById('inflow');
        this.sedimentSlider = document.getElementById('sediment');
        this.fishMouthWidthSlider = document.getElementById('fishMouthWidth');
        this.fishMouthPositionSlider = document.getElementById('fishMouthPosition');
        this.fishMouthAngleSlider = document.getElementById('fishMouthAngle');
        
        this.waterLevelValue = document.getElementById('waterLevelValue');
        this.weirHeightValue = document.getElementById('weirHeightValue');
        this.inflowValue = document.getElementById('inflowValue');
        this.sedimentValue = document.getElementById('sedimentValue');
        this.fishMouthWidthValue = document.getElementById('fishMouthWidthValue');
        this.fishMouthPositionValue = document.getElementById('fishMouthPositionValue');
        this.fishMouthAngleValue = document.getElementById('fishMouthAngleValue');
        
        this.calculateBtn = document.getElementById('calculateBtn');
        this.saveSnapshotBtn = document.getElementById('saveSnapshotBtn');
        this.loadSnapshotsBtn = document.getElementById('loadSnapshotsBtn');
        
        this.outerFlowDisplay = document.getElementById('outerFlow');
        this.innerFlowDisplay = document.getElementById('innerFlow');
        this.diversionRatioDisplay = document.getElementById('diversionRatio');
        this.velocityDisplay = document.getElementById('velocity');
        this.sedimentDepositedDisplay = document.getElementById('sedimentDeposited');
        this.sedimentFlushedDisplay = document.getElementById('sedimentFlushed');
        
        this.snapshotModal = document.getElementById('snapshotModal');
        this.snapshotNameInput = document.getElementById('snapshotName');
        this.confirmSaveBtn = document.getElementById('confirmSaveBtn');
        this.cancelSaveBtn = document.getElementById('cancelSaveBtn');
        
        this.snapshotsSection = document.getElementById('snapshotsSection');
        this.snapshotsList = document.getElementById('snapshotsList');
        
        this.generateCurveBtn = document.getElementById('generateCurveBtn');
        this.curveParamSelect = document.getElementById('curveParam');
        
        this.runOptimizationBtn = document.getElementById('runOptimizationBtn');
        this.optimizationTargetSelect = document.getElementById('optimizationTarget');
        this.optimizationIterationsSelect = document.getElementById('optimizationIterations');
        this.optimizationResultDiv = document.getElementById('optimizationResult');
        this.applyOptimizationBtn = document.getElementById('applyOptimizationBtn');
        
        this.optWidthDisplay = document.getElementById('optWidth');
        this.optPositionDisplay = document.getElementById('optPosition');
        this.optAngleDisplay = document.getElementById('optAngle');
        this.optFitnessDisplay = document.getElementById('optFitness');
    }
    
    initEventListeners() {
        const updateValue = (element, display, unit, decimals = 1) => {
            const value = parseFloat(element.value);
            display.textContent = value.toFixed(decimals) + ' ' + unit;
        };
        
        this.waterLevelSlider.addEventListener('input', () => {
            updateValue(this.waterLevelSlider, this.waterLevelValue, 'm', 1);
            this.calculate();
        });
        
        this.weirHeightSlider.addEventListener('input', () => {
            updateValue(this.weirHeightSlider, this.weirHeightValue, 'm', 1);
            this.calculate();
        });
        
        this.inflowSlider.addEventListener('input', () => {
            updateValue(this.inflowSlider, this.inflowValue, 'm³/s', 0);
            this.calculate();
        });
        
        this.sedimentSlider.addEventListener('input', () => {
            updateValue(this.sedimentSlider, this.sedimentValue, 'kg/m³', 2);
            this.calculate();
        });
        
        this.fishMouthWidthSlider.addEventListener('input', () => {
            updateValue(this.fishMouthWidthSlider, this.fishMouthWidthValue, 'm', 0);
            this.calculate();
        });
        
        this.fishMouthPositionSlider.addEventListener('input', () => {
            updateValue(this.fishMouthPositionSlider, this.fishMouthPositionValue, '', 2);
            this.calculate();
        });
        
        this.fishMouthAngleSlider.addEventListener('input', () => {
            updateValue(this.fishMouthAngleSlider, this.fishMouthAngleValue, '°', 0);
            this.calculate();
        });
        
        this.calculateBtn.addEventListener('click', () => this.calculate(true));
        this.saveSnapshotBtn.addEventListener('click', () => this.showSaveModal());
        this.loadSnapshotsBtn.addEventListener('click', () => this.toggleSnapshots());
        
        this.confirmSaveBtn.addEventListener('click', () => this.saveSnapshot());
        this.cancelSaveBtn.addEventListener('click', () => this.hideSaveModal());
        
        this.snapshotModal.addEventListener('click', (e) => {
            if (e.target === this.snapshotModal) {
                this.hideSaveModal();
            }
        });
        
        this.generateCurveBtn.addEventListener('click', () => this.generateCurve());
        this.runOptimizationBtn.addEventListener('click', () => this.runOptimization());
        this.applyOptimizationBtn.addEventListener('click', () => this.applyOptimization());
    }
    
    getCurrentState() {
        return {
            waterLevel: parseFloat(this.waterLevelSlider.value),
            weirHeight: parseFloat(this.weirHeightSlider.value),
            inflow: parseFloat(this.inflowSlider.value),
            sedimentConcentration: parseFloat(this.sedimentSlider.value),
            fishMouthWidth: parseFloat(this.fishMouthWidthSlider.value),
            fishMouthPosition: parseFloat(this.fishMouthPositionSlider.value),
            fishMouthAngle: parseFloat(this.fishMouthAngleSlider.value)
        };
    }
    
    async calculate(useServer = false) {
        const state = this.getCurrentState();
        
        let result;
        
        if (useServer) {
            try {
                const response = await fetch('/api/snapshots/calculate', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        water_level: state.waterLevel,
                        weir_height: state.weirHeight,
                        inflow: state.inflow,
                        sediment_concentration: state.sedimentConcentration,
                        fish_mouth_width: state.fishMouthWidth,
                        fish_mouth_position: state.fishMouthPosition,
                        fish_mouth_angle: state.fishMouthAngle
                    })
                });
                const data = await response.json();
                result = data.result || data;
            } catch (error) {
                console.log('使用本地计算:', error.message);
                result = hydraulicsModel.calculate(state);
            }
        } else {
            result = hydraulicsModel.calculate(state);
        }
        
        this.currentCalculation = result;
        this.updateDisplay(result);
        this.canvas.updateState(state, result);
    }
    
    updateDisplay(result) {
        const outerPct = Math.round(result.diversionRatio * 100);
        const innerPct = 100 - outerPct;
        
        this.outerFlowDisplay.textContent = `${result.outerFlow} m³/s (${outerPct}%)`;
        this.innerFlowDisplay.textContent = `${result.innerFlow} m³/s (${innerPct}%)`;
        this.diversionRatioDisplay.textContent = `外${outerPct}% / 内${innerPct}%`;
        this.velocityDisplay.textContent = `${result.velocity} m/s`;
        this.sedimentDepositedDisplay.textContent = `${result.sedimentDeposited} kg/s`;
        this.sedimentFlushedDisplay.textContent = `${result.sedimentFlushed} kg/s`;
    }
    
    async generateCurve() {
        const paramName = this.curveParamSelect.value;
        const state = this.getCurrentState();
        
        const paramRanges = {
            waterLevel: { start: 2, end: 15, step: 0.5 },
            weirHeight: { start: 3, end: 12, step: 0.5 },
            inflow: { start: 200, end: 3000, step: 100 },
            sedimentConcentration: { start: 0.1, end: 3, step: 0.1 },
            fishMouthWidth: { start: 15, end: 50, step: 1 },
            fishMouthPosition: { start: 0.2, end: 0.8, step: 0.02 },
            fishMouthAngle: { start: 5, end: 30, step: 1 }
        };
        
        const range = paramRanges[paramName] || paramRanges.waterLevel;
        
        this.generateCurveBtn.disabled = true;
        this.generateCurveBtn.textContent = '生成中...';
        
        try {
            const response = await fetch('/api/curves/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    paramName,
                    paramStart: range.start,
                    paramEnd: range.end,
                    paramStep: range.step,
                    baseParams: state
                })
            });
            
            const data = await response.json();
            
            if (data.success) {
                this.chart.setData(data.data, data.paramName, data.paramLabel);
            }
        } catch (error) {
            console.log('曲线生成失败:', error.message);
            
            const curveData = [];
            for (let value = range.start; value <= range.end; value += range.step) {
                const curveState = { ...state, [paramName]: value };
                const result = hydraulicsModel.calculate(curveState);
                curveData.push({
                    param: value,
                    diversionRatio: result.diversionRatio,
                    outerFlow: result.outerFlow,
                    innerFlow: result.innerFlow,
                    sedimentFlushed: result.sedimentFlushed,
                    sedimentDeposited: result.sedimentDeposited,
                    velocity: result.velocity
                });
            }
            
            const paramLabels = {
                waterLevel: '水位 (m)',
                weirHeight: '堰高 (m)',
                inflow: '流量 (m³/s)',
                sedimentConcentration: '含沙量 (kg/m³)',
                fishMouthWidth: '鱼嘴宽度 (m)',
                fishMouthPosition: '鱼嘴位置',
                fishMouthAngle: '鱼嘴角度 (°)'
            };
            
            this.chart.setData(curveData, paramName, paramLabels[paramName] || paramName);
        }
        
        this.generateCurveBtn.disabled = false;
        this.generateCurveBtn.textContent = '生成曲线';
    }
    
    async runOptimization() {
        const targetType = this.optimizationTargetSelect.value;
        const iterations = parseInt(this.optimizationIterationsSelect.value);
        const state = this.getCurrentState();
        
        this.runOptimizationBtn.disabled = true;
        this.runOptimizationBtn.textContent = '优化中...';
        this.optimizationResultDiv.style.display = 'none';
        
        try {
            const response = await fetch('/api/optimization/run', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: `优化-${new Date().toLocaleString('zh-CN')}`,
                    targetType,
                    iterations,
                    baseParams: state
                })
            });
            
            const data = await response.json();
            
            if (data.success) {
                this.bestOptimizationParams = data.bestSolution.params;
                
                this.optWidthDisplay.textContent = data.bestSolution.params.fishMouthWidth.toFixed(1) + ' m';
                this.optPositionDisplay.textContent = data.bestSolution.params.fishMouthPosition.toFixed(2);
                this.optAngleDisplay.textContent = data.bestSolution.params.fishMouthAngle.toFixed(1) + '°';
                this.optFitnessDisplay.textContent = data.bestSolution.fitness.toFixed(3);
                
                this.optimizationResultDiv.style.display = 'block';
            }
        } catch (error) {
            alert('优化失败: ' + error.message);
        }
        
        this.runOptimizationBtn.disabled = false;
        this.runOptimizationBtn.textContent = '🚀 开始优化';
    }
    
    applyOptimization() {
        if (!this.bestOptimizationParams) return;
        
        this.fishMouthWidthSlider.value = this.bestOptimizationParams.fishMouthWidth;
        this.fishMouthPositionSlider.value = this.bestOptimizationParams.fishMouthPosition;
        this.fishMouthAngleSlider.value = this.bestOptimizationParams.fishMouthAngle;
        
        this.fishMouthWidthValue.textContent = this.bestOptimizationParams.fishMouthWidth.toFixed(0) + ' m';
        this.fishMouthPositionValue.textContent = this.bestOptimizationParams.fishMouthPosition.toFixed(2);
        this.fishMouthAngleValue.textContent = this.bestOptimizationParams.fishMouthAngle.toFixed(0) + '°';
        
        this.calculate();
    }
    
    showSaveModal() {
        const now = new Date();
        const defaultName = `快照 ${now.toLocaleString('zh-CN')}`;
        this.snapshotNameInput.value = defaultName;
        this.snapshotModal.classList.add('show');
        this.snapshotNameInput.focus();
    }
    
    hideSaveModal() {
        this.snapshotModal.classList.remove('show');
    }
    
    async saveSnapshot() {
        const name = this.snapshotNameInput.value.trim();
        if (!name) {
            alert('请输入快照名称');
            return;
        }
        
        try {
            const response = await fetch('/api/snapshots', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name,
                    water_level: parseFloat(this.waterLevelSlider.value),
                    weir_height: parseFloat(this.weirHeightSlider.value),
                    inflow: parseFloat(this.inflowSlider.value),
                    sediment_concentration: parseFloat(this.sedimentSlider.value),
                    fish_mouth_width: parseFloat(this.fishMouthWidthSlider.value),
                    fish_mouth_position: parseFloat(this.fishMouthPositionSlider.value),
                    fish_mouth_angle: parseFloat(this.fishMouthAngleSlider.value)
                })
            });
            
            const data = await response.json();
            
            if (data.success) {
                this.hideSaveModal();
                alert('快照保存成功！');
                if (this.snapshotsSection.style.display !== 'none') {
                    this.loadSnapshots();
                }
            }
        } catch (error) {
            alert('保存失败: ' + error.message);
        }
    }
    
    async toggleSnapshots() {
        if (this.snapshotsSection.style.display === 'none') {
            this.snapshotsSection.style.display = 'block';
            this.loadSnapshots();
        } else {
            this.snapshotsSection.style.display = 'none';
        }
    }
    
    async loadSnapshots() {
        try {
            const response = await fetch('/api/snapshots');
            const snapshots = await response.json();
            this.renderSnapshots(snapshots);
        } catch (error) {
            this.snapshotsList.innerHTML = '<p style="color: #c53030;">加载失败，请确保服务器运行</p>';
        }
    }
    
    renderSnapshots(snapshots) {
        if (snapshots.length === 0) {
            this.snapshotsList.innerHTML = '<p style="color: #718096; text-align: center;">暂无历史快照</p>';
            return;
        }
        
        this.snapshotsList.innerHTML = snapshots.map(s => `
            <div class="snapshot-item" data-id="${s.id}">
                <div class="snapshot-info">
                    <h4>${s.name}</h4>
                    <p>${new Date(s.created_at).toLocaleString('zh-CN')}</p>
                    <div class="stats">
                        <span>水位: ${s.water_level}m</span>
                        <span>堰高: ${s.weir_height}m</span>
                        <span>流量: ${s.inflow}m³/s</span>
                    </div>
                    <div class="stats">
                        <span>外江: ${s.outer_flow}m³/s</span>
                        <span>内江: ${s.inner_flow}m³/s</span>
                        <span>分流比: ${Math.round(s.diversion_ratio * 100)}%</span>
                    </div>
                    <div class="stats" style="color: #7c3aed;">
                        <span>淤积: ${s.sediment_deposited}kg/s</span>
                        <span>排沙: ${s.sediment_flushed}kg/s</span>
                    </div>
                    ${s.fish_mouth_width ? `
                    <div class="stats" style="color: #059669; font-size: 0.7rem;">
                        <span>鱼嘴宽: ${s.fish_mouth_width}m</span>
                        <span>位置: ${s.fish_mouth_position}</span>
                        <span>角度: ${s.fish_mouth_angle}°</span>
                    </div>
                    ` : ''}
                </div>
                <div style="display: flex; flex-direction: column; gap: 5px;">
                    <button class="btn btn-secondary" onclick="app.loadSnapshot(${s.id}, ${s.water_level}, ${s.weir_height}, ${s.inflow}, ${s.sediment_deposited / s.inflow}, ${s.fish_mouth_width || 30}, ${s.fish_mouth_position || 0.5}, ${s.fish_mouth_angle || 15})" style="padding: 6px 12px; font-size: 0.8rem;">加载</button>
                    <button class="btn btn-danger" onclick="app.deleteSnapshot(${s.id})" style="padding: 6px 12px; font-size: 0.8rem;">删除</button>
                </div>
            </div>
        `).join('');
    }
    
    loadSnapshot(id, waterLevel, weirHeight, inflow, sediment, fishMouthWidth = 30, fishMouthPosition = 0.5, fishMouthAngle = 15) {
        this.waterLevelSlider.value = waterLevel;
        this.weirHeightSlider.value = weirHeight;
        this.inflowSlider.value = inflow;
        this.sedimentSlider.value = Math.max(0.1, Math.min(3, sediment));
        this.fishMouthWidthSlider.value = fishMouthWidth;
        this.fishMouthPositionSlider.value = fishMouthPosition;
        this.fishMouthAngleSlider.value = fishMouthAngle;
        
        this.waterLevelValue.textContent = waterLevel.toFixed(1) + ' m';
        this.weirHeightValue.textContent = weirHeight.toFixed(1) + ' m';
        this.inflowValue.textContent = inflow.toFixed(0) + ' m³/s';
        this.sedimentValue.textContent = sediment.toFixed(2) + ' kg/m³';
        this.fishMouthWidthValue.textContent = fishMouthWidth.toFixed(0) + ' m';
        this.fishMouthPositionValue.textContent = fishMouthPosition.toFixed(2);
        this.fishMouthAngleValue.textContent = fishMouthAngle.toFixed(0) + '°';
        
        this.calculate();
    }
    
    async deleteSnapshot(id) {
        if (!confirm('确定要删除这个快照吗？')) return;
        
        try {
            const response = await fetch(`/api/snapshots/${id}`, {
                method: 'DELETE'
            });
            const data = await response.json();
            
            if (data.success) {
                this.loadSnapshots();
            }
        } catch (error) {
            alert('删除失败: ' + error.message);
        }
    }
}

const app = new DujiangyanApp();
