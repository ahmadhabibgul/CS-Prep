import { useEffect, useState } from 'react';
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { api } from '../api/client';
import Button from '../components/ui/Button';
import { Card, CardBody, CardHeader } from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import { Input, Select, Textarea } from '../components/ui/Input';
import EmptyState from '../components/ui/EmptyState';
import Icon from '../components/ui/Icon';
import MetricCard from '../components/ui/MetricCard';
import PageHeader from '../components/ui/PageHeader';
import ProgressBar from '../components/ui/ProgressBar';
import { CATEGORY_LABELS } from '../utils/format';

const emptySkill = {
  name: '',
  category: 'python',
  level: 'beginner',
  confidence: 5,
  practiceHours: 0,
  notes: '',
};

function levelTone(level) {
  const map = {
    beginner: 'bg-blue-50 text-blue-700 dark:bg-blue-500/12 dark:text-blue-300',
    intermediate: 'bg-amber-50 text-amber-700 dark:bg-amber-500/12 dark:text-amber-300',
    advanced: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/12 dark:text-emerald-300',
  };
  return map[level] || map.beginner;
}

export default function Skills() {
  const [skills, setSkills] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptySkill);
  const [editing, setEditing] = useState(null);

  const load = () => api.skills.list('weakest').then(setSkills);

  useEffect(() => {
    load();
  }, []);

  const radarData = skills.map((s) => ({
    subject: CATEGORY_LABELS[s.category] || s.name,
    confidence: s.confidence,
    fullMark: 10,
  }));

  const averageConfidence = skills.length
    ? (skills.reduce((sum, skill) => sum + Number(skill.confidence || 0), 0) / skills.length).toFixed(1)
    : '-';
  const totalPractice = skills.reduce((sum, skill) => sum + Number(skill.practiceHours || 0), 0);

  const saveSkill = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      confidence: Number(form.confidence),
      practiceHours: Number(form.practiceHours),
    };
    if (editing) await api.skills.update(editing.id, payload);
    else await api.skills.create(payload);
    setModalOpen(false);
    setEditing(null);
    setForm(emptySkill);
    load();
  };

  const openEdit = (skill) => {
    setEditing(skill);
    setForm(skill);
    setModalOpen(true);
  };

  return (
    <div className="page-shell page-stack">
      <PageHeader
        kicker="Skills"
        title="Skill Confidence"
        subtitle="A clear view of weak areas, confidence trends, and practice investment across the CS prep curriculum."
        action={
          <Button onClick={() => { setEditing(null); setForm(emptySkill); setModalOpen(true); }}>
            <Icon name="plus" size={16} />
            Add Skill
          </Button>
        }
      />

      <div className="metric-grid">
        <MetricCard label="Tracked Skills" value={skills.length} helper="Sorted weakest first" icon="target" tone="zinc" />
        <MetricCard label="Avg Confidence" value={averageConfidence} helper="Average score out of 10" icon="trending" tone="blue" />
        <MetricCard label="Practice Hours" value={`${totalPractice}h`} helper="Total logged skill practice" icon="activity" tone="emerald" />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <Card>
          <CardHeader title="Skill Radar" subtitle="Confidence overview by category" />
          <CardBody className="h-96">
            {skills.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData}>
                  <PolarGrid stroke="var(--color-border)" />
                  <PolarAngleAxis dataKey="subject" tick={{ fontSize: 12, fill: 'var(--color-muted)' }} />
                  <PolarRadiusAxis domain={[0, 10]} tick={{ fontSize: 11, fill: 'var(--color-muted)' }} />
                  <Radar name="Confidence" dataKey="confidence" stroke="#2563eb" fill="#2563eb" fillOpacity={0.28} />
                  <Tooltip contentStyle={{ borderRadius: 8 }} wrapperClassName="chart-tooltip" />
                </RadarChart>
              </ResponsiveContainer>
            ) : (
              <div className="grid h-full place-items-center text-sm text-[var(--color-muted)]">
                Add skills to see radar analytics.
              </div>
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Weakest Skills" subtitle="Use this list to decide what to study next." />
          <CardBody className="space-y-5">
            {skills.length === 0 ? (
              <p className="text-sm text-[var(--color-muted)]">No skills tracked yet.</p>
            ) : (
              skills.slice(0, 5).map((skill) => (
                <div key={skill.id}>
                  <div className="mb-2 flex justify-between gap-3 text-sm">
                    <span className="truncate font-bold">{skill.name}</span>
                    <span className="text-[var(--color-muted)]">{skill.confidence}/10</span>
                  </div>
                  <ProgressBar value={skill.confidence} max={10} />
                </div>
              ))
            )}
          </CardBody>
        </Card>
      </div>

      {skills.length === 0 ? (
        <EmptyState
          title="No skills tracked"
          description="Add your first skill to build a confidence map."
          action={<Button onClick={() => setModalOpen(true)}>Add Skill</Button>}
          className="panel"
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {skills.map((skill) => (
            <Card key={skill.id} interactive>
              <CardBody className="space-y-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="truncate text-lg font-bold">{skill.name}</h3>
                    <p className="mt-1 text-sm text-[var(--color-muted)]">{CATEGORY_LABELS[skill.category]}</p>
                  </div>
                  <Badge className={levelTone(skill.level)}>{skill.level}</Badge>
                </div>
                <div>
                  <div className="mb-2 flex justify-between text-xs font-semibold text-[var(--color-muted)]">
                    <span>Confidence</span>
                    <span>{skill.confidence}/10</span>
                  </div>
                  <ProgressBar value={skill.confidence} max={10} />
                </div>
                <div className="flex items-center justify-between gap-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-subtle)] px-3 py-2">
                  <span className="text-sm text-[var(--color-muted)]">Practice</span>
                  <span className="text-sm font-bold">{skill.practiceHours}h</span>
                </div>
                {skill.notes && <p className="text-sm leading-6 text-[var(--color-text-soft)]">{skill.notes}</p>}
                <Button size="sm" variant="secondary" onClick={() => openEdit(skill)}>
                  <Icon name="edit" size={14} />
                  Edit
                </Button>
              </CardBody>
            </Card>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Skill' : 'Add Skill'}>
        <form onSubmit={saveSkill} className="space-y-4">
          <Input label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <Select label="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
            <option value="python">Python</option>
            <option value="oop">OOP</option>
            <option value="sql">SQL</option>
            <option value="web">Web</option>
            <option value="networking">Networking</option>
            <option value="security">Security</option>
          </Select>
          <Select label="Level" value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })}>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </Select>
          <Input label="Confidence (1-10)" type="number" min="1" max="10" value={form.confidence} onChange={(e) => setForm({ ...form, confidence: e.target.value })} />
          <Input label="Practice Hours" type="number" step="0.5" value={form.practiceHours} onChange={(e) => setForm({ ...form, practiceHours: e.target.value })} />
          <Textarea label="Notes" value={form.notes || ''} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit">{editing ? 'Update' : 'Add'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
