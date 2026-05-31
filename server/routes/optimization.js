const express = require('express');
const router = express.Router();
const db = require('../database');
const { Dujiangyan } = require('../models/Dujiangyan');

router.get('/', (req, res) => {
  db.all('SELECT * FROM optimization_results ORDER BY created_at DESC LIMIT 20', (err, results) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(results.map(r => ({
      ...r,
      history: r.history ? JSON.parse(r.history) : null
    })));
  });
});

router.post('/run', (req, res) => {
  const {
    name = '未命名优化',
    targetType = 'diversion',
    iterations = 50,
    baseParams = {}
  } = req.body;

  const project = new Dujiangyan();
  const history = [];
  let bestSolution = null;
  let bestFitness = -Infinity;

  const {
    waterLevel = 8,
    weirHeight = 7,
    inflow = 800,
    sedimentConcentration = 0.8
  } = baseParams;

  for (let i = 0; i < iterations; i++) {
    const fishMouthWidth = 15 + Math.random() * 35;
    const fishMouthPosition = 0.2 + Math.random() * 0.6;
    const fishMouthAngle = 5 + Math.random() * 25;

    const result = project.calculate({
      waterLevel,
      weirHeight,
      inflow,
      sedimentConcentration,
      fishMouthWidth,
      fishMouthPosition,
      fishMouthAngle
    });

    let fitness = 0;
    switch (targetType) {
      case 'diversion':
        fitness = result.diversionRatio;
        break;
      case 'irrigation':
        fitness = 1 - result.diversionRatio;
        break;
      case 'flushing':
        fitness = result.sedimentFlushed / Math.max(1, result.sedimentDeposited);
        break;
      case 'balanced':
        const diversionScore = Math.abs(result.diversionRatio - 0.5);
        const flushingScore = result.sedimentFlushed / Math.max(1, result.sedimentLoad);
        fitness = 1 - diversionScore + flushingScore * 0.5;
        break;
      default:
        fitness = result.diversionRatio;
    }

    const iteration = {
      iteration: i + 1,
      fitness,
      params: {
        fishMouthWidth,
        fishMouthPosition,
        fishMouthAngle
      },
      results: {
        diversionRatio: result.diversionRatio,
        sedimentFlushed: result.sedimentFlushed,
        sedimentDeposited: result.sedimentDeposited
      }
    };
    history.push(iteration);

    if (fitness > bestFitness) {
      bestFitness = fitness;
      bestSolution = {
        fishMouthWidth,
        fishMouthPosition,
        fishMouthAngle,
        result
      };
    }
  }

  db.run(`
    INSERT INTO optimization_results
    (name, target_type, iterations, best_fitness,
     best_fish_mouth_width, best_fish_mouth_position, best_fish_mouth_angle,
     best_water_level, best_weir_height,
     result_flow, result_ratio,
     result_sediment_flushed, result_sediment_deposited,
     history)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, [
    name,
    targetType,
    iterations,
    bestFitness,
    bestSolution.fishMouthWidth,
    bestSolution.fishMouthPosition,
    bestSolution.fishMouthAngle,
    waterLevel,
    weirHeight,
    inflow,
    bestSolution.result.diversionRatio,
    bestSolution.result.sedimentFlushed,
    bestSolution.result.sedimentDeposited,
    JSON.stringify(history)
  ], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({
      id: this.lastID,
      success: true,
      bestSolution: {
        fitness: bestFitness,
        params: {
          fishMouthWidth: bestSolution.fishMouthWidth,
          fishMouthPosition: bestSolution.fishMouthPosition,
          fishMouthAngle: bestSolution.fishMouthAngle
        },
        results: bestSolution.result
      },
      history
    });
  });
});

router.delete('/:id', (req, res) => {
  db.run('DELETE FROM optimization_results WHERE id = ?', [req.params.id], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ success: this.changes > 0 });
  });
});

module.exports = router;
