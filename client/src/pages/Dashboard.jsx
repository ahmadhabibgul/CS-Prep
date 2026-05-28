import { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { Card, CardBody, CardHeader } from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Icon from '../components/ui/Icon';
import MetricCard from '../components/ui/MetricCard';
import PageHeader from '../components/ui/PageHeader';
import ProgressBar from '../components/ui/ProgressBar';
import { formatDate, statusColor, CATEGORY_LABELS } from '../utils/format';

function LoadingState() {
  return (
    <div className="page-shell page-stack">
      <div className="h-28 animate-pulse rounded-lg bg-[var(--color-surface-subtle)]" />
      <div className="metric-grid">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-36 animate-pulse rounded-lg bg-[var(--color-surface-subtle)]" />
        ))}
      </div>
    </div>
  );
}

function QuickAction({ to, icon, title, description, variant = 'secondary' }) {
  return (
    <Link
      to={to}
      className="focus-ring group flex items-center gap-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-elevated)] px-3 py-3 transition hover:border-[var(--color-border-strong)] hover:bg-[var(--color-surface-subtle)]"
    >
      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--color-surface-subtle)] text-[var(--color-text)] transition group-hover:bg-[var(--color-text)] group-hover:text-[var(--color-surface-elevated)]">
        <Icon name={icon} size={17} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-bold">{title}</span>
        <span className="block truncate text-xs text-[var(--color-muted)]">{description}</span>
      </span>
      <Icon
        name="chevronRight"
        size={16}
        className={variant === 'primary' ? 'text-[var(--color-accent)]' : 'text-[var(--color-muted)]'}
      />
    </Link>
  );
}

function ActivityRow({ log }) {
  return (
    <div className="group flex items-center justify-between gap-4 rounded-lg border border-transparent px-3 py-3 transition hover:border-[var(--color-border)] hover:bg-[var(--color-surface-subtle)]">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-semibold">{formatDate(log.date)}</p>
          <Badge className="bg-blue-50 text-blue-700 dark:bg-blue-500/12 dark:text-blue-300">
            Score {log.productivityScore}/10
          </Badge>
        </div>
        <p className="mt-1 truncate text-sm text-[var(--color-muted)]">
          {(log.topics || []).join(', ') || 'No topics logged'}
        </p>
      </div>
      <div className="shrink-0 text-right">
        <p className="text-lg font-bold">{log.studyHours}h</p>
        <p className="text-xs text-[var(--color-muted)]">studied</p>
      </div>
    </div>
  );
}

