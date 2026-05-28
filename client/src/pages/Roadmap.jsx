import { Card, CardBody, CardHeader } from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Icon from '../components/ui/Icon';
import PageHeader from '../components/ui/PageHeader';

const PHASES = [
  {
    month: 'June',
    color: 'bg-rose-50 text-rose-700 dark:bg-rose-500/12 dark:text-rose-300',
    focus: 'Python + Git + Problem Solving',
    topics: ['Python fundamentals', 'Variables, loops, functions', 'Git version control', 'LeetCode easy problems', 'CLI tools'],
    goals: ['Build comfort with Python syntax', 'Daily commits on GitHub', 'Solve 20+ easy problems'],
  },
  {
    month: 'July',
    color: 'bg-amber-50 text-amber-700 dark:bg-amber-500/12 dark:text-amber-300',
    focus: 'OOP + SQL + Web Fundamentals',
    topics: ['Classes & inheritance', 'SQL queries & joins', 'HTML/CSS layout', 'JavaScript basics', 'DOM manipulation'],
    goals: ['OOP mini-project', 'Design a simple database', 'Responsive landing page'],
  },
  {
    month: 'August',
    color: 'bg-sky-50 text-sky-700 dark:bg-sky-500/12 dark:text-sky-300',
    focus: 'APIs + Networking + Cybersecurity + Systems',
    topics: ['REST APIs', 'HTTP & TCP/IP', 'Security fundamentals', 'Systems analysis', 'Authentication basics'],
    goals: ['Build a REST API', 'Network diagram project', 'Security checklist for apps'],
  },
  {
    month: 'September',
    color: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/12 dark:text-emerald-300',
    focus: 'Full-stack Project + Polish + Revision',
    topics: ['Full-stack capstone', 'Portfolio polish', 'Mock interviews', 'Revision sprints', 'University prep review'],
    goals: ['Ship capstone project', 'Complete portfolio', 'Review weak skills'],
  },
];

function ListGroup({ title, items, icon }) {
  return (
    <div>
      <h4 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-[var(--color-muted)]">
        <Icon name={icon} size={14} />
        {title}
      </h4>
      <ul className="mt-3 space-y-2">
        {items.map((item) => (
          <li key={item} className="flex gap-2 text-sm leading-6 text-[var(--color-text-soft)]">
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-accent)]" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Roadmap() {
  return (
    <div className="page-shell page-stack">
      <PageHeader
        kicker="Roadmap"
        title="CS University Prep Path"
        subtitle="A structured June to September curriculum for fundamentals, portfolio work, systems thinking, and final polish."
      />

      <Card>
        <CardBody className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PHASES.map((phase, index) => (
            <div key={phase.month} className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-4">
              <Badge className={phase.color}>{phase.month}</Badge>
              <p className="mt-3 text-sm font-bold">{phase.focus}</p>
              <p className="mt-2 text-xs text-[var(--color-muted)]">Phase {index + 1} of {PHASES.length}</p>
            </div>
          ))}
        </CardBody>
      </Card>

      <div className="relative space-y-6 before:absolute before:left-5 before:top-3 before:h-[calc(100%-1.5rem)] before:w-px before:bg-[var(--color-border)] lg:before:left-1/2">
        {PHASES.map((phase, index) => (
          <div
            key={phase.month}
            className={`relative grid gap-6 lg:grid-cols-2 ${index % 2 === 0 ? '' : 'lg:[&>div:first-child]:col-start-2'}`}
          >
            <div className={index % 2 === 0 ? 'lg:pr-12' : 'lg:pl-12'}>
              <Card interactive>
                <CardHeader
                  title={
                    <span className="flex flex-wrap items-center gap-2">
                      <Badge className={phase.color}>{phase.month}</Badge>
                      <span>{phase.focus}</span>
                    </span>
                  }
                  subtitle={`Phase ${index + 1}: build the next layer without losing the previous one.`}
                />
                <CardBody className="grid gap-6 md:grid-cols-2">
                  <ListGroup title="Topics" items={phase.topics} icon="book" />
                  <ListGroup title="Goals" items={phase.goals} icon="check" />
                </CardBody>
              </Card>
            </div>
            <div className="absolute left-5 top-6 h-3 w-3 -translate-x-1/2 rounded-full border-2 border-[var(--color-accent)] bg-[var(--color-surface)] lg:left-1/2" />
          </div>
        ))}
      </div>
    </div>
  );
}
