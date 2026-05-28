import prisma from '../lib/prisma.js';
import { parseJsonArray, serializeModel, stringifyJsonArray } from '../lib/json.js';
import { isDateInRange, toDateOnly } from '../lib/weekUtils.js';

const ARRAY_FIELDS = ['focusTopics'];

export async function recalculateWeeklyHours(weeklyPlanId) {
  const plan = await prisma.weeklyPlan.findUnique({ where: { id: weeklyPlanId } });
  if (!plan) return null;

  const logs = await prisma.dailyLog.findMany({
    where: {
      date: { gte: plan.startDate, lte: plan.endDate },
    },
  });

  const completedHours = Math.round(
    logs.reduce((sum, log) => sum + log.studyHours, 0)
  );

  let status = plan.status;
  if (completedHours >= plan.plannedHours && plan.plannedHours > 0) {
    status = 'completed';
  } else if (completedHours > 0) {
    status = 'in_progress';
  } else if (status !== 'completed') {
    status = 'not_started';
  }

  return prisma.weeklyPlan.update({
    where: { id: weeklyPlanId },
    data: { completedHours, status },
    include: { dailyBreakdowns: true, dailyLogs: true },
  });
}

export async function findWeeklyPlanForDate(date) {
  const d = toDateOnly(date);
  const plans = await prisma.weeklyPlan.findMany();
  return plans.find((p) => isDateInRange(d, p.startDate, p.endDate)) || null;
}

export function formatWeeklyPlan(plan) {
  if (!plan) return null;
  const formatted = serializeModel(plan, ARRAY_FIELDS);
  if (plan.dailyBreakdowns) {
    formatted.dailyBreakdowns = plan.dailyBreakdowns.map((b) =>
      serializeModel(b, ['topics'])
    );
  }
  if (plan.dailyLogs) {
    formatted.dailyLogs = plan.dailyLogs.map((l) => serializeModel(l, ['topics']));
  }
  return formatted;
}

export async function listWeeklyPlans() {
  const plans = await prisma.weeklyPlan.findMany({
    include: { dailyBreakdowns: true },
    orderBy: { weekNumber: 'asc' },
  });
  return plans.map(formatWeeklyPlan);
}

export async function getWeeklyPlan(id) {
  const plan = await prisma.weeklyPlan.findUnique({
    where: { id },
    include: { dailyBreakdowns: true, dailyLogs: true },
  });
  return formatWeeklyPlan(plan);
}

export async function createWeeklyPlan(data) {
  const plan = await prisma.weeklyPlan.create({
    data: {
      weekNumber: data.weekNumber,
      startDate: new Date(data.startDate),
      endDate: new Date(data.endDate),
      phase: data.phase,
      focusTopics: stringifyJsonArray(data.focusTopics),
      plannedHours: data.plannedHours,
      completedHours: data.completedHours ?? 0,
      status: data.status ?? 'not_started',
      reflection: data.reflection ?? null,
      dailyBreakdowns: data.dailyBreakdowns?.length
        ? {
            create: data.dailyBreakdowns.map((b) => ({
              day: b.day,
              plannedHours: b.plannedHours ?? 0,
              topics: stringifyJsonArray(b.topics),
              completed: b.completed ?? false,
            })),
          }
        : undefined,
    },
    include: { dailyBreakdowns: true },
  });
  return formatWeeklyPlan(plan);
}

export async function updateWeeklyPlan(id, data) {
  const updateData = {};
  if (data.weekNumber !== undefined) updateData.weekNumber = data.weekNumber;
  if (data.startDate !== undefined) updateData.startDate = new Date(data.startDate);
  if (data.endDate !== undefined) updateData.endDate = new Date(data.endDate);
  if (data.phase !== undefined) updateData.phase = data.phase;
  if (data.focusTopics !== undefined) updateData.focusTopics = stringifyJsonArray(data.focusTopics);
  if (data.plannedHours !== undefined) updateData.plannedHours = data.plannedHours;
  if (data.completedHours !== undefined) updateData.completedHours = data.completedHours;
  if (data.status !== undefined) updateData.status = data.status;
  if (data.reflection !== undefined) updateData.reflection = data.reflection;

  const plan = await prisma.weeklyPlan.update({
    where: { id },
    data: updateData,
    include: { dailyBreakdowns: true, dailyLogs: true },
  });
  return formatWeeklyPlan(plan);
}

export async function markWeekComplete(id, reflection) {
  const plan = await prisma.weeklyPlan.update({
    where: { id },
    data: {
      status: 'completed',
      reflection: reflection ?? undefined,
    },
    include: { dailyBreakdowns: true },
  });
  return formatWeeklyPlan(plan);
}

export async function addDailyBreakdown(weeklyPlanId, breakdown) {
  const item = await prisma.dailyBreakdown.create({
    data: {
      weeklyPlanId,
      day: breakdown.day,
      plannedHours: breakdown.plannedHours ?? 0,
      topics: stringifyJsonArray(breakdown.topics),
      completed: breakdown.completed ?? false,
    },
  });
  return serializeModel(item, ['topics']);
}

export async function updateDailyBreakdown(id, data) {
  const item = await prisma.dailyBreakdown.update({
    where: { id },
    data: {
      day: data.day,
      plannedHours: data.plannedHours,
      topics: data.topics !== undefined ? stringifyJsonArray(data.topics) : undefined,
      completed: data.completed,
    },
  });
  return serializeModel(item, ['topics']);
}
