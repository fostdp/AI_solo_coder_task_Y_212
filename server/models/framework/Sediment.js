const { EngineeringComponent } = require('./WaterEngineering');

class Sediment extends EngineeringComponent {
  constructor(options = {}) {
    super();
    this.config = {
      capacityCoefficient: 0.03,
      depositionRate: 0.2,
      flushBaseRate: 0.2,
      minFlushVelocity: 1.5,
      vortexBaseStrength: 0.5,
      centrifugalEffectFactor: 0.08,
      flushEnhancementThreshold: 2,
      flushEnhancementMultiplier: 1.5,
      ...options
    };
  }

  calculate(state, sharedResults) {
    const {
      sedimentConcentration = 0.8
    } = state;

    const {
      velocity = 0,
      innerVelocity = 0,
      inflow = 0,
      diversionRatio = 0.6,
      weirSubmergence = 0
    } = sharedResults;

    const sedimentCapacity = this.config.capacityCoefficient * 
      Math.pow(velocity, 3) * (1 + sedimentConcentration * 0.1);
    const sedimentLoad = sedimentConcentration * inflow;
    
    let sedimentDeposited = 0;
    let sedimentFlushed = 0;

    if (sedimentLoad > sedimentCapacity) {
      sedimentDeposited = (sedimentLoad - sedimentCapacity) * this.config.depositionRate;
    }

    const flushThreshold = Math.max(0.5, 1 - sedimentConcentration * 0.3);
    if (weirSubmergence > flushThreshold && velocity > this.config.minFlushVelocity) {
      const vortexStrength = Math.min(1.5, 
        (velocity - this.config.minFlushVelocity) / 2 + sedimentConcentration * 0.2);
      const sedimentEffect = 1 + (sedimentConcentration - 0.8) * 0.5;
      
      sedimentFlushed = sedimentLoad * this.config.flushBaseRate * 
        vortexStrength * diversionRatio * sedimentEffect;
      
      if (weirSubmergence > this.config.flushEnhancementThreshold) {
        sedimentFlushed *= this.config.flushEnhancementMultiplier;
      }
    }

    const centrifugalEffect = Math.min(0.4, innerVelocity * innerVelocity / 12);
    sedimentDeposited += sedimentLoad * centrifugalEffect * this.config.centrifugalEffectFactor;

    sedimentDeposited = Math.max(0, sedimentDeposited - sedimentFlushed * 0.3);

    const results = {
      sedimentConcentration,
      sedimentLoad: this.round(sedimentLoad, 2),
      sedimentCapacity: this.round(sedimentCapacity, 2),
      sedimentDeposited: this.round(sedimentDeposited, 2),
      sedimentFlushed: this.round(sedimentFlushed, 2),
      flushThreshold: this.round(flushThreshold, 3),
      centrifugalEffect: this.round(centrifugalEffect, 4),
      netSediment: this.round(sedimentDeposited - sedimentFlushed, 2)
    };

    this.setResults(results);
    Object.assign(sharedResults, results);

    return results;
  }

  round(value, decimals = 2) {
    const factor = Math.pow(10, decimals);
    return Math.round(value * factor) / factor;
  }

  getSedimentBalance() {
    return {
      load: this.localResults.sedimentLoad,
      capacity: this.localResults.sedimentCapacity,
      deposited: this.localResults.sedimentDeposited,
      flushed: this.localResults.sedimentFlushed,
      net: this.localResults.netSediment
    };
  }

  getFlushStatus() {
    return {
      threshold: this.localResults.flushThreshold,
      isFlushing: this.localResults.sedimentFlushed > 0,
      efficiency: this.localResults.sedimentLoad > 0 ? 
        this.localResults.sedimentFlushed / this.localResults.sedimentLoad : 0
    };
  }

  calculateCarryingCapacity(velocity, concentration = 0.8) {
    return this.config.capacityCoefficient * Math.pow(velocity, 3) * (1 + concentration * 0.1);
  }
}

module.exports = Sediment;
