import prisma from '../lib/prisma.js';
import { serializeModel } from '../lib/json.js';
import { getWeekBounds, WEEKLY_HOUR_GOAL_MIN, WEEKLY_HOUR_GOAL_MAX } from '../lib/weekUtils.js';
import { calculateStreak } from './dailyService.js';
import { getProjectAnalytics } from './projectService.js';
import { listSkills } from './skillService.js';
import { getGitHubSummary } from './githubService.js';

export async function getDashboardSummary() {
  const { start, end } = getWeekBounds();
  const weeklyLogs = await prisma.dailyLog.findMany({
    where: { date: { gte: start, lte: end } },
  });
  const weeklyHours = Math.round(weeklyLogs.reduce((s, l) => s + l.studyHours, 0) * 10) / 10;

  const activePlan = await prisma.weeklyPlan.findFirst({
    where: {
      startDate: { lte: end },
      endDate: { gte: start },
    },
    include: { dailyBreakdowns: true },
  });

  const recentLogs = await prisma.dailyLog.findMany({
    orderBy: { date: 'desc' },
    take: 7,
  });

  const projects = await prisma.project.findMany();
  const projectSummary = {
    total: projects.length,
    planning: projects.filter((p) => p.status === 'planning').length,
    in_progress: projects.filter((p) => p.status === 'in_progress').length,
    completed: projects.filter((p) => p.status === 'completed').length,
  };

  const skills = await listSkills('weakest');
  const streak = await calculateStreak();
  const projectAnalytics = await getProjectAnalytics();
  const github = await getGitHubSummary();

  const skillOverview = skills.map((s) => ({
    id: s.id,
    name: s.name,
    category: s.category,
    confidence: s.confidence,
    practiceHours: s.practiceHours,
    level: s.level,
  }));

  return {
    weeklyHours,
    weeklyGoal: { min: WEEKLY_HOUR_GOAL_MIN, max: WEEKLY_HOUR_GOAL_MAX },
    weeklyProgressPercent: Math.min(100, Math.round((weeklyHours / WEEKLY_HOUR_GOAL_MAX) * 100)),
    activeWeek: activePlan
      ? {
          ...serializeModel(activePlan, ['focusTopics']),
          dailyBreakdowns: activePlan.dailyBreakdowns?.map((b) =>
            serializeModel(b, ['topics'])
          ),
        }
      : null,
    recentActivity: recentLogs.map((l) => serializeModel(l, ['topics'])),
    projectSummary,
    skillOverview,
    streak,
    projectAnalytics,
    githubSummary: {
      totalRepos: github.totalRepos,
      linkedProjects: github.linkedProjects,
      activeThisWeek: github.activeThisWeek,
    },
  };
}
