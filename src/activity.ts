export function dayKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function daysBefore(date: Date, days: number) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() - days);
}

export function getActivityWeek(today: Date, activityDays: string[]) {
  const active = new Set(activityDays);
  const week = Array.from({ length: 7 }, (_, index) => {
    const date = daysBefore(today, 6 - index);
    return { date, active: active.has(dayKey(date)), isToday: index === 6 };
  });

  let offset = week[6].active ? 0 : 1;
  const start = offset;
  while (active.has(dayKey(daysBefore(today, offset)))) offset++;

  return { week, streak: offset - start, trainedToday: week[6].active };
}

export function longestStreak(activityDays: string[]) {
  let longest = 0, current = 0, previous = -Infinity;
  for (const day of [...new Set(activityDays)].sort()) {
    const time = Date.parse(`${day}T00:00:00Z`);
    if (!Number.isFinite(time)) continue;
    current = time - previous === 86_400_000 ? current + 1 : 1;
    longest = Math.max(longest, current);
    previous = time;
  }
  return longest;
}
