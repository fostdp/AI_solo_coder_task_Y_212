const { EngineeringComponent } = require('./WaterEngineering');

class Hydraulics extends EngineeringComponent {
  constructor(options = {}) {
    super();
    this.config = {
      g: 9.81,
      outerChannelWidth: 25,
      innerChannelWidth: 15,
      baopingkouWidth: 12,
      baopingkouHeight: 8,
      weirCoefficient: 1.84,
      ...options
    };
  }

  calculate(state, sharedResults) {
    const {
      waterLevel,
      weirHeight,
      inflow,
      fishMouthWidth = 30
    } = state;

    const { diversionRatio = 0.6 } = sharedResults;

    const totalDepth = waterLevel;
    const crossSectionalArea = fishMouthWidth * totalDepth;
    const velocity = inflow / crossSectionalArea;

    const weirSubmergence = waterLevel - weirHeight;

    const outerFlow = inflow * diversionRatio;
    let innerFlow = inflow * (1 - diversionRatio);

    const baopingkouMax = this.config.baopingkouWidth * this.config.baopingkouHeight * 
      Math.sqrt(this.config.g * this.config.baopingkouHeight);
    
    if (innerFlow > baopingkouMax) {
      innerFlow = baopingkouMax;
    }

    const innerVelocity = innerFlow / (this.config.innerChannelWidth * totalDepth);

    const results = {
      inflow,
      outerFlow: this.round(outerFlow, 1),
      innerFlow: this.round(innerFlow, 1),
      velocity: this.round(velocity, 2),
      innerVelocity: this.round(innerVelocity, 2),
      weirSubmergence: this.round(weirSubmergence, 2),
      baopingkouMaxFlow: this.round(baopingkouMax, 1),
      totalDepth: this.round(totalDepth, 2),
      crossSectionalArea: this.round(crossSectionalArea, 2)
    };

    this.setResults(results);
    Object.assign(sharedResults, results);

    return results;
  }

  round(value, decimals = 2) {
    const factor = Math.pow(10, decimals);
    return Math.round(value * factor) / factor;
  }

  getFlowRates() {
    return {
      inflow: this.localResults.inflow,
      outerFlow: this.localResults.outerFlow,
      innerFlow: this.localResults.innerFlow,
      baopingkouMax: this.localResults.baopingkouMaxFlow
    };
  }

  getVelocityProfile() {
    return {
      mainChannel: this.localResults.velocity,
      innerChannel: this.localResults.innerVelocity
    };
  }

  calculateWeirFlow(weirSubmergence) {
    if (weirSubmergence <= 0) return 0;
    return this.config.weirCoefficient * this.config.outerChannelWidth * 
      Math.pow(weirSubmergence, 1.5);
  }
}

module.exports = Hydraulics;
