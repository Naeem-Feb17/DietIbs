import { Temporal } from '@js-temporal/polyfill';

export type ScheduleSettings = {
  wake: string;
  workout: string;
  sleep: string;
  workoutEnabled: boolean;
  workoutMinutes: number;
  zone: string;
};

export type EventKind = 'meal' | 'shake' | 'water' | 'habit' | 'workout';
export type Slot = { id: string; kind: EventKind; at: number; template: string; recovery?: boolean };

export const sampleSchedule: ScheduleSettings = {
  wake: '07:00',
  workout: '17:00',
  sleep: '23:00',
  workoutEnabled: true,
  workoutMinutes: 60,
  zone: 'UTC',
};

const minute = 60_000;
const mealGap = 195 * minute;
const snackGap = 90 * minute;
const timePattern = /^(?:[01]\d|2[0-3]):[0-5]\d$/;

export function validateSchedule(settings: ScheduleSettings): string {
  if (![settings.wake, settings.workout, settings.sleep].every((time) => typeof time === 'string' && timePattern.test(time))) {
    return 'Enter valid times for wake-up, workout, and bedtime.';
  }
  if (typeof settings.workoutEnabled !== 'boolean' || typeof settings.zone !== 'string') {
    return 'Check the workout and time zone settings.';
  }
  try {
    new Intl.DateTimeFormat('en', { timeZone: settings.zone });
  } catch {
    return 'Choose a valid time zone.';
  }
  const wake = clockMinutes(settings.wake);
  const dayLength = (clockMinutes(settings.sleep) - wake + 1440) % 1440;
  if (dayLength < 90) return 'Leave at least 90 minutes between wake-up and bedtime.';
  if (!Number.isInteger(settings.workoutMinutes) || settings.workoutMinutes < 1 || settings.workoutMinutes > 240) {
    return 'Enter a workout duration from 1 to 240 minutes.';
  }
  const workoutOffset = (clockMinutes(settings.workout) - wake + 1440) % 1440;
  if (settings.workoutEnabled && workoutOffset + settings.workoutMinutes > dayLength) {
    return 'Set your workout so it ends before bedtime.';
  }
  return '';
}

function clockMinutes(clock: string): number {
  const [hours, minutes] = clock.split(':').map(Number);
  return hours * 60 + minutes;
}

export function shiftDate(date: string, days: number): string {
  return Temporal.PlainDate.from(date).add({ days }).toString();
}

function instantAt(date: string, clock: string, zone: string): number {
  return Temporal.PlainDate.from(date).toPlainDateTime(clock).toZonedDateTime(zone).epochMilliseconds;
}

function bounds(date: string, settings: ScheduleSettings) {
  const overnight = settings.sleep <= settings.wake;
  const wake = instantAt(date, settings.wake, settings.zone);
  const sleep = instantAt(overnight ? shiftDate(date, 1) : date, settings.sleep, settings.zone);
  return { wake, sleep };
}

export function routineDate(now: number, settings: ScheduleSettings): string {
  const current = Temporal.Instant.fromEpochMilliseconds(now).toZonedDateTimeISO(settings.zone).toPlainDate().toString();
  if (settings.sleep > settings.wake) return current;
  const yesterday = shiftDate(current, -1);
  return now < bounds(yesterday, settings).sleep ? yesterday : current;
}

const meals = ['breakfast', 'shake', 'lunch', 'dinner', 'evening'];
const atLeastApart = (slots: Slot[], at: number, gap: number) => slots.every((slot) => Math.abs(slot.at - at) >= gap);

export function scheduleForDate(date: string, settings: ScheduleSettings): Slot[] {
  const { wake, sleep } = bounds(date, settings);
  const lastMeal = sleep - 60 * minute;
  const workoutDate = settings.workout < settings.wake ? shiftDate(date, 1) : date;
  const start = instantAt(workoutDate, settings.workout, settings.zone);
  const end = start + settings.workoutMinutes * minute;
  const hasWorkout = settings.workoutEnabled && start >= wake && end <= sleep;
  const food: Slot[] = [];
  const conflicts: Slot[] = [];

  for (let at = wake + 30 * minute, index = 0; at <= lastMeal; at += mealGap, index += 1) {
    const template = meals[index] ?? 'evening';
    const slot: Slot = { id: `food-${index}`, at, kind: template === 'shake' ? 'shake' : 'meal', template };
    (hasWorkout && at >= start && at < end ? conflicts : food).push(slot);
  }

  if (conflicts.length && end + 15 * minute <= lastMeal && atLeastApart(food, end + 15 * minute, snackGap)) {
    food.push({ ...conflicts[0], at: end + 15 * minute });
  }

  if (hasWorkout) {
    const before = start - 75 * minute;
    const after = end + 15 * minute;
    if (before >= wake + 15 * minute && before <= lastMeal && atLeastApart(food, before, snackGap)) {
      food.push({ id: 'workout-food', at: before, kind: 'meal', template: 'preWorkout' });
    } else {
      const next = food.filter((slot) => slot.at >= end).sort(byTime)[0];
      if (next && next.at <= end + 45 * minute) {
        if (next.kind === 'shake') Object.assign(next, { kind: 'meal', template: 'recovery' });
        else next.recovery = true;
      } else if (after <= lastMeal && atLeastApart(food, after, snackGap)) {
        food.push({ id: 'workout-food', at: after, kind: 'meal', template: 'recovery' });
      } else if (next) {
        if (next.kind === 'shake') Object.assign(next, { kind: 'meal', template: 'recovery' });
        else next.recovery = true;
      }
    }
  }

  food.sort(byTime);
  const events = [...food];
  if (hasWorkout) events.push({ id: 'workout', at: start, kind: 'workout', template: 'workout' });
  const firstPrompt = wake + 10 * minute;
  if (firstPrompt < sleep && (!hasWorkout || firstPrompt < start || firstPrompt >= end)) {
    events.push({ id: 'habit-caffeine', at: firstPrompt, kind: 'habit', template: 'caffeine' });
  }

  food.forEach((slot, index) => {
    if (slot.template === 'breakfast' || slot.template === 'lunch') {
      const template = slot.template === 'breakfast' ? 'slow' : 'cooked';
      events.push({ id: `habit-${template}`, at: slot.at, kind: 'habit', template });
    }
    if (slot.template === 'lunch') {
      const at = slot.at + 25 * minute;
      if (at < sleep && (!hasWorkout || at < start || at >= end)) {
        events.push({ id: 'habit-walk', at, kind: 'habit', template: 'walk' });
      }
    }
    const at = slot.at + 65 * minute;
    const next = food[index + 1]?.at ?? sleep;
    if (index % 2 === 0 && at <= next - 25 * minute && (!hasWorkout || at < start || at >= end)) {
      events.push({ id: `water-${slot.id}`, at, kind: 'water', template: 'water' });
    }
  });
  return events.sort(byTime);
}

function byTime(a: Slot, b: Slot) {
  return a.at - b.at;
}

export function clockLabel(at: number, zone: string): string {
  return new Intl.DateTimeFormat('en-US', { timeZone: zone, hour: 'numeric', minute: '2-digit' }).format(at);
}

export function calendarLabel(date: string, format: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', ...format }).format(new Date(`${date}T12:00:00Z`));
}
