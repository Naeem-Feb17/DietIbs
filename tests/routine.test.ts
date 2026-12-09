import assert from 'node:assert/strict';
import { test } from 'node:test';
import { clockLabel, routineDate, sampleSchedule, scheduleForDate, validateSchedule } from '../shared/schedule.ts';
import { dueReminders } from '../shared/reminders.ts';
import { PushService } from '../server/push.ts';
import { validSubscription } from '../server/subscription.ts';

const day = '2026-12-08';
const at = (time: string) => Date.parse(`2026-12-08T${time}:00Z`);
const find = (settings: typeof sampleSchedule, id: string) => scheduleForDate(day, settings).find((slot) => slot.id === id);

test('sample meals leave room for the 75-minute snack and a moved dinner', () => {
  assert.equal(find(sampleSchedule, 'food-0')?.at, at('07:30'));
  assert.equal(find(sampleSchedule, 'food-1')?.at, at('10:45'));
  assert.equal(find(sampleSchedule, 'workout-food')?.at, at('15:45'));
  assert.equal(find(sampleSchedule, 'food-3')?.at, at('18:15'));
  const generated = scheduleForDate(day, sampleSchedule);
  assert.ok(generated.every((slot, index) => !index || generated[index - 1].at <= slot.at));
  assert.ok(generated.some((slot) => slot.kind === 'water'));
  assert.ok(generated.every((slot) => slot.at < at('17:00') || slot.at >= at('18:00') || slot.kind === 'workout'));
});

test('workout edge cases use recovery when possible and preserve bedtime spacing', () => {
  const early = { ...sampleSchedule, workout: '07:00' };
  assert.equal(find(early, 'food-0')?.at, at('08:15'));
  assert.equal(find(early, 'food-0')?.recovery, true);
  assert.equal(find(early, 'workout-food'), undefined);
  const late = { ...sampleSchedule, workout: '21:00' };
  assert.equal(find(late, 'workout-food'), undefined);
  const rest = { ...sampleSchedule, workoutEnabled: false };
  assert.equal(find(rest, 'workout'), undefined);
  assert.equal(find(rest, 'food-3')?.at, at('17:15'));
  assert.match(validateSchedule({ ...sampleSchedule, workout: '22:47' }), /before bedtime/);
});

test('overnight events belong to their wake-up date and spring-forward keeps elapsed spacing', () => {
  const overnight = { ...sampleSchedule, wake: '18:00', workout: '00:15', sleep: '03:00' };
  assert.equal(validateSchedule(overnight), '');
  assert.equal(find(overnight, 'workout')?.at, Date.parse('2026-12-09T00:15:00Z'));
  assert.equal(routineDate(Date.parse('2026-12-09T02:00:00Z'), overnight), day);
  assert.equal(routineDate(Date.parse('2026-12-09T03:00:00Z'), overnight), '2026-12-09');

  const dst = { ...sampleSchedule, wake: '01:00', sleep: '08:30', workoutEnabled: false, zone: 'America/New_York' };
  const slots = scheduleForDate('2026-03-08', dst);
  const first = slots.find((slot) => slot.id === 'food-0')!;
  const second = slots.find((slot) => slot.id === 'food-1')!;
  assert.equal(clockLabel(first.at, dst.zone), '1:30 AM');
  assert.equal(clockLabel(second.at, dst.zone), '5:45 AM');
  assert.equal(second.at - first.at, 195 * 60_000);
});

test('due reminders group coincident events, respect completion, and ignore stale times', () => {
  const now = at('07:31');
  const schedule = sampleSchedule;
  assert.deepEqual(dueReminders({ schedule, completed: [] }, now, 0), [at('07:30')]);
  assert.deepEqual(dueReminders({ schedule, completed: [{ date: day, slots: ['food-0', 'habit-slow'] }] }, now, 0), []);
  assert.deepEqual(dueReminders({ schedule, completed: [] }, now, now), []);
  assert.deepEqual(dueReminders({ schedule, completed: [] }, at('07:36'), 0), []);
});

const subscription = { endpoint: 'https://fcm.googleapis.com/fcm/send/test', keys: { auth: 'test', p256dh: 'test' } };
const profile = { schedule: sampleSchedule, completed: [] };

test('validates the Chromium push route without accepting unrelated destinations', () => {
  const keys = { auth: 'a'.repeat(22), p256dh: 'a'.repeat(87) };
  assert.equal(validSubscription({ endpoint: 'https://jmt17.google.com/fcm/send/test', keys }), true);
  assert.equal(validSubscription({ endpoint: 'https://jmt17.google.com/wp/test', keys }), true);
  assert.equal(validSubscription({ endpoint: 'https://jmt17.google.com/other', keys }), false);
  assert.equal(validSubscription({ endpoint: 'https://example.com/fcm/send/test', keys }), false);
});

test('delivery retries transient failures and deduplicates successful sends', async () => {
  const payloads: string[] = [];
  const push = new PushService(':memory:', 'https://example.com', async (_subscription, payload, options) => {
    assert.ok((options.TTL ?? 0) >= 0 && (options.TTL ?? 0) <= 300);
    payloads.push(payload);
    if (payloads.length === 1) throw { statusCode: 503 };
  });
  assert.ok(push.upsert('test-token', subscription, profile, at('07:20')));
  await push.tick(at('07:30'));
  await push.tick(at('07:30') + 30_000);
  assert.equal(payloads.length, 1);
  await push.tick(at('07:31'));
  await push.tick(at('07:32'));
  assert.equal(payloads.length, 2);
  assert.deepEqual(JSON.parse(payloads[1]), { title: 'Stillwell', body: 'Open Stillwell to see what’s due.', tag: `stillwell-${at('07:30')}` });
  push.remove('test-token');
  assert.equal(await push.test('test-token', at('07:32')), 'missing');
  push.db.close();
});

test('device test, throttle, and expiration have distinct outcomes', async () => {
  let calls = 0;
  const push = new PushService(':memory:', 'https://example.com', async () => {
    calls += 1;
    if (calls > 1) throw { statusCode: 410 };
  });
  assert.equal(push.upsert('first', subscription, profile, at('07:20')), true);
  assert.equal(push.upsert('second', subscription, profile, at('07:20')), false);
  assert.equal(await push.test('first', at('07:20')), 'sent');
  assert.equal(await push.test('first', at('07:20') + 1_000), 'limited');
  assert.equal(await push.test('first', at('07:21')), 'expired');
  assert.equal(await push.test('first', at('07:22')), 'missing');
  push.db.close();
});
