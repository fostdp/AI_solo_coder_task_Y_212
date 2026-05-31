const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'dujiangyan.db');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS hydrological_params (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      min_flow REAL NOT NULL,
      max_flow REAL NOT NULL,
      normal_flow REAL NOT NULL,
      sediment_concentration REAL NOT NULL,
      fish_mouth_width REAL DEFAULT 30,
      fish_mouth_position REAL DEFAULT 0.5,
      fish_mouth_angle REAL DEFAULT 15,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS optimization_results (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      target_type TEXT NOT NULL,
      iterations INTEGER NOT NULL,
      best_fitness REAL NOT NULL,
      best_fish_mouth_width REAL NOT NULL,
      best_fish_mouth_position REAL NOT NULL,
      best_fish_mouth_angle REAL NOT NULL,
      best_water_level REAL NOT NULL,
      best_weir_height REAL NOT NULL,
      result_flow REAL,
      result_ratio REAL,
      result_sediment_flushed REAL,
      result_sediment_deposited REAL,
      history TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS diversion_curves (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      snapshot_id INTEGER,
      param_name TEXT NOT NULL,
      param_start REAL NOT NULL,
      param_end REAL NOT NULL,
      param_step REAL NOT NULL,
      curve_data TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (snapshot_id) REFERENCES snapshots(id)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS snapshots (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      water_level REAL NOT NULL,
      weir_height REAL NOT NULL,
      inflow REAL NOT NULL,
      outer_flow REAL NOT NULL,
      inner_flow REAL NOT NULL,
      sediment_deposited REAL NOT NULL,
      sediment_flushed REAL NOT NULL,
      diversion_ratio REAL NOT NULL,
      velocity REAL NOT NULL,
      inner_velocity REAL NOT NULL,
      sediment_load REAL NOT NULL,
      sediment_capacity REAL NOT NULL,
      fish_mouth_width REAL NOT NULL,
      fish_mouth_position REAL NOT NULL,
      fish_mouth_angle REAL NOT NULL,
      weir_submergence REAL NOT NULL,
      baopingkou_max_flow REAL NOT NULL,
      geometry_adjustment REAL NOT NULL DEFAULT 0,
      base_geometry_ratio REAL NOT NULL DEFAULT 0.6,
      width_effect REAL NOT NULL DEFAULT 0,
      position_effect REAL NOT NULL DEFAULT 0,
      angle_effect REAL NOT NULL DEFAULT 0,
      net_sediment REAL NOT NULL DEFAULT 0,
      flush_threshold REAL NOT NULL DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) {
      const geometryColumns = [
        'geometry_adjustment', 'base_geometry_ratio',
        'width_effect', 'position_effect', 'angle_effect',
        'net_sediment', 'flush_threshold'
      ];
      geometryColumns.forEach(col => {
        db.run(`ALTER TABLE snapshots ADD COLUMN ${col} REAL DEFAULT 0`, (alterErr) => {
        });
      });
    }
  });

  db.get("SELECT * FROM hydrological_params WHERE name = ?", ['岷江'], (err, row) => {
    if (!row) {
      db.run(`
        INSERT INTO hydrological_params 
        (name, min_flow, max_flow, normal_flow, sediment_concentration,
        fish_mouth_width, fish_mouth_position, fish_mouth_angle)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `, ['岷江', 100, 5000, 800, 0.8, 30, 0.5, 15]);
    }
  });
});

module.exports = db;
