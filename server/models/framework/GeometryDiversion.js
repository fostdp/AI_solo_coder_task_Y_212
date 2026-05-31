const { EngineeringComponent } = require('./WaterEngineering');

class GeometryDiversion extends EngineeringComponent {
  constructor(options = {}) {
    super();
    this.config = {
      defaultWidth: 30,
      defaultPosition: 0.5,
      defaultAngle: 15,
      minWidth: 15,
      maxWidth: 50,
      minPosition: 0.2,
      maxPosition: 0.8,
      minAngle: 5,
      maxAngle: 30,
      baseRatio: 0.6,
      widthEffectFactor: 0.15,
      positionEffectFactor: 0.35,
      angleEffectFactor: 0.15,
      ...options
    };
  }

  calculate(state, sharedResults) {
    const {
      fishMouthWidth = this.config.defaultWidth,
      fishMouthPosition = this.config.defaultPosition,
      fishMouthAngle = this.config.defaultAngle,
      inflow,
      waterLevel,
      weirHeight
    } = state;

    const clampedWidth = Math.max(this.config.minWidth, Math.min(this.config.maxWidth, fishMouthWidth));
    const clampedPosition = Math.max(this.config.minPosition, Math.min(this.config.maxPosition, fishMouthPosition));
    const clampedAngle = Math.max(this.config.minAngle, Math.min(this.config.maxAngle, fishMouthAngle));

    const widthEffect = (clampedWidth - 30) / 35 * this.config.widthEffectFactor;
    const angleEffect = (clampedAngle - 15) / 25 * this.config.angleEffectFactor;
    const positionEffect = (clampedPosition - 0.5) * this.config.positionEffectFactor;

    const geometryAdjustment = positionEffect + widthEffect + angleEffect;
    const baseGeometryRatio = this.config.baseRatio + geometryAdjustment;

    const weirSubmergence = waterLevel - weirHeight;
    let outerFlowRatio = baseGeometryRatio;

    if (weirSubmergence > 0) {
      const outerChannelWidth = 25;
      const weirFlow = 1.84 * outerChannelWidth * Math.pow(weirSubmergence, 1.5);
      const maxOuterFlow = Math.min(weirFlow, inflow * 0.85);
      const weirBasedRatio = Math.max(0.3, Math.min(0.85, maxOuterFlow / inflow));
      outerFlowRatio = weirBasedRatio + geometryAdjustment * 0.8;
      outerFlowRatio = Math.max(0.25, Math.min(0.85, outerFlowRatio));
    }

    if (waterLevel < 3) {
      outerFlowRatio = Math.max(0.25, baseGeometryRatio - 0.15);
    } else if (waterLevel > 12) {
      outerFlowRatio = Math.min(0.8, baseGeometryRatio + 0.15);
    }

    const results = {
      fishMouthWidth: clampedWidth,
      fishMouthPosition: clampedPosition,
      fishMouthAngle: clampedAngle,
      geometryAdjustment: this.round(geometryAdjustment, 4),
      baseGeometryRatio: this.round(baseGeometryRatio, 4),
      diversionRatio: this.round(outerFlowRatio, 3),
      widthEffect: this.round(widthEffect, 4),
      positionEffect: this.round(positionEffect, 4),
      angleEffect: this.round(angleEffect, 4)
    };

    this.setResults(results);
    Object.assign(sharedResults, results);

    return results;
  }

  round(value, decimals = 2) {
    const factor = Math.pow(10, decimals);
    return Math.round(value * factor) / factor;
  }

  getGeometryMetrics() {
    return {
      width: this.localResults.fishMouthWidth,
      position: this.localResults.fishMouthPosition,
      angle: this.localResults.fishMouthAngle,
      adjustment: this.localResults.geometryAdjustment,
      baseRatio: this.localResults.baseGeometryRatio
    };
  }

  getDiversionBreakdown() {
    return {
      widthEffect: this.localResults.widthEffect,
      positionEffect: this.localResults.positionEffect,
      angleEffect: this.localResults.angleEffect,
      totalAdjustment: this.localResults.geometryAdjustment,
      finalRatio: this.localResults.diversionRatio
    };
  }
}

module.exports = GeometryDiversion;
