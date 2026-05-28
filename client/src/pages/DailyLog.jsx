import { useEffect, useMemo, useState } from 'react';
import { api } from '../api/client';
import Button from '../components/ui/Button';
import { Card, CardBody, CardHeader } from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import { Input, Select, Textarea, Checkbox } from '../components/ui/Input';
import EmptyState from '../components/ui/EmptyState';
import Icon from '../components/ui/Icon';
import MetricCard from '../components/ui/MetricCard';
import PageHeader from '../components/ui/PageHeader';
import SegmentedControl from '../components/ui/SegmentedControl';
import { formatShortDate, toInputDate } from '../utils/format';

const emptyLog = {
  date: toInputDate(new Date()),
  studyHours: 2,
  topics: '',
  codingDone: true,
  projectWorkDone: false,
  githubCommitUrl: '',
  productivityScore: 7,
  energyLevel: 'medium',
  notes: '',
};

const filterOptions = [
  { id: 'all', label: 'All' },
  { id: 'high', label: 'High productivity' },
  { id: 'low', label: 'Low energy' },
];

const viewOptions = [
  { id: 'list', label: 'List' },
  { id: 'calendar', label: 'Calendar' },
];

export default function DailyLog() {
  const [logs, setLogs] = useState([]);
  const [streak, setStreak] = useState({ streak: 0 });
  const [filter, setFilter] = useState('all');
  const [view, setView] = useState('list');
  const [quickOpen, setQuickOpen] = useState(false);
  const [form, setForm] = useState(emptyLog);

  const load = async () => {
    const params =
      filter === 'high' ? { highProductivity: true }
      : filter === 'low' ? { lowEnergy: true }
      : {};
    const [logData, streakData] = await Promise.all([
      api.dailyLogs.list(params),
      api.dailyLogs.streak(),
    ]);
    setLogs(logData);
    setStreak(streakData);
  };

  useEffect(() => {
    load();
  }, [filter]);

  const calendarMap = useMemo(() => {
    const map = {};
    logs.forEach((l) => {
      const key = toInputDate(l.date);
      map[key] = l;
    });
    return map;
  }, [logs]);

  const monthDays = useMemo(() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const first = new Date(year, month, 1);
    const last = new Date(year, month + 1, 0);
    const days = [];
    for (let d = 1; d <= last.getDate(); d++) {
      days.push(new Date(year, month, d));
    }
    return { days, startPad: (first.getDay() + 6) % 7 };
  }, []);

  const averageProductivity = logs.length
    ? (logs.reduce((s, l) => s + l.productivityScore, 0) / logs.length).toFixed(1)
    : '-';

  const totalHours = logs.reduce((sum, log) => sum + Number(log.studyHours || 0), 0);

  const submitQuick = async (e) => {
    e.preventDefault();
    await api.dailyLogs.create({
      ...form,
      studyHours: Number(form.studyHours),
      productivityScore: Number(form.productivityScore),
      topics: form.topics.split(',').map((s) => s.trim()).filter(Boolean),
      githubCommitUrl: form.githubCommitUrl || null,
    });
    setQuickOpen(false);
    setForm(emptyLog);
    load();
  };

  const deleteLog = async (id) => {
    if (!window.confirm('Delete this log?')) return;
    await api.dailyLogs.delete(id);
    load();
  };

  return (
    <div className="page-shell page-stack">
      <PageHeader
        kicker="Daily log"
        title="Fast Study Logging"
        subtitle="Capture the day in seconds: hours, topics, energy, coding, and project work all in one compact flow."
        action={
          <Button onClick={() => setQuickOpen(true)}>
            <Icon name="plus" size={16} />
            Quick Log
          </Button>
        }
      />

      <div className="metric-grid">
        <MetricCard label="Study Streak" value={`${streak.streak} days`} helper="Current consistency run" icon="bolt" tone="blue" />
        <MetricCard label="Total Logs" value={logs.length} helper={`${totalHours}h captured in this view`} icon="edit" tone="zinc" />
        <MetricCard label="Avg Productivity" value={averageProductivity} helper="Average score out of 10" icon="trending" tone="emerald" />
      </div>

      <Card>
        <CardBody className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="section-title">Logbook</p>
            <p className="section-subtitle mt-1">Filter by quality signals or switch to a calendar scan.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <SegmentedControl options={filterOptions} value={filter} onChange={setFilter} />
            <SegmentedControl options={viewOptions} value={view} onChange={setView} />
          </div>
        </CardBody>
      </Card>

      {logs.length === 0 ? (
        <EmptyState
          title="No logs match this filter"
          description="Create a quick log to start building an accurate study history."
          action={<Button onClick={() => setQuickOpen(true)}>Add First Log</Button>}
          className="panel"
        />
      ) : view === 'calendar' ? (
        <Card>
          <CardHeader title={new Date().toLocaleString('default', { month: 'long', year: 'numeric' })} subtitle="Study sessions by day" />
          <CardBody>
            <div className="grid grid-cols-7 gap-2 text-center text-xs font-bold uppercase tracking-wide text-[var(--color-muted)]">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
                <div key={d}>{d}</div>
              ))}
            </div>
            <div className="mt-3 grid grid-cols-7 gap-2">
              {Array.from({ length: monthDays.startPad }).map((_, i) => (
                <div key={`pad-${i}`} />
              ))}
              {monthDays.days.map((day) => {
                const key = toInputDate(day);
                const log = calendarMap[key];
                return (
                  <div
                    key={key}
                    className={`min-h-24 rounded-lg border p-2 text-xs transition ${
                      log
                        ? 'border-blue-200 bg-blue-50 text-blue-950 dark:border-blue-500/25 dark:bg-blue-500/12 dark:text-blue-100'
                        : 'border-[var(--color-border)] bg-[var(--color-surface-elevated)] hover:bg-[var(--color-surface-subtle)]'
                    }`}
                  >
                    <p className="font-bold">{day.getDate()}</p>
                    {log && (
                      <div className="mt-3 space-y-1">
                        <p className="text-sm font-black">{log.studyHours}h</p>
                        <p className="truncate text-[var(--color-muted)]">{(log.topics || [])[0] || 'Logged'}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </CardBody>
        </Card>
      ) : (
        <div className="grid gap-3">
          {logs.map((log) => (
            <Card key={log.id} interactive>
              <CardBody className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-lg font-bold">{formatShortDate(log.date)}</p>
                    <Badge className="bg-[var(--color-surface-subtle)] text-[var(--color-text-soft)]">
                      Energy: {log.energyLevel}
                    </Badge>
                    {log.codingDone && <Badge className="bg-blue-50 text-blue-700 dark:bg-blue-500/12 dark:text-blue-300">Coding</Badge>}
                    {log.projectWorkDone && <Badge className="bg-teal-50 text-teal-700 dark:bg-teal-500/12 dark:text-teal-300">Project</Badge>}
                  </div>
                  <p className="mt-2 text-sm text-[var(--color-muted)]">
                    {(log.topics || []).join(' / ') || 'No topics'}
                  </p>
                  {log.notes && <p className="mt-3 max-w-3xl text-sm leading-6">{log.notes}</p>}
                  {log.githubCommitUrl && (
                    <a
                      href={log.githubCommitUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--color-accent)] hover:underline"
                    >
                      GitHub commit <Icon name="external" size={14} />
                    </a>
                  )}
                </div>
                <div className="flex items-center justify-between gap-5 border-t border-[var(--color-border)] pt-4 lg:min-w-44 lg:flex-col lg:items-end lg:border-t-0 lg:pt-0">
                  <div className="text-left lg:text-right">
                    <p className="text-3xl font-black leading-none">{log.studyHours}h</p>
                    <p className="mt-1 text-sm text-[var(--color-muted)]">Score {log.productivityScore}/10</p>
                  </div>
                  <Button size="sm" variant="ghost" onClick={() => deleteLog(log.id)}>
                    <Icon name="trash" size={15} />
                    Delete
                  </Button>
                </div>
              </CardBody>
            </Card>
          ))}
        </div>
      )}

      <Modal open={quickOpen} onClose={() => setQuickOpen(false)} title="Quick Daily Log" wide>
        <form onSubmit={submitQuick} className="grid gap-4 sm:grid-cols-2">
          <Input label="Date" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required />
          <Input label="Study Hours" type="number" step="0.5" value={form.studyHours} onChange={(e) => setForm({ ...form, studyHours: e.target.value })} required />
          <Input className="sm:col-span-2" label="Topics (comma-separated)" value={form.topics} onChange={(e) => setForm({ ...form, topics: e.target.value })} placeholder="Python, SQL, Git" />
          <Input label="Productivity (1-10)" type="number" min="1" max="10" value={form.productivityScore} onChange={(e) => setForm({ ...form, productivityScore: e.target.value })} />
          <Select label="Energy Level" value={form.energyLevel} onChange={(e) => setForm({ ...form, energyLevel: e.target.value })}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </Select>
          <Input className="sm:col-span-2" label="GitHub Commit URL" value={form.githubCommitUrl} onChange={(e) => setForm({ ...form, githubCommitUrl: e.target.value })} />
          <div className="flex flex-wrap gap-4 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-3 sm:col-span-2">
            <Checkbox label="Coding done" checked={form.codingDone} onChange={(e) => setForm({ ...form, codingDone: e.target.checked })} />
            <Checkbox label="Project work done" checked={form.projectWorkDone} onChange={(e) => setForm({ ...form, projectWorkDone: e.target.checked })} />
          </div>
          <Textarea className="sm:col-span-2" label="Notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          <div className="flex justify-end gap-2 sm:col-span-2">
            <Button type="button" variant="secondary" onClick={() => setQuickOpen(false)}>Cancel</Button>
            <Button type="submit">Save Log</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