function SkillRow({ skill }) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3 text-sm">
        <span className="truncate font-semibold">{CATEGORY_LABELS[skill.category] || skill.name}</span>
        <span className="text-[var(--color-muted)]">{skill.confidence}/10</span>
      </div>
      <ProgressBar value={skill.confidence} max={10} className="h-2" />
    </div>
  );
}

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  const load = () => {
    api.dashboard()
      .then(setData)
      .catch((e) => setError(e.message));
  };

  useEffect(load, []);

  if (error) {
    return (
      <div className="page-shell">
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
          {error}. Make sure the API server is running on port 3001.
        </div>
      </div>
    );
  }

  if (!data) return <LoadingState />;

  const skillChartData = data.skillOverview.map((s) => ({
    name: CATEGORY_LABELS[s.category] || s.name,
    confidence: s.confidence,
    hours: s.practiceHours,
  }));

  const projectChartData = [
    { name: 'Planning', count: data.projectSummary.planning },
    { name: 'In Progress', count: data.projectSummary.in_progress },
    { name: 'Completed', count: data.projectSummary.completed },
  ];

  const weeklyTargetMet = data.weeklyHours >= data.weeklyGoal.min;
  const remainingHours = Math.max(0, data.weeklyGoal.min - data.weeklyHours);
  const progressPercent = Math.min(100, data.weeklyProgressPercent || 0);

  return (
    <div className="page-shell page-stack">
      <PageHeader
        kicker="Dashboard"
        title="Study Command Center"
        subtitle="A fast, high-signal view of your weekly velocity, portfolio progress, skill confidence, and recent study rhythm."
        action={
          <Link to="/daily">
            <Button>
              <Icon name="plus" size={16} />
              Quick Log Today
            </Button>
          </Link>
        }
      />

      <div className="metric-grid">
        <MetricCard
          label="Weekly Hours"
          value={`${data.weeklyHours}h`}
          helper={`Goal range ${data.weeklyGoal.min}-${data.weeklyGoal.max}h`}
          icon="barChart"
          tone={weeklyTargetMet ? 'emerald' : 'amber'}
        />
        <MetricCard
          label="Study Streak"
          value={`${data.streak.streak} days`}
          helper="Consecutive study days"
          icon="bolt"
          tone="blue"
        />
        <MetricCard
          label="Project Completion"
          value={`${data.projectAnalytics.completionRate}%`}
          helper={`${data.projectAnalytics.completed}/${data.projectAnalytics.total} projects completed`}
          icon="folder"
          tone="emerald"
        />
        <MetricCard
          label="GitHub Activity"
          value={data.githubSummary.activeThisWeek}
          helper={`${data.githubSummary.linkedProjects} linked repos`}
          icon="codeBranch"
          tone="zinc"
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.45fr_0.85fr]">
        <Card>
          <CardHeader
            title="Weekly Progress"
            subtitle={
              weeklyTargetMet
                ? 'Minimum target reached. Keep the pressure steady.'
                : `${remainingHours.toFixed(1)}h left to hit the minimum weekly target.`
            }
            action={
              <Badge className={weeklyTargetMet ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/12 dark:text-emerald-300' : 'bg-amber-50 text-amber-700 dark:bg-amber-500/12 dark:text-amber-300'}>
                {progressPercent}% of max goal
              </Badge>
            }
          />
          <CardBody className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-[1fr_260px]">
              <div className="space-y-5">
                <div>
                  <div className="mb-3 flex items-end justify-between gap-4">
                    <div>
                      <p className="text-4xl font-black leading-none tracking-normal">{data.weeklyHours}h</p>
                      <p className="mt-1 text-sm text-[var(--color-muted)]">
                        Completed against a {data.weeklyGoal.max}h stretch goal
                      </p>
                    </div>
                    <p className="text-right text-sm font-semibold text-[var(--color-muted)]">
                      Min {data.weeklyGoal.min}h<br />
                      Max {data.weeklyGoal.max}h
                    </p>
                  </div>
                  <ProgressBar value={data.weeklyHours} max={data.weeklyGoal.max} className="h-3" />
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  {projectChartData.map((item) => (
                    <div key={item.name} className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-3">
                      <p className="text-xs font-bold uppercase tracking-wide text-[var(--color-muted)]">{item.name}</p>
                      <p className="mt-1 text-2xl font-bold">{item.count}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold">Active Week</p>
                    <p className="text-xs text-[var(--color-muted)]">Current planning block</p>
                  </div>
                  <Icon name="calendar" size={18} className="text-[var(--color-muted)]" />
                </div>
                {data.activeWeek ? (
                  <div className="mt-5 space-y-4">
                    <div>
                      <p className="text-2xl font-bold">Week {data.activeWeek.weekNumber}</p>
                      <p className="text-sm text-[var(--color-muted)]">{data.activeWeek.phase} phase</p>
                    </div>
                    <Badge className={statusColor(data.activeWeek.status)}>
                      {data.activeWeek.status.replace('_', ' ')}
                    </Badge>
                    <div>
                      <div className="mb-2 flex justify-between text-xs font-semibold text-[var(--color-muted)]">
                        <span>Completed</span>
                        <span>
                          {data.activeWeek.completedHours}/{data.activeWeek.plannedHours}h
                        </span>
                      </div>
                      <ProgressBar value={data.activeWeek.completedHours} max={data.activeWeek.plannedHours || 1} />
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {(data.activeWeek.focusTopics || []).slice(0, 4).map((topic) => (
                        <Badge key={topic} className="bg-white text-slate-700 dark:bg-white/8 dark:text-slate-200">
                          {topic}
                        </Badge>
                      ))}
                    </div>
                    <Link to="/weekly">
                      <Button variant="secondary" size="sm" className="w-full">
                        Open Planner
                        <Icon name="arrowRight" size={15} />
                      </Button>
                    </Link>
                  </div>
                ) : (
                  <p className="mt-5 text-sm text-[var(--color-muted)]">No plan is active for this week.</p>
                )}
              </div>
            </div>
          </CardBody>
        </Card>

        <div className="grid gap-6">
          <Card>
            <CardHeader title="Quick Actions" subtitle="Jump straight into the next useful move." />
            <CardBody className="grid gap-3">
              <QuickAction to="/daily" icon="edit" title="Log today" description="Record hours, topics, energy" variant="primary" />
              <QuickAction to="/weekly" icon="calendar" title="Plan the week" description="Adjust hours and focus topics" />
              <QuickAction to="/skills" icon="target" title="Review weak skills" description="Prioritize low confidence areas" />
              <QuickAction to="/projects" icon="folder" title="Move a project" description="Update status and portfolio flow" />
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Study Streak" subtitle="Consistency indicator" />
            <CardBody>
              <div className="flex items-center gap-5">
                <div
                  className="grid h-28 w-28 place-items-center rounded-full"
                  style={{
                    background: `conic-gradient(var(--color-accent) ${Math.min(100, data.streak.streak * 12)}%, color-mix(in srgb, var(--color-border) 65%, transparent) 0)`,
                  }}
                >
                  <div className="grid h-20 w-20 place-items-center rounded-full bg-[var(--color-surface-elevated)] text-center">
                    <span className="text-3xl font-black leading-none">{data.streak.streak}</span>
                    <span className="-mt-3 text-[10px] font-bold uppercase tracking-wide text-[var(--color-muted)]">days</span>
                  </div>
                </div>
                <div className="min-w-0">
                  <p className="font-bold">{data.streak.streak > 0 ? 'Momentum is active' : 'Ready to begin'}</p>
                  <p className="mt-1 text-sm leading-6 text-[var(--color-muted)]">
                    Daily logs keep the dashboard accurate and make weak spots easier to catch.
                  </p>
                </div>
              </div>
            </CardBody>
          </Card>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_1fr]">
        <Card>
          <CardHeader title="Skill Progress Overview" subtitle="Confidence by category" />
          <CardBody>
            <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
              <div className="h-72">
                {skillChartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={skillChartData}>
                      <CartesianGrid stroke="var(--color-border)" vertical={false} />
                      <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--color-muted)' }} tickLine={false} axisLine={false} />
                      <YAxis domain={[0, 10]} tick={{ fontSize: 11, fill: 'var(--color-muted)' }} tickLine={false} axisLine={false} />
                      <Tooltip contentStyle={{ borderRadius: 8 }} wrapperClassName="chart-tooltip" />
                      <Bar dataKey="confidence" fill="#2563eb" radius={[5, 5, 0, 0]} name="Confidence" />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="text-sm text-[var(--color-muted)]">Add skills to populate confidence analytics.</p>
                )}
              </div>
              <div className="space-y-4">
                {data.skillOverview.slice(0, 5).map((skill) => (
                  <SkillRow key={skill.id || skill.name} skill={skill} />
                ))}
              </div>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title="Recent Activity"
            subtitle="Latest study logs"
            action={
              <Link to="/daily" className="text-sm font-semibold text-[var(--color-accent)] hover:underline">
                View all
              </Link>
            }
          />
          <CardBody className="space-y-2">
            {data.recentActivity.length === 0 ? (
              <p className="text-sm text-[var(--color-muted)]">No daily logs yet.</p>
            ) : (
              data.recentActivity.map((log) => <ActivityRow key={log.id} log={log} />)
            )}
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader title="Project Status" subtitle="Portfolio pipeline health" />
        <CardBody className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={projectChartData}>
              <CartesianGrid stroke="var(--color-border)" vertical={false} />
              <XAxis dataKey="name" tick={{ fill: 'var(--color-muted)' }} tickLine={false} axisLine={false} />
              <YAxis allowDecimals={false} tick={{ fill: 'var(--color-muted)' }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ borderRadius: 8 }} wrapperClassName="chart-tooltip" />
              <Bar dataKey="count" fill="#14b8a6" radius={[5, 5, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardBody>
      </Card>
    </div>
  );
}
