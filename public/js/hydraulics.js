class HydraulicsModel {
    constructor() {
        this.g = 9.81;
        this.fishMouthWidth = 30;
        this.fishMouthPosition = 0.5;
        this.fishMouthAngle = 15;
        this.outerChannelWidth = 25;
        this.innerChannelWidth = 15;
        this.baopingkouWidth = 12;
        this.baopingkouHeight = 8;
    }

    calculate(state) {
        const { 
            waterLevel, 
            weirHeight, 
            inflow, 
            sedimentConcentration,
            fishMouthWidth = this.fishMouthWidth,
            fishMouthPosition = this.fishMouthPosition,
            fishMouthAngle = this.fishMouthAngle
        } = state;
        
        const totalDepth = waterLevel;
        const crossSectionalArea = fishMouthWidth * totalDepth;
        const velocity = inflow / crossSectionalArea;
        
        const weirSubmergence = waterLevel - weirHeight;
        let outerFlowRatio = 0.6;
        
        const widthEffect = (fishMouthWidth - 30) / 35 * 0.15;
        const angleEffect = (fishMouthAngle - 15) / 25 * 0.15;
        const positionEffect = (fishMouthPosition - 0.5) * 0.35;
        const geometryAdjustment = positionEffect + widthEffect + angleEffect;
        const baseGeometryRatio = 0.6 + geometryAdjustment;
        
        if (weirSubmergence > 0) {
            const weirFlow = 1.84 * this.outerChannelWidth * Math.pow(weirSubmergence, 1.5);
            const maxOuterFlow = Math.min(weirFlow, inflow * 0.85);
            const weirBasedRatio = Math.max(0.3, Math.min(0.85, maxOuterFlow / inflow));
            outerFlowRatio = weirBasedRatio + geometryAdjustment * 0.8;
            outerFlowRatio = Math.max(0.25, Math.min(0.85, outerFlowRatio));
        } else {
            outerFlowRatio = baseGeometryRatio;
        }
        
        if (waterLevel < 3) {
            outerFlowRatio = Math.max(0.25, baseGeometryRatio - 0.15);
        } else if (waterLevel > 12) {
            outerFlowRatio = Math.min(0.8, baseGeometryRatio + 0.15);
        }
        
        const outerFlow = inflow * outerFlowRatio;
        let innerFlow = inflow * (1 - outerFlowRatio);
        
        const baopingkouMax = this.baopingkouWidth * this.baopingkouHeight * Math.sqrt(this.g * this.baopingkouHeight);
        if (innerFlow > baopingkouMax) {
            innerFlow = baopingkouMax;
        }
        
        const sedimentCapacity = 0.03 * Math.pow(velocity, 3) * (1 + sedimentConcentration * 0.1);
        const sedimentLoad = sedimentConcentration * inflow;
        let sedimentDeposited = 0;
        let sedimentFlushed = 0;
        
        if (sedimentLoad > sedimentCapacity) {
            sedimentDeposited = (sedimentLoad - sedimentCapacity) * 0.2;
        }
        
        const flushThreshold = Math.max(0.5, 1 - sedimentConcentration * 0.3);
        if (weirSubmergence > flushThreshold && velocity > 1.5) {
            const vortexStrength = Math.min(1.5, (velocity - 1.5) / 2 + sedimentConcentration * 0.2);
            const sedimentEffect = 1 + (sedimentConcentration - 0.8) * 0.5;
            sedimentFlushed = sedimentLoad * 0.2 * vortexStrength * outerFlowRatio * sedimentEffect;
            
            if (weirSubmergence > 2) {
                sedimentFlushed *= 1.5;
            }
        }
        
        const innerVelocity = innerFlow / (this.innerChannelWidth * totalDepth);
        const centrifugalEffect = Math.min(0.4, innerVelocity * innerVelocity / 12);
        sedimentDeposited += sedimentLoad * centrifugalEffect * 0.08;
        
        sedimentDeposited = Math.max(0, sedimentDeposited - sedimentFlushed * 0.3);
        
        return {
            inflow,
            outerFlow: Math.round(outerFlow * 10) / 10,
            innerFlow: Math.round(innerFlow * 10) / 10,
            velocity: Math.round(velocity * 100) / 100,
            weirSubmergence: Math.round(weirSubmergence * 100) / 100,
            sedimentDeposited: Math.round(sedimentDeposited * 100) / 100,
            sedimentFlushed: Math.round(sedimentFlushed * 100) / 100,
            diversionRatio: Math.round(outerFlowRatio * 1000) / 1000,
            innerVelocity: Math.round(innerVelocity * 100) / 100,
            sedimentLoad: Math.round(sedimentLoad * 100) / 100,
            sedimentCapacity: Math.round(sedimentCapacity * 100) / 100,
            fishMouthWidth: Math.round(fishMouthWidth * 10) / 10,
            fishMouthPosition: Math.round(fishMouthPosition * 100) / 100,
            fishMouthAngle: Math.round(fishMouthAngle * 10) / 10,
            baopingkouMaxFlow: Math.round(baopingkouMax * 10) / 10
        };
    }
}

const hydraulicsModel = new HydraulicsModel();
