import { useEffect, useMemo, useState } from 'react';
import { api } from '../api/client';
import Button from '../components/ui/Button';
import { Card, CardBody, CardHeader } from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import { Input, Select, Textarea } from '../components/ui/Input';
import EmptyState from '../components/ui/EmptyState';
import Icon from '../components/ui/Icon';
import PageHeader from '../components/ui/PageHeader';
import ProgressBar from '../components/ui/ProgressBar';
import SegmentedControl from '../components/ui/SegmentedControl';
import { formatDate, statusColor, PHASES, toInputDate } from '../utils/format';

const VIEWS = [
  { id: 'table', label: 'Table' },
  { id: 'calendar', label: 'Cards' },
  { id: 'board', label: 'Board' },
];
const DAYS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

const emptyPlan = {
  weekNumber: 1,
  startDate: toInputDate(new Date()),
  endDate: toInputDate(new Date()),
  phase: 'June',
  focusTopics: '',
  plannedHours: 15,
  status: 'not_started',
  reflection: '',
};

function PlanProgress({ plan }) {
  return (
    <div>
      <div className='mb-2 flex justify-between text-xs font-semibold text-[var(--color-muted)]'>
        <span>Progress</span>
        <span>
          {plan.completedHours}/{plan.plannedHours}h
        </span>
      </div>
      <ProgressBar value={plan.completedHours} max={plan.plannedHours || 1} />
    </div>
  );
}

