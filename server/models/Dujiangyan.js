const { WaterEngineering } = require('./framework/WaterEngineering');
const GeometryDiversion = require('./framework/GeometryDiversion');
const Hydraulics = require('./framework/Hydraulics');
const Sediment = require('./framework/Sediment');

class Dujiangyan extends WaterEngineering {
  constructor(options = {}) {
    super({
      name: 'Dujiangyan Irrigation System',
      ...options
    });

    this.registerComponent('geometry', new GeometryDiversion(options.geometry));
    this.registerComponent('hydraulics', new Hydraulics(options.hydraulics));
    this.registerComponent('sediment', new Sediment(options.sediment));
  }

  calculate(state = null) {
    return super.calculate(state);
  }

  getComponent(componentName) {
    return super.getComponent(componentName);
  }

  getDiversionAnalysis() {
    const geometry = this.getComponent('geometry');
    return geometry ? geometry.getDiversionBreakdown() : null;
  }

  getFlowAnalysis() {
    const hydraulics = this.getComponent('hydraulics');
    return hydraulics ? hydraulics.getFlowRates() : null;
  }

  getSedimentAnalysis() {
    const sediment = this.getComponent('sediment');
    return sediment ? sediment.getSedimentBalance() : null;
  }

  getFullReport() {
    return {
      metadata: {
        name: this.name,
        timestamp: new Date().toISOString(),
        state: this.getState()
      },
      diversion: this.getDiversionAnalysis(),
      flow: this.getFlowAnalysis(),
      sediment: this.getSedimentAnalysis(),
      results: this.getFinalResults()
    };
  }

  static getDefaultState() {
    return {
      waterLevel: 8,
      weirHeight: 7,
      inflow: 800,
      sedimentConcentration: 0.8,
      fishMouthWidth: 30,
      fishMouthPosition: 0.5,
      fishMouthAngle: 15
    };
  }

  static createSnapshot(state, name = 'Untitled') {
    const project = new Dujiangyan();
    const results = project.calculate(state);
    
    return {
      name,
      ...results,
      createdAt: new Date().toISOString()
    };
  }
}

const dujiangyanInstance = new Dujiangyan();

module.exports = {
  Dujiangyan,
  dujiangyan: dujiangyanInstance,
  default: dujiangyanInstance
};
