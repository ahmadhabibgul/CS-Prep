import { useEffect, useState } from 'react';
import { api } from '../api/client';
import Button from '../components/ui/Button';
import { Card, CardBody, CardHeader } from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import { Input, Select } from '../components/ui/Input';
import EmptyState from '../components/ui/EmptyState';
import Icon from '../components/ui/Icon';
import MetricCard from '../components/ui/MetricCard';
import PageHeader from '../components/ui/PageHeader';
import { formatDate } from '../utils/format';

const emptyRepo = {
  repoName: '',
  url: '',
  lastCommitDate: '',
  linkedProjectId: '',
};

export default function GitHubTracker() {
  const [summary, setSummary] = useState(null);
  const [projects, setProjects] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyRepo);

  const load = async () => {
    const [gh, proj] = await Promise.all([api.github.summary(), api.projects.list()]);
    setSummary(gh);
    setProjects(proj);
  };

  useEffect(() => {
    load();
  }, []);

  const saveRepo = async (e) => {
    e.preventDefault();
    await api.github.create({
      ...form,
      lastCommitDate: form.lastCommitDate || null,
      linkedProjectId: form.linkedProjectId || null,
    });
    setModalOpen(false);
    setForm(emptyRepo);
    load();
  };

  const linkProject = async (repoId, projectId) => {
    await api.github.update(repoId, { linkedProjectId: projectId || null });
    load();
  };

  if (!summary) {
    return (
      <div className="page-shell">
        <p className="text-[var(--color-muted)]">Loading repositories...</p>
      </div>
    );
  }

  return (
    <div className="page-shell page-stack">
      <PageHeader
        kicker="GitHub"
        title="Repository Activity"
        subtitle="Connect repositories to portfolio projects and keep recent development activity visible alongside study progress."
        action={
          <Button onClick={() => setModalOpen(true)}>
            <Icon name="plus" size={16} />
            Add Repo
          </Button>
        }
      />

      <div className="metric-grid">
        <MetricCard label="Total Repos" value={summary.totalRepos} helper="Repositories being tracked" icon="codeBranch" tone="zinc" />
        <MetricCard label="Linked Projects" value={summary.linkedProjects} helper="Repos connected to project work" icon="folder" tone="blue" />
        <MetricCard label="Active This Week" value={summary.activeThisWeek} helper="Recent commit activity" icon="activity" tone="emerald" />
      </div>

      <Card>
        <CardHeader title="Activity Summary" subtitle="Repository overview and project linking" />
        <CardBody>
          {summary.repos.length === 0 ? (
            <EmptyState title="No repositories tracked" action={<Button onClick={() => setModalOpen(true)}>Add Repo</Button>} />
          ) : (
            <div className="space-y-3">
              {summary.repos.map((repo) => (
                <div
                  key={repo.id}
                  className="grid gap-4 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-elevated)] p-4 transition hover:border-[var(--color-border-strong)] hover:bg-[var(--color-surface-subtle)] lg:grid-cols-[1fr_260px] lg:items-center"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <a
                        href={repo.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex min-w-0 items-center gap-2 font-bold text-[var(--color-accent)] hover:underline"
                      >
                        <span className="truncate">{repo.repoName}</span>
                        <Icon name="external" size={14} />
                      </a>
                      {repo.linkedProject && (
                        <Badge className="bg-blue-50 text-blue-700 dark:bg-blue-500/12 dark:text-blue-300">
                          Linked
                        </Badge>
                      )}
                    </div>
                    <p className="mt-2 text-sm text-[var(--color-muted)]">
                      Last commit: {repo.lastCommitDate ? formatDate(repo.lastCommitDate) : 'Unknown'}
                    </p>
                    {repo.linkedProject && (
                      <p className="mt-1 text-sm font-semibold">Project: {repo.linkedProject.name}</p>
                    )}
                  </div>
                  <Select
                    label="Link to project"
                    value={repo.linkedProjectId || ''}
                    onChange={(e) => linkProject(repo.id, e.target.value)}
                    className="lg:min-w-64"
                  >
                    <option value="">None</option>
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </Select>
                </div>
              ))}
            </div>
          )}
        </CardBody>
      </Card>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add Repository">
        <form onSubmit={saveRepo} className="space-y-4">
          <Input label="Repo Name" value={form.repoName} onChange={(e) => setForm({ ...form, repoName: e.target.value })} required />
          <Input label="URL" type="url" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} required />
          <Input label="Last Commit Date" type="date" value={form.lastCommitDate} onChange={(e) => setForm({ ...form, lastCommitDate: e.target.value })} />
          <Select label="Link to Project" value={form.linkedProjectId} onChange={(e) => setForm({ ...form, linkedProjectId: e.target.value })}>
            <option value="">None</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </Select>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit">Add Repo</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
