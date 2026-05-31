class WaterEngineering {
  constructor(options = {}) {
    this.name = options.name || 'Dujiangyan';
    this.g = 9.81;
    this.components = new Map();
    this.state = {};
    this.results = {};
  }

  registerComponent(name, component) {
    this.components.set(name, component);
    component.setEngine(this);
    return this;
  }

  getComponent(name) {
    return this.components.get(name);
  }

  setState(state) {
    this.state = { ...this.state, ...state };
    return this;
  }

  getState(key = null) {
    return key ? this.state[key] : this.state;
  }

  setResults(results) {
    this.results = { ...this.results, ...results };
    return this;
  }

  getResults(key = null) {
    return key ? this.results[key] : this.results;
  }

  calculate(state = null) {
    if (state) {
      this.setState(state);
    }

    this.results = {};

    for (const [name, component] of this.components) {
      if (component.calculate) {
        component.calculate(this.state, this.results);
      }
    }

    return this.getFinalResults();
  }

  getFinalResults() {
    const finalResults = {};
    for (const [name, component] of this.components) {
      if (component.getResults) {
        Object.assign(finalResults, component.getResults());
      }
    }
    return finalResults;
  }

  validateState(requiredFields) {
    for (const field of requiredFields) {
      if (this.state[field] === undefined) {
        throw new Error(`Missing required state field: ${field}`);
      }
    }
    return true;
  }
}

class EngineeringComponent {
  constructor() {
    this.engine = null;
    this.localResults = {};
  }

  setEngine(engine) {
    this.engine = engine;
  }

  setState(state) {
    if (this.engine) {
      this.engine.setState(state);
    }
  }

  getState(key) {
    return this.engine ? this.engine.getState(key) : null;
  }

  setResults(results) {
    this.localResults = { ...this.localResults, ...results };
    if (this.engine) {
      this.engine.setResults(results);
    }
  }

  getResults() {
    return { ...this.localResults };
  }

  calculate(state, results) {
    throw new Error('Component must implement calculate method');
  }
}

module.exports = {
  WaterEngineering,
  EngineeringComponent
};
