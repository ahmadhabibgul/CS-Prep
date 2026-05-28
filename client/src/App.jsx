import { Routes, Route } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Dashboard from './pages/Dashboard';
import WeeklyPlanner from './pages/WeeklyPlanner';
import DailyLog from './pages/DailyLog';
import Projects from './pages/Projects';
import ProjectDetail from './pages/ProjectDetail';
import Skills from './pages/Skills';
import GitHubTracker from './pages/GitHubTracker';
import Roadmap from './pages/Roadmap';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="weekly" element={<WeeklyPlanner />} />
        <Route path="daily" element={<DailyLog />} />
        <Route path="projects" element={<Projects />} />
        <Route path="projects/:id" element={<ProjectDetail />} />
        <Route path="skills" element={<Skills />} />
        <Route path="github" element={<GitHubTracker />} />
        <Route path="roadmap" element={<Roadmap />} />
      </Route>
    </Routes>
  );
}
