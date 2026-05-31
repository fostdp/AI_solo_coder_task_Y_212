const express = require('express');
const router = express.Router();
const db = require('../database');

router.get('/', (req, res) => {
  db.all('SELECT * FROM hydrological_params', (err, params) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(params);
  });
});

router.post('/', (req, res) => {
  const { name, min_flow, max_flow, normal_flow, sediment_concentration } = req.body;
  
  db.get("SELECT id FROM hydrological_params WHERE name = ?", [name], (err, row) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    
    if (row) {
      db.run(`
        UPDATE hydrological_params 
        SET min_flow = ?, max_flow = ?, normal_flow = ?, sediment_concentration = ?
        WHERE name = ?
      `, [min_flow, max_flow, normal_flow, sediment_concentration, name], function(err) {
        if (err) {
          res.status(500).json({ error: err.message });
          return;
        }
        res.json({ id: row.id, success: true });
      });
    } else {
      db.run(`
        INSERT INTO hydrological_params 
        (name, min_flow, max_flow, normal_flow, sediment_concentration)
        VALUES (?, ?, ?, ?, ?)
      `, [name, min_flow, max_flow, normal_flow, sediment_concentration], function(err) {
        if (err) {
          res.status(500).json({ error: err.message });
          return;
        }
        res.json({ id: this.lastID, success: true });
      });
    }
  });
});

module.exports = router;
