import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api/client';
import Button from '../components/ui/Button';
import { Card, CardBody, CardHeader } from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Icon from '../components/ui/Icon';
import PageHeader from '../components/ui/PageHeader';
import { Input, Select, Textarea } from '../components/ui/Input';
import { statusColor } from '../utils/format';

export default function ProjectDetail() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(null);

  const load = () => api.projects.get(id).then((p) => {
    setProject(p);
    setForm({
      ...p,
      techStack: (p.techStack || []).join(', '),
    });
  });

  useEffect(() => {
    load();
  }, [id]);

  const save = async (e) => {
    e.preventDefault();
    await api.projects.update(id, {
      ...form,
      techStack: form.techStack.split(',').map((s) => s.trim()).filter(Boolean),
    });
    setEditing(false);
    load();
  };

  if (!project) {
    return (
      <div className="page-shell">
        <p className="text-[var(--color-muted)]">Loading project...</p>
      </div>
    );
  }

  return (
    <div className="page-shell max-w-5xl page-stack">
      <Link to="/projects" className="inline-flex w-fit items-center gap-2 text-sm font-semibold text-[var(--color-muted)] hover:text-[var(--color-text)]">
        <Icon name="arrowLeft" size={15} />
        Back to Projects
      </Link>

      {!editing ? (
        <>
          <PageHeader
            kicker="Project detail"
            title={project.name}
            subtitle={`${project.category} project tracked as ${project.status.replace('_', ' ')} with ${project.difficulty} difficulty.`}
            action={
              <Button variant="secondary" onClick={() => setEditing(true)}>
                <Icon name="edit" size={15} />
                Edit
              </Button>
            }
          >
            <div className="mt-4 flex flex-wrap gap-2">
              <Badge className={statusColor(project.status)}>{project.status.replace('_', ' ')}</Badge>
              <Badge className={statusColor(project.difficulty)}>{project.difficulty}</Badge>
              <Badge className="bg-[var(--color-surface-subtle)] text-[var(--color-text-soft)]">{project.category}</Badge>
              {project.featured && <Badge className="bg-blue-50 text-blue-700 dark:bg-blue-500/12 dark:text-blue-300">Featured</Badge>}
            </div>
          </PageHeader>

          <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
            <div className="space-y-6">
              <Card>
                <CardHeader title="Tech Stack" subtitle="Tools and technologies used" />
                <CardBody className="flex flex-wrap gap-2">
                  {(project.techStack || []).length === 0 ? (
                    <p className="text-sm text-[var(--color-muted)]">No tech stack listed.</p>
                  ) : (
                    project.techStack.map((t) => (
                      <Badge key={t} className="bg-blue-50 text-blue-700 dark:bg-blue-500/12 dark:text-blue-300">{t}</Badge>
                    ))
                  )}
                </CardBody>
              </Card>

              {project.features && (
                <Card>
                  <CardHeader title="Features" />
                  <CardBody><p className="whitespace-pre-wrap text-sm leading-6">{project.features}</p></CardBody>
                </Card>
              )}
              {project.learnings && (
                <Card>
                  <CardHeader title="Learnings" />
                  <CardBody><p className="whitespace-pre-wrap text-sm leading-6">{project.learnings}</p></CardBody>
                </Card>
              )}
              {project.improvements && (
                <Card>
                  <CardHeader title="Improvements" />
                  <CardBody><p className="whitespace-pre-wrap text-sm leading-6">{project.improvements}</p></CardBody>
                </Card>
              )}

              {(project.githubRepos || []).length > 0 && (
                <Card>
                  <CardHeader title="Linked Repositories" />
                  <CardBody className="space-y-2">
                    {project.githubRepos.map((r) => (
                      <a
                        key={r.id}
                        href={r.url}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-between gap-3 rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm font-semibold text-[var(--color-accent)] transition hover:bg-[var(--color-surface-subtle)]"
                      >
                        {r.repoName}
                        <Icon name="external" size={14} />
                      </a>
                    ))}
                  </CardBody>
                </Card>
              )}
            </div>

            <Card>
              <CardHeader title="Project Links" subtitle="External destinations" />
              <CardBody className="space-y-3">
                {project.githubLink ? (
                  <a href={project.githubLink} target="_blank" rel="noreferrer">
                    <Button variant="secondary" className="w-full">
                      GitHub
                      <Icon name="external" size={15} />
                    </Button>
                  </a>
                ) : (
                  <p className="rounded-lg border border-dashed border-[var(--color-border)] p-3 text-sm text-[var(--color-muted)]">
                    No GitHub link.
                  </p>
                )}
                {project.liveDemo && (
                  <a href={project.liveDemo} target="_blank" rel="noreferrer">
                    <Button className="w-full">
                      Live Demo
                      <Icon name="external" size={15} />
                    </Button>
                  </a>
                )}
              </CardBody>
            </Card>
          </div>
        </>
      ) : (
        <Card>
          <CardHeader title="Edit Project" subtitle="Update portfolio metadata without changing the underlying project." />
          <CardBody>
            <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
              <Input label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <Select label="Status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="planning">Planning</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
              </Select>
              <Input className="sm:col-span-2" label="Tech Stack" value={form.techStack} onChange={(e) => setForm({ ...form, techStack: e.target.value })} />
              <Input label="GitHub" value={form.githubLink || ''} onChange={(e) => setForm({ ...form, githubLink: e.target.value })} />
              <Input label="Live Demo" value={form.liveDemo || ''} onChange={(e) => setForm({ ...form, liveDemo: e.target.value })} />
              <Textarea className="sm:col-span-2" label="Features" value={form.features || ''} onChange={(e) => setForm({ ...form, features: e.target.value })} />
              <Textarea className="sm:col-span-2" label="Learnings" value={form.learnings || ''} onChange={(e) => setForm({ ...form, learnings: e.target.value })} />
              <Textarea className="sm:col-span-2" label="Improvements" value={form.improvements || ''} onChange={(e) => setForm({ ...form, improvements: e.target.value })} />
              <div className="flex justify-end gap-2 sm:col-span-2">
                <Button type="button" variant="secondary" onClick={() => setEditing(false)}>Cancel</Button>
                <Button type="submit">Save</Button>
              </div>
            </form>
          </CardBody>
        </Card>
      )}
    </div>
  );
}
