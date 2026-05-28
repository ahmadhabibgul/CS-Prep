export const WEEKLY_HOUR_GOAL_MIN = 12;
export const WEEKLY_HOUR_GOAL_MAX = 18;

export function getWeekBounds(date = new Date()) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  const start = new Date(d.setDate(diff));
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  end.setHours(23, 59, 59, 999);
  return { start, end };
}

export function isDateInRange(date, start, end) {
  const t = new Date(date).getTime();
  return t >= new Date(start).getTime() && t <= new Date(end).getTime();
}

export function toDateOnly(date) {
  const d = new Date(date);
  d.setHours(12, 0, 0, 0);
  return d;
}
