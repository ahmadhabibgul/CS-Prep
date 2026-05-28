# CS University Prep Dashboard

A personal productivity and learning tracker for Computer Science students preparing for university. Plan weekly study schedules, log daily work, track skills, manage projects, connect GitHub activity, and visualize progress.

## Tech Stack

- **Frontend:** React (Vite), TailwindCSS, Recharts
- **Backend:** Node.js + Express
- **Database:** SQLite via Prisma

## Features

- **Dashboard** — Weekly hours vs goal, skill overview, active week, recent logs, project status charts
- **Weekly Planner** — Table, calendar, and phase board views with daily breakdowns
- **Daily Log** — Quick-add form, calendar view, filters, study streak counter
- **Projects** — Kanban board, featured project, detail pages, completion analytics
- **Skills Tracker** — Progress bars, radar chart, weakest-first sorting
- **GitHub Tracker** — Repo list, project linking, activity summary
- **Roadmap** — June–September phase breakdown
- **Dark / Light mode** toggle

## Advanced Features

1. Weekly progress auto-calculation from daily logs
2. Study streak counter
3. Skill radar chart visualization
4. Project completion analytics
5. Live dashboard summary cards

## Setup

```bash
# Install dependencies, migrate DB, and seed sample data
npm run setup

# Start API (port 3001) + frontend (port 5173)
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

### Manual setup

```bash
npm install
npm install --prefix server
npm install --prefix client
npm run db:generate
npm run db:migrate
npm run db:seed
```

In separate terminals:

```bash
npm run dev:server
npm run dev:client
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/dashboard` | Dashboard summary |
| GET/POST | `/api/weekly-plans` | Weekly plans CRUD |
| GET/POST | `/api/daily-logs` | Daily logs CRUD |
| GET | `/api/daily-logs/streak` | Study streak |
| GET/POST | `/api/projects` | Projects CRUD |
| GET | `/api/projects/analytics` | Project analytics |
| GET/POST | `/api/skills` | Skills CRUD |
| GET/POST | `/api/github` | GitHub repos CRUD |
| GET | `/api/github/summary` | GitHub activity summary |

## Project Structure

```
/client          React frontend
/server          Express API
/prisma          Database schema
```
