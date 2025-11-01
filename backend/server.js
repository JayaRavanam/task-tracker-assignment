const express = require('express');
const cors = require('cors');
const path = require('path');

const tasksRouter = require('./src/routes/tasks.router');
const { initDb } = require('./src/db/db');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());


initDb(path.join(__dirname, 'task_tracker.db'));


app.use('/tasks', tasksRouter);


const { getInsights } = require('./src/services/insight.service');
app.get('/insights', async (req, res) => {
  try {
    const insights = getInsights();
    res.status(200).json(insights);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to compute insights' });
  }
});

app.get('/', (req, res) => {
  res.json({ message: 'Task Tracker API', version: '1.0' });
});

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
