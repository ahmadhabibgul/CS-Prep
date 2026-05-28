import prisma from '../lib/prisma.js';
import { serializeModel, stringifyJsonArray } from '../lib/json.js';
import { toDateOnly } from '../lib/weekUtils.js';
import { findWeeklyPlanForDate, recalculateWeeklyHours } from './weeklyService.js';

const ARRAY_FIELDS = ['topics'];

function formatDailyLog(log) {
  return serializeModel(log, ARRAY_FIELDS);
}

export async function calculateStreak() {
  const logs = await prisma.dailyLog.findMany({
    where: { studyHours: { gt: 0 } },
    orderBy: { date: 'desc' },
  });

  if (logs.length === 0) return { streak: 0, lastStudyDate: null };

  let streak = 0;
  const today = toDateOnly(new Date());
  let cursor = new Date(today);

  const logDates = new Set(
    logs.map((l) => toDateOnly(l.date).toISOString().slice(0, 10))
  );

  const todayKey = today.toISOString().slice(0, 10);
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayKey = yesterday.toISOString().slice(0, 10);

  if (!logDates.has(todayKey) && !logDates.has(yesterdayKey)) {
    return { streak: 0, lastStudyDate: logs[0].date };
  }

  if (!logDates.has(todayKey)) {
    cursor = yesterday;
  }

  while (true) {
    const key = cursor.toISOString().slice(0, 10);
    if (!logDates.has(key)) break;
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return { streak, lastStudyDate: logs[0].date };
}

export async function listDailyLogs(filters = {}) {
  const where = {};

  if (filters.highProductivity) {
    where.productivityScore = { gte: 8 };
  }
  if (filters.lowEnergy) {
    where.energyLevel = 'low';
  }
  if (filters.from || filters.to) {
    where.date = {};
    if (filters.from) where.date.gte = new Date(filters.from);
    if (filters.to) where.date.lte = new Date(filters.to);
  }

  const logs = await prisma.dailyLog.findMany({
    where,
    orderBy: { date: 'desc' },
    include: { weeklyPlan: true },
  });
  return logs.map(formatDailyLog);
}

export async function getDailyLog(id) {
  const log = await prisma.dailyLog.findUnique({ where: { id } });
  return formatDailyLog(log);
}

export async function createDailyLog(data) {
  const date = toDateOnly(data.date);
  const weeklyPlan = data.weeklyPlanId
    ? await prisma.weeklyPlan.findUnique({ where: { id: data.weeklyPlanId } })
    : await findWeeklyPlanForDate(date);

  const log = await prisma.dailyLog.create({
    data: {
      date,
      studyHours: data.studyHours ?? 0,
      topics: stringifyJsonArray(data.topics),
      codingDone: data.codingDone ?? false,
      projectWorkDone: data.projectWorkDone ?? false,
      githubCommitUrl: data.githubCommitUrl ?? null,
      productivityScore: data.productivityScore ?? 5,
      energyLevel: data.energyLevel ?? 'medium',
      notes: data.notes ?? null,
      weeklyPlanId: weeklyPlan?.id ?? data.weeklyPlanId ?? null,
    },
  });

  if (weeklyPlan) {
    await recalculateWeeklyHours(weeklyPlan.id);
  }

  return formatDailyLog(log);
}

export async function updateDailyLog(id, data) {
  const existing = await prisma.dailyLog.findUnique({ where: { id } });
  if (!existing) return null;

  const date = data.date ? toDateOnly(data.date) : existing.date;
  const weeklyPlan = data.weeklyPlanId
    ? await prisma.weeklyPlan.findUnique({ where: { id: data.weeklyPlanId } })
    : await findWeeklyPlanForDate(date);

  const log = await prisma.dailyLog.update({
    where: { id },
    data: {
      date: data.date ? date : undefined,
      studyHours: data.studyHours,
      topics: data.topics !== undefined ? stringifyJsonArray(data.topics) : undefined,
      codingDone: data.codingDone,
      projectWorkDone: data.projectWorkDone,
      githubCommitUrl: data.githubCommitUrl,
      productivityScore: data.productivityScore,
      energyLevel: data.energyLevel,
      notes: data.notes,
      weeklyPlanId: weeklyPlan?.id ?? data.weeklyPlanId ?? undefined,
    },
  });

  const planIds = new Set([existing.weeklyPlanId, log.weeklyPlanId].filter(Boolean));
  for (const planId of planIds) {
    await recalculateWeeklyHours(planId);
  }

  return formatDailyLog(log);
}

export async function deleteDailyLog(id) {
  const existing = await prisma.dailyLog.findUnique({ where: { id } });
  if (!existing) return false;
  await prisma.dailyLog.delete({ where: { id } });
  if (existing.weeklyPlanId) {
    await recalculateWeeklyHours(existing.weeklyPlanId);
  }
  return true;
}
