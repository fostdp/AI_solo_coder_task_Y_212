const express = require('express');
const router = express.Router();
const db = require('../database');
const { dujiangyan } = require('../models/Dujiangyan');

router.get('/', (req, res) => {
  db.all('SELECT * FROM snapshots ORDER BY created_at DESC LIMIT 20', (err, snapshots) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(snapshots);
  });
});

router.get('/analysis/:id', (req, res) => {
  db.get('SELECT * FROM snapshots WHERE id = ?', [req.params.id], (err, snapshot) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    if (!snapshot) {
      res.status(404).json({ error: 'Snapshot not found' });
      return;
    }
    
    const analysis = {
      snapshot,
      diversionBreakdown: {
        widthEffect: snapshot.width_effect,
        positionEffect: snapshot.position_effect,
        angleEffect: snapshot.angle_effect,
        totalAdjustment: snapshot.geometry_adjustment,
        baseRatio: snapshot.base_geometry_ratio,
        finalRatio: snapshot.diversion_ratio
      },
      sedimentBalance: {
        load: snapshot.sediment_load,
        capacity: snapshot.sediment_capacity,
        deposited: snapshot.sediment_deposited,
        flushed: snapshot.sediment_flushed,
        net: snapshot.net_sediment
      }
    };
    
    res.json(analysis);
  });
});

router.post('/', (req, res) => {
  const { 
    name, 
    water_level, 
    weir_height, 
    inflow, 
    sediment_concentration,
    fish_mouth_width = 30,
    fish_mouth_position = 0.5,
    fish_mouth_angle = 15
  } = req.body;
  
  const result = dujiangyan.calculate({
    waterLevel: water_level,
    weirHeight: weir_height,
    inflow,
    sedimentConcentration: sediment_concentration,
    fishMouthWidth: fish_mouth_width,
    fishMouthPosition: fish_mouth_position,
    fishMouthAngle: fish_mouth_angle
  });
  
  db.run(`
    INSERT INTO snapshots 
    (name, water_level, weir_height, inflow, outer_flow, inner_flow, 
     sediment_deposited, sediment_flushed, diversion_ratio,
     velocity, inner_velocity, sediment_load, sediment_capacity,
     fish_mouth_width, fish_mouth_position, fish_mouth_angle,
     weir_submergence, baopingkou_max_flow,
     geometry_adjustment, base_geometry_ratio,
     width_effect, position_effect, angle_effect,
     net_sediment, flush_threshold)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, [
    name,
    water_level,
    weir_height,
    inflow,
    result.outerFlow,
    result.innerFlow,
    result.sedimentDeposited,
    result.sedimentFlushed,
    result.diversionRatio,
    result.velocity,
    result.innerVelocity,
    result.sedimentLoad,
    result.sedimentCapacity,
    result.fishMouthWidth,
    result.fishMouthPosition,
    result.fishMouthAngle,
    result.weirSubmergence,
    result.baopingkouMaxFlow,
    result.geometryAdjustment,
    result.baseGeometryRatio,
    result.widthEffect,
    result.positionEffect,
    result.angleEffect,
    result.netSediment,
    result.flushThreshold
  ], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({
      id: this.lastID,
      success: true,
      calculation: result,
      analysis: {
        diversion: dujiangyan.getDiversionAnalysis(),
        flow: dujiangyan.getFlowAnalysis(),
        sediment: dujiangyan.getSedimentAnalysis()
      }
    });
  });
});

router.post('/calculate', (req, res) => {
  const { 
    water_level, 
    weir_height, 
    inflow, 
    sediment_concentration,
    fish_mouth_width = 30,
    fish_mouth_position = 0.5,
    fish_mouth_angle = 15
  } = req.body;
  
  const result = dujiangyan.calculate({
    waterLevel: water_level,
    weirHeight: weir_height,
    inflow,
    sedimentConcentration: sediment_concentration,
    fishMouthWidth: fish_mouth_width,
    fishMouthPosition: fish_mouth_position,
    fishMouthAngle: fish_mouth_angle
  });
  
  res.json({
    result,
    analysis: {
      diversion: dujiangyan.getDiversionAnalysis(),
      flow: dujiangyan.getFlowAnalysis(),
      sediment: dujiangyan.getSedimentAnalysis()
    }
  });
});

router.post('/report', (req, res) => {
  const { 
    water_level, 
    weir_height, 
    inflow, 
    sediment_concentration,
    fish_mouth_width = 30,
    fish_mouth_position = 0.5,
    fish_mouth_angle = 15
  } = req.body;
  
  dujiangyan.calculate({
    waterLevel: water_level,
    weirHeight: weir_height,
    inflow,
    sedimentConcentration: sediment_concentration,
    fishMouthWidth: fish_mouth_width,
    fishMouthPosition: fish_mouth_position,
    fishMouthAngle: fish_mouth_angle
  });
  
  res.json(dujiangyan.getFullReport());
});

router.delete('/:id', (req, res) => {
  db.run('DELETE FROM snapshots WHERE id = ?', [req.params.id], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ success: this.changes > 0 });
  });
});

module.exports = router;
