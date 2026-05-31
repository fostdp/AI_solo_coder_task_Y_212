const express = require('express');
const router = express.Router();
const db = require('../database');
const { Dujiangyan } = require('../models/Dujiangyan');

router.get('/', (req, res) => {
  db.all('SELECT * FROM diversion_curves ORDER BY created_at DESC LIMIT 20', (err, curves) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(curves.map(c => ({
      ...c,
      curve_data: JSON.parse(c.curve_data)
    })));
  });
});

router.post('/generate', (req, res) => {
  const {
    paramName = 'waterLevel',
    paramStart = 2,
    paramEnd = 15,
    paramStep = 0.5,
    baseParams = {},
    snapshotId = null
  } = req.body;

  const project = new Dujiangyan();
  const curveData = [];

  const paramMap = {
    waterLevel: '水位 (m)',
    weirHeight: '堰高 (m)',
    inflow: '流量 (m³/s)',
    sedimentConcentration: '含沙量 (kg/m³)',
    fishMouthWidth: '鱼嘴宽度 (m)',
    fishMouthPosition: '鱼嘴位置',
    fishMouthAngle: '鱼嘴角度 (°)'
  };

  for (let value = paramStart; value <= paramEnd; value += paramStep) {
    const state = {
      waterLevel: 8,
      weirHeight: 7,
      inflow: 800,
      sedimentConcentration: 0.8,
      fishMouthWidth: 30,
      fishMouthPosition: 0.5,
      fishMouthAngle: 15,
      ...baseParams,
      [paramName]: value
    };

    const result = project.calculate(state);
    
    curveData.push({
      param: value,
      paramLabel: paramMap[paramName] || paramName,
      diversionRatio: result.diversionRatio,
      outerFlow: result.outerFlow,
      innerFlow: result.innerFlow,
      sedimentFlushed: result.sedimentFlushed,
      sedimentDeposited: result.sedimentDeposited,
      velocity: result.velocity,
      netSediment: result.netSediment || result.sedimentDeposited - result.sedimentFlushed
    });
  }

  if (snapshotId) {
    db.run(`
      INSERT INTO diversion_curves
      (snapshot_id, param_name, param_start, param_end, param_step, curve_data)
      VALUES (?, ?, ?, ?, ?, ?)
    `, [
      snapshotId,
      paramName,
      paramStart,
      paramEnd,
      paramStep,
      JSON.stringify(curveData)
    ], function(err) {
      if (err) {
        console.log('Curve saved to DB');
      }
    });
  }

  res.json({
    success: true,
    paramName,
    paramLabel: paramMap[paramName] || paramName,
    paramRange: [paramStart, paramEnd],
    paramStep,
    data: curveData,
    analysis: {
      minDiversion: Math.min(...curveData.map(d => d.diversionRatio)),
      maxDiversion: Math.max(...curveData.map(d => d.diversionRatio)),
      avgDiversion: curveData.reduce((s, d) => s + d.diversionRatio, 0) / curveData.length,
      maxSedimentFlushed: Math.max(...curveData.map(d => d.sedimentFlushed))
    }
  });
});

router.post('/multi', (req, res) => {
  const {
    curves = [],
    baseParams = {}
  } = req.body;

  const project = new Dujiangyan();
  const results = [];

  for (const curveConfig of curves) {
    const {
      paramName,
      paramStart,
      paramEnd,
      paramStep
    } = curveConfig;

    const curveData = [];
    
    for (let value = paramStart; value <= paramEnd; value += paramStep) {
      const state = {
        waterLevel: 8,
        weirHeight: 7,
        inflow: 800,
        sedimentConcentration: 0.8,
        fishMouthWidth: 30,
        fishMouthPosition: 0.5,
        fishMouthAngle: 15,
        ...baseParams,
        [paramName]: value
      };

      const result = project.calculate(state);
      
      curveData.push({
        param: value,
        diversionRatio: result.diversionRatio,
        outerFlow: result.outerFlow,
        innerFlow: result.innerFlow,
        sedimentFlushed: result.sedimentFlushed,
        sedimentDeposited: result.sedimentDeposited
      });
    }

    results.push({
      paramName,
      data: curveData
    });
  }

  res.json({
    success: true,
    curves: results
  });
});

router.delete('/:id', (req, res) => {
  db.run('DELETE FROM diversion_curves WHERE id = ?', [req.params.id], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ success: this.changes > 0 });
  });
});

module.exports = router;
