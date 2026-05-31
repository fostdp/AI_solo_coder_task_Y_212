const express = require('express');
const cors = require('cors');
const path = require('path');

const paramsRouter = require('./routes/params');
const snapshotsRouter = require('./routes/snapshots');
const optimizationRouter = require('./routes/optimization');
const curvesRouter = require('./routes/curves');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

app.use('/api/params', paramsRouter);
app.use('/api/snapshots', snapshotsRouter);
app.use('/api/optimization', optimizationRouter);
app.use('/api/curves', curvesRouter);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: '都江堰水利工程模拟系统运行正常' });
});

app.listen(PORT, () => {
  console.log(`
╔══════════════════════════════════════════════════════════╗
║  古代都江堰水利工程模拟系统                              ║
║  服务器运行在: http://localhost:${PORT}                      ║
╚══════════════════════════════════════════════════════════╝
  `);
});