export default function WeeklyPlanner() {
  const [plans, setPlans] = useState([]);
  const [view, setView] = useState('table');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyPlan);
  const [breakdownPlan, setBreakdownPlan] = useState(null);
  const [breakdownForm, setBreakdownForm] = useState({
    day: 'Monday',
    plannedHours: 2,
    topics: '',
  });

  const load = () => api.weeklyPlans.list().then(setPlans);

  useEffect(() => {
    load();
  }, []);

  const byPhase = useMemo(() => {
    const map = {};
    PHASES.forEach((p) => (map[p] = []));
    plans.forEach((plan) => {
      if (!map[plan.phase]) map[plan.phase] = [];
      map[plan.phase].push(plan);
    });
    return map;
  }, [plans]);

  const plannedHours = plans.reduce(
    (sum, plan) => sum + Number(plan.plannedHours || 0),
    0,
  );
  const completedHours = plans.reduce(
    (sum, plan) => sum + Number(plan.completedHours || 0),
    0,
  );

  const openCreate = () => {
    setEditing(null);
    setForm(emptyPlan);
    setModalOpen(true);
  };

  const openEdit = (plan) => {
    setEditing(plan);
    setForm({
      ...plan,
      startDate: toInputDate(plan.startDate),
      endDate: toInputDate(plan.endDate),
      focusTopics: (plan.focusTopics || []).join(', '),
    });
    setModalOpen(true);
  };

  const savePlan = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      weekNumber: Number(form.weekNumber),
      plannedHours: Number(form.plannedHours),
      focusTopics: form.focusTopics
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    };
    if (editing) await api.weeklyPlans.update(editing.id, payload);
    else await api.weeklyPlans.create(payload);
    setModalOpen(false);
    load();
  };

  const completeWeek = async (plan) => {
    const reflection = window.prompt(
      'Reflection for this week (optional):',
      plan.reflection || '',
    );
    await api.weeklyPlans.complete(plan.id, reflection || undefined);
    load();
  };

  const addBreakdown = async (e) => {
    e.preventDefault();
    await api.weeklyPlans.addBreakdown(breakdownPlan.id, {
      day: breakdownForm.day,
      plannedHours: Number(breakdownForm.plannedHours),
      topics: breakdownForm.topics
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    });
    setBreakdownPlan(null);
    load();
  };

  return (
    <div className='page-shell page-stack'>
      <PageHeader
        kicker='Weekly planner'
        title='Plan the Work'
        subtitle='Structure each study week with phase, topics, hours, daily breakdowns, and completion reflections.'
        action={
          <Button onClick={openCreate}>
            <Icon name='plus' size={16} />
            New Week
          </Button>
        }
      />

      <div className='grid gap-4 lg:grid-cols-[1fr_auto] lg:items-center'>
        <Card>
          <CardBody className='grid gap-4 sm:grid-cols-3'>
            <div>
              <p className='metric-label'>Weeks</p>
              <p className='mt-1 text-2xl font-black'>{plans.length}</p>
            </div>
            <div>
              <p className='metric-label'>Planned Hours</p>
              <p className='mt-1 text-2xl font-black'>{plannedHours}h</p>
            </div>
            <div>
              <p className='metric-label'>Completed Hours</p>
              <p className='mt-1 text-2xl font-black text-[var(--color-success)]'>
                {completedHours}h
              </p>
            </div>
          </CardBody>
        </Card>
        <div className='flex justify-start lg:justify-end'>
          <SegmentedControl options={VIEWS} value={view} onChange={setView} />
        </div>
      </div>

      {plans.length === 0 ? (
        <EmptyState
          title='No weekly plans yet'
          description='Create your first week to start tracking study goals.'
          action={<Button onClick={openCreate}>Create Week</Button>}
          className='panel'
        />
      ) : view === 'table' ? (
        <Card>
          <div className='overflow-x-auto'>
            <table className='data-table'>
              <thead>
                <tr>
                  <th>Week</th>
                  <th>Dates</th>
                  <th>Phase</th>
                  <th>Hours</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {plans.map((plan) => (
                  <tr key={plan.id}>
                    <td>
                      <p className='font-bold'>Week {plan.weekNumber}</p>
                      <p className='mt-1 text-xs text-[var(--color-muted)]'>
                        {(plan.focusTopics || []).slice(0, 2).join(', ') ||
                          'No focus topics'}
                      </p>
                    </td>
                    <td className='whitespace-nowrap'>
                      {formatDate(plan.startDate)} - {formatDate(plan.endDate)}
                    </td>
                    <td>{plan.phase}</td>
                    <td className='min-w-44'>
                      <PlanProgress plan={plan} />
                    </td>
                    <td>
                      <Badge className={statusColor(plan.status)}>
                        {plan.status.replace('_', ' ')}
                      </Badge>
                    </td>
                    <td>
                      <div className='flex flex-wrap gap-2'>
                        <Button
                          size='sm'
                          variant='secondary'
                          onClick={() => openEdit(plan)}
                        >
                          Edit
                        </Button>
                        <Button
                          size='sm'
                          variant='ghost'
                          onClick={() => setBreakdownPlan(plan)}
                        >
                          <Icon name='plus' size={14} />
                          Day
                        </Button>
                        {plan.status !== 'completed' && (
                          <Button
                            size='sm'
                            variant='ghost'
                            onClick={() => completeWeek(plan)}
                          >
                            <Icon name='check' size={14} />
                            Complete
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : view === 'calendar' ? (
        <div className='grid gap-4 md:grid-cols-2 xl:grid-cols-3'>
          {plans.map((plan) => (
            <Card key={plan.id} interactive>
              <CardHeader
                title={`Week ${plan.weekNumber}`}
                subtitle={`${formatDate(plan.startDate)} - ${formatDate(plan.endDate)}`}
                action={
                  <Badge className={statusColor(plan.status)}>
                    {plan.status.replace('_', ' ')}
                  </Badge>
                }
              />
              <CardBody className='space-y-5'>
                <div>
                  <p className='text-sm font-bold'>{plan.phase}</p>
                  <p className='mt-1 text-sm text-[var(--color-muted)]'>
                    {(plan.focusTopics || []).join(', ') || 'No focus topics'}
                  </p>
                </div>
                <PlanProgress plan={plan} />
                <div className='space-y-2'>
                  {(plan.dailyBreakdowns || []).length === 0 ? (
                    <p className='rounded-lg border border-dashed border-[var(--color-border)] p-3 text-sm text-[var(--color-muted)]'>
                      No daily breakdown yet.
                    </p>
                  ) : (
                    plan.dailyBreakdowns.map((d) => (
                      <div
                        key={d.id}
                        className='rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-subtle)] px-3 py-2 text-sm'
                      >
                        <div className='flex items-center justify-between gap-3'>
                          <p className='font-bold'>{d.day}</p>
                          <span className='text-xs font-semibold text-[var(--color-muted)]'>
                            {d.plannedHours}h
                          </span>
                        </div>
                        <p className='mt-1 text-[var(--color-muted)]'>
                          {(d.topics || []).join(', ') || 'No topics'}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </CardBody>
            </Card>
          ))}
        </div>
      ) : (
        <div className='grid gap-4 md:grid-cols-2 xl:grid-cols-4'>
          {PHASES.map((phase) => (
            <div
              key={phase}
              className='rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-3'
            >
              <div className='mb-3 flex items-center justify-between'>
                <h3 className='font-bold'>{phase}</h3>
                <Badge className='bg-white text-slate-700 dark:bg-white/8 dark:text-slate-200'>
                  {(byPhase[phase] || []).length}
                </Badge>
              </div>
              <div className='space-y-3'>
                {(byPhase[phase] || []).map((plan) => (
                  <Card key={plan.id} interactive>
                    <CardBody className='space-y-4'>
                      <div className='flex items-start justify-between gap-3'>
                        <div>
                          <p className='font-bold'>Week {plan.weekNumber}</p>
                          <p className='mt-1 text-sm text-[var(--color-muted)]'>
                            {plan.completedHours}/{plan.plannedHours}h
                          </p>
                        </div>
                        <Badge className={statusColor(plan.status)}>
                          {plan.status.replace('_', ' ')}
                        </Badge>
                      </div>
                      <PlanProgress plan={plan} />
                      <Button
                        size='sm'
                        variant='secondary'
                        onClick={() => openEdit(plan)}
                      >
                        Edit
                      </Button>
                    </CardBody>
                  </Card>
                ))}
                {(byPhase[phase] || []).length === 0 && (
                  <p className='rounded-lg border border-dashed border-[var(--color-border)] p-4 text-center text-sm text-[var(--color-muted)]'>
                    No weeks in this phase.
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Week' : 'New Week'}
        wide
      >
        <form onSubmit={savePlan} className='grid gap-4 sm:grid-cols-2'>
          <Input
            label='Week Number'
            type='number'
            value={form.weekNumber}
            onChange={(e) => setForm({ ...form, weekNumber: e.target.value })}
            required
          />
          <Select
            label='Phase'
            value={form.phase}
            onChange={(e) => setForm({ ...form, phase: e.target.value })}
          >
            {PHASES.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </Select>
          <Input
            label='Start Date'
            type='date'
            value={form.startDate}
            onChange={(e) => setForm({ ...form, startDate: e.target.value })}
            required
          />
          <Input
            label='End Date'
            type='date'
            value={form.endDate}
            onChange={(e) => setForm({ ...form, endDate: e.target.value })}
            required
          />
          <Input
            label='Planned Hours'
            type='number'
            value={form.plannedHours}
            onChange={(e) => setForm({ ...form, plannedHours: e.target.value })}
            required
          />
          <Select
            label='Status'
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
          >
            <option value='not_started'>Not Started</option>
            <option value='in_progress'>In Progress</option>
            <option value='completed'>Completed</option>
          </Select>
          <Input
            className='sm:col-span-2'
            label='Focus Topics (comma-separated)'
            value={form.focusTopics}
            onChange={(e) => setForm({ ...form, focusTopics: e.target.value })}
          />
          <Textarea
            className='sm:col-span-2'
            label='Reflection'
            value={form.reflection || ''}
            onChange={(e) => setForm({ ...form, reflection: e.target.value })}
          />
          <div className='flex justify-end gap-2 sm:col-span-2'>
            <Button
              type='button'
              variant='secondary'
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type='submit'>Save</Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={!!breakdownPlan}
        onClose={() => setBreakdownPlan(null)}
        title='Add Daily Breakdown'
      >
        <form onSubmit={addBreakdown} className='space-y-4'>
          <Select
            label='Day'
            value={breakdownForm.day}
            onChange={(e) =>
              setBreakdownForm({ ...breakdownForm, day: e.target.value })
            }
          >
            {DAYS.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </Select>
          <Input
            label='Planned Hours'
            type='number'
            value={breakdownForm.plannedHours}
            onChange={(e) =>
              setBreakdownForm({
                ...breakdownForm,
                plannedHours: e.target.value,
              })
            }
          />
          <Input
            label='Topics (comma-separated)'
            value={breakdownForm.topics}
            onChange={(e) =>
              setBreakdownForm({ ...breakdownForm, topics: e.target.value })
            }
          />
          <div className='flex justify-end gap-2'>
            <Button
              type='button'
              variant='secondary'
              onClick={() => setBreakdownPlan(null)}
            >
              Cancel
            </Button>
            <Button type='submit'>Add</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
