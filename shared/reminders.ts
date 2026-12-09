import { routineDate, scheduleForDate, shiftDate } from './schedule.ts';
import type { ScheduleSettings } from './schedule.ts';

export type CompletedDay = { date: string; slots: string[] };
export type ReminderProfile = { schedule: ScheduleSettings; completed: CompletedDay[] };

export const reminderWindow = 5 * 60_000;
export const routineMessage = 'Open Stillwell to see what’s due.';

export function dueReminders(profile: ReminderProfile, now: number, enabledAt: number) {
  const { schedule, completed } = profile;
  const date = routineDate(now, schedule);
  const from = Math.max(now - reminderWindow, enabledAt);
  const due = new Set<number>();
  for (const day of [shiftDate(date, -1), date]) {
    const checked = new Set(completed.find((item) => item.date === day)?.slots ?? []);
    for (const slot of scheduleForDate(day, schedule)) {
      if (slot.at > from && slot.at <= now && !checked.has(slot.id)) due.add(slot.at);
    }
  }
  return [...due].sort((first, second) => first - second);
}
