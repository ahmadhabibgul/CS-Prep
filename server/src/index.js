import express from 'express';
import cors from 'cors';
import dashboardRoutes from './routes/dashboard.js';
import weeklyRoutes from './routes/weekly.js';
import dailyRoutes from './routes/daily.js';
import projectRoutes from './routes/projects.js';
import skillRoutes from './routes/skills.js';
import githubRoutes from './routes/github.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', app: 'CS University Prep Dashboard' });
});

app.use('/api/dashboard', dashboardRoutes);
app.use('/api/weekly-plans', weeklyRoutes);
app.use('/api/daily-logs', dailyRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/skills', skillRoutes);
app.use('/api/github', githubRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  if (err.code === 'P2002') {
    return res.status(409).json({ error: 'A record for this date already exists' });
  }
  res.status(500).json({ error: err.message || 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
