import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { api } from '../api/client';
import Button from '../components/ui/Button';
import { Card, CardBody, CardHeader } from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import { Checkbox, Input, Select, Textarea } from '../components/ui/Input';
import EmptyState from '../components/ui/EmptyState';
import Icon from '../components/ui/Icon';
import MetricCard from '../components/ui/MetricCard';
import PageHeader from '../components/ui/PageHeader';
import { statusColor } from '../utils/format';

const COLUMNS = [
  { id: 'planning', label: 'Planning', tone: 'bg-slate-100 text-slate-700 dark:bg-white/8 dark:text-slate-200' },
  { id: 'in_progress', label: 'In Progress', tone: 'bg-amber-50 text-amber-700 dark:bg-amber-500/12 dark:text-amber-300' },
  { id: 'completed', label: 'Completed', tone: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/12 dark:text-emerald-300' },
];

const COLORS = ['#94a3b8', '#f59e0b', '#10b981'];

const emptyProject = {
  name: '',
  category: 'python',
  status: 'planning',
  difficulty: 'medium',
  techStack: '',
  githubLink: '',
  liveDemo: '',
  features: '',
  learnings: '',
  improvements: '',
  featured: false,
};

function ProjectCard({ project, moveProject }) {
  return (
    <Card interactive>
      <CardBody className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link to={`/projects/${project.id}`} className="block truncate text-base font-bold hover:text-[var(--color-accent)]">
              {project.name}
            </Link>
            <p className="mt-1 text-sm text-[var(--color-muted)]">{project.category}</p>
          </div>
          {project.featured && (
            <Badge className="bg-blue-50 text-blue-700 dark:bg-blue-500/12 dark:text-blue-300">
              Featured
            </Badge>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge className={statusColor(project.difficulty)}>{project.difficulty}</Badge>
          {(project.techStack || []).slice(0, 3).map((tech) => (
            <Badge key={tech} className="bg-[var(--color-surface-subtle)] text-[var(--color-text-soft)]">
              {tech}
            </Badge>
          ))}
        </div>
        <div className="flex flex-wrap gap-2 border-t border-[var(--color-border)] pt-4">
          {COLUMNS.filter((c) => c.id !== project.status).map((c) => (
            <Button key={c.id} size="sm" variant="ghost" onClick={() => moveProject(project, c.id)}>
              <Icon name="arrowRight" size={14} />
              {c.label}
            </Button>
          ))}
        </div>
      </CardBody>
    </Card>
  );
}

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyProject);

  const load = async () => {
    const [list, stats] = await Promise.all([api.projects.list(), api.projects.analytics()]);
    setProjects(list);
    setAnalytics(stats);
  };

  useEffect(() => {
    load();
  }, []);

  const featured = projects.find((p) => p.featured);
  const byStatus = useMemo(() => {
    const map = { planning: [], in_progress: [], completed: [] };
    projects.forEach((p) => map[p.status]?.push(p));
    return map;
  }, [projects]);

  const pieData = analytics
    ? [
        { name: 'Planning', value: analytics.byStatus.planning || 0 },
        { name: 'In Progress', value: analytics.byStatus.in_progress || 0 },
        { name: 'Completed', value: analytics.byStatus.completed || 0 },
      ].filter((d) => d.value > 0)
    : [];

  const saveProject = async (e) => {
    e.preventDefault();
    await api.projects.create({
      ...form,
      techStack: form.techStack.split(',').map((s) => s.trim()).filter(Boolean),
    });
    setModalOpen(false);
    setForm(emptyProject);
    load();
  };

  const moveProject = async (project, status) => {
    await api.projects.update(project.id, { status });
    load();
  };

  return (
    <div className="page-shell page-stack">
      <PageHeader
        kicker="Projects"
        title="Portfolio Pipeline"
        subtitle="Track project status, stack choices, difficulty, featured work, and the path from idea to shipped proof."
        action={
          <Button onClick={() => setModalOpen(true)}>
            <Icon name="plus" size={16} />
            New Project
          </Button>
        }
      />

      {analytics && (
        <div className="grid gap-4 lg:grid-cols-[repeat(3,minmax(0,1fr))_220px]">
          <MetricCard label="Total Projects" value={analytics.total} helper="Across all statuses" icon="folder" tone="zinc" />
          <MetricCard label="Completed" value={analytics.completed} helper="Ready for portfolio review" icon="check" tone="emerald" />
          <MetricCard label="Completion Rate" value={`${analytics.completionRate}%`} helper="Overall delivery rate" icon="trending" tone="blue" />
          <Card>
            <CardBody className="h-36 p-4">
              {pieData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      dataKey="value"
                      cx="50%"
                      cy="50%"
                      innerRadius={24}
                      outerRadius={42}
                      startAngle={90}
                      endAngle={-270}
                      paddingAngle={3}
                    >
                      {pieData.map((_, i) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: 8 }} wrapperClassName="chart-tooltip" />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="grid h-full place-items-center text-sm text-[var(--color-muted)]">No status data</div>
              )}
            </CardBody>
          </Card>
        </div>
      )}

      {featured && (
        <Card className="overflow-hidden border-blue-200 dark:border-blue-500/25">
          <div className="grid gap-0 lg:grid-cols-[1fr_280px]">
            <CardBody className="space-y-5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge className="bg-blue-50 text-blue-700 dark:bg-blue-500/12 dark:text-blue-300">Featured Project</Badge>
                <Badge className={statusColor(featured.status)}>{featured.status.replace('_', ' ')}</Badge>
              </div>
              <div>
                <h2 className="text-2xl font-black tracking-normal">{featured.name}</h2>
                <p className="mt-2 max-w-3xl text-sm leading-6 text-[var(--color-muted)]">
                  {featured.features || 'No feature summary added yet.'}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {(featured.techStack || []).map((t) => (
                  <Badge key={t} className="bg-[var(--color-surface-subtle)] text-[var(--color-text-soft)]">{t}</Badge>
                ))}
              </div>
            </CardBody>
            <div className="flex flex-col justify-between border-t border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-5 lg:border-l lg:border-t-0">
              <div>
                <p className="metric-label">Category</p>
                <p className="mt-1 text-lg font-bold capitalize">{featured.category}</p>
                <p className="mt-5 metric-label">Difficulty</p>
                <p className="mt-1 text-lg font-bold capitalize">{featured.difficulty}</p>
              </div>
              <Link to={`/projects/${featured.id}`} className="mt-5">
                <Button variant="secondary" className="w-full">
                  View Details
                  <Icon name="arrowRight" size={15} />
                </Button>
              </Link>
            </div>
          </div>
        </Card>
      )}

      {projects.length === 0 ? (
        <EmptyState title="No projects yet" action={<Button onClick={() => setModalOpen(true)}>Create Project</Button>} className="panel" />
      ) : (
        <div className="grid gap-4 lg:grid-cols-3">
          {COLUMNS.map((col) => (
            <div key={col.id} className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-3">
              <div className="mb-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className={`h-2.5 w-2.5 rounded-full ${col.id === 'planning' ? 'bg-slate-400' : col.id === 'in_progress' ? 'bg-amber-500' : 'bg-emerald-500'}`} />
                  <h3 className="font-bold">{col.label}</h3>
                </div>
                <Badge className={col.tone}>{byStatus[col.id]?.length || 0}</Badge>
              </div>
              <div className="space-y-3">
                {(byStatus[col.id] || []).map((project) => (
                  <ProjectCard key={project.id} project={project} moveProject={moveProject} />
                ))}
                {(byStatus[col.id] || []).length === 0 && (
                  <p className="rounded-lg border border-dashed border-[var(--color-border)] p-4 text-center text-sm text-[var(--color-muted)]">
                    No projects here.
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="New Project" wide>
        <form onSubmit={saveProject} className="grid gap-4 sm:grid-cols-2">
          <Input label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <Select label="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
            <option value="python">Python</option>
            <option value="web">Web</option>
            <option value="sql">SQL</option>
            <option value="fullstack">Full Stack</option>
            <option value="security">Security</option>
          </Select>
          <Select label="Status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
            <option value="planning">Planning</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
          </Select>
          <Select label="Difficulty" value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value })}>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </Select>
          <Input className="sm:col-span-2" label="Tech Stack (comma-separated)" value={form.techStack} onChange={(e) => setForm({ ...form, techStack: e.target.value })} />
          <Input label="GitHub Link" value={form.githubLink} onChange={(e) => setForm({ ...form, githubLink: e.target.value })} />
          <Input label="Live Demo" value={form.liveDemo} onChange={(e) => setForm({ ...form, liveDemo: e.target.value })} />
          <Textarea className="sm:col-span-2" label="Features" value={form.features} onChange={(e) => setForm({ ...form, features: e.target.value })} />
          <Checkbox className="sm:col-span-2" label="Set as featured project" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} />
          <div className="flex justify-end gap-2 sm:col-span-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit">Create</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
