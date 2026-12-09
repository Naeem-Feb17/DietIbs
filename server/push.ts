import { createHash } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import webpush from 'web-push';
import type { PushSubscription, RequestOptions } from 'web-push';
import type { ReminderProfile } from '../shared/reminders.ts';
import { dueReminders, reminderWindow, routineMessage } from '../shared/reminders.ts';

type Device = {
  id: string; subscription: string; profile: string; enabled_at: number; test_at: number;
};
type Delivery = { attempts: number; next_at: number; status: string };
type Keys = ReturnType<typeof webpush.generateVAPIDKeys>;
type PushStatus = 'sent' | 'retry' | 'expired' | 'failed';
type Sender = (subscription: PushSubscription, payload: string, options: RequestOptions) => Promise<unknown>;
const second = 1_000;

export class PushService {
  readonly db: DatabaseSync;
  readonly publicKey: string;
  private readonly options: RequestOptions;
  private readonly send: Sender;
  private busy = false;

  constructor(path: string, subject: string, send: Sender = webpush.sendNotification.bind(webpush)) {
    this.db = new DatabaseSync(path);
    this.db.exec(`
      PRAGMA journal_mode = WAL;
      PRAGMA foreign_keys = ON;
      CREATE TABLE IF NOT EXISTS metadata (key TEXT PRIMARY KEY, value TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS devices (
        id TEXT PRIMARY KEY, endpoint TEXT NOT NULL UNIQUE, subscription TEXT NOT NULL,
        profile TEXT NOT NULL, enabled_at INTEGER NOT NULL, test_at INTEGER NOT NULL DEFAULT 0
      );
      CREATE TABLE IF NOT EXISTS deliveries (
        device TEXT NOT NULL REFERENCES devices(id) ON DELETE CASCADE, due INTEGER NOT NULL,
        attempts INTEGER NOT NULL, next_at INTEGER NOT NULL, status TEXT NOT NULL,
        PRIMARY KEY (device, due)
      );
    `);
    const existing = this.db.prepare("SELECT value FROM metadata WHERE key = 'vapid'").get() as { value: string } | undefined;
    const keys: Keys = existing ? JSON.parse(existing.value) : webpush.generateVAPIDKeys();
    if (!existing) this.db.prepare("INSERT INTO metadata VALUES ('vapid', ?)").run(JSON.stringify(keys));
    this.publicKey = keys.publicKey;
    this.options = {
      vapidDetails: { subject, ...keys },
      timeout: 8 * second,
      proxy: process.env.HTTPS_PROXY || process.env.https_proxy,
    };
    this.send = send;
  }

  upsert(token: string, subscription: PushSubscription, profile: ReminderProfile, now = Date.now()) {
    const id = deviceId(token);
    const owner = this.db.prepare('SELECT id FROM devices WHERE endpoint = ?').get(subscription.endpoint);
    if (owner && owner.id !== id) return false;
    const previous = this.db.prepare('SELECT * FROM devices WHERE id = ?').get(id) as Device | undefined;
    const sameSchedule = previous && JSON.stringify(JSON.parse(previous.profile).schedule) === JSON.stringify(profile.schedule);
    this.db.prepare(`
      INSERT INTO devices (id, endpoint, subscription, profile, enabled_at) VALUES (?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET endpoint = excluded.endpoint, subscription = excluded.subscription,
        profile = excluded.profile, enabled_at = excluded.enabled_at
    `).run(id, subscription.endpoint, JSON.stringify(subscription), JSON.stringify(profile), sameSchedule ? previous.enabled_at : now);
    return true;
  }

  remove(token: string) {
    this.db.prepare('DELETE FROM devices WHERE id = ?').run(deviceId(token));
  }

  async test(token: string, now = Date.now()): Promise<PushStatus | 'missing' | 'limited'> {
    const id = deviceId(token);
    const device = this.db.prepare('SELECT * FROM devices WHERE id = ?').get(id) as Device | undefined;
    if (!device) return 'missing';
    if (device.test_at > now - 30 * second) return 'limited';
    this.db.prepare('UPDATE devices SET test_at = ? WHERE id = ?').run(now, id);
    return this.deliver(device, 'Your Stillwell reminders are ready.', 'stillwell-test', 60);
  }

  async tick(now = Date.now()) {
    if (this.busy) return;
    this.busy = true;
    try {
      this.db.prepare('DELETE FROM deliveries WHERE due < ?').run(now - 7 * 24 * 60 * 60 * second);
      const devices = this.db.prepare('SELECT * FROM devices').all() as unknown as Device[];
      for (const device of devices) {
        const profile: ReminderProfile = JSON.parse(device.profile);
        for (const due of dueReminders(profile, now, device.enabled_at)) {
          const previous = this.db.prepare('SELECT * FROM deliveries WHERE device = ? AND due = ?')
            .get(device.id, due) as Delivery | undefined;
          if (previous && (previous.status !== 'retry' || previous.next_at > now || previous.attempts >= 3)) continue;
          const remaining = Math.ceil((due + reminderWindow - now) / second);
          const outcome = await this.deliver(device, routineMessage, `stillwell-${due}`, remaining);
          if (outcome === 'expired') break;
          const active = this.db.prepare('SELECT 1 FROM devices WHERE id = ?').get(device.id);
          if (!active) break;
          this.db.prepare(`
            INSERT INTO deliveries VALUES (?, ?, ?, ?, ?)
            ON CONFLICT(device, due) DO UPDATE SET attempts = excluded.attempts, next_at = excluded.next_at, status = excluded.status
          `).run(device.id, due, (previous?.attempts ?? 0) + 1, now + 60 * second, outcome);
        }
      }
    } finally {
      this.busy = false;
    }
  }

  private async deliver(device: Device, body: string, tag: string, TTL: number): Promise<PushStatus> {
    try {
      await this.send(JSON.parse(device.subscription), JSON.stringify({ title: 'Stillwell', body, tag }), { ...this.options, TTL });
      return 'sent';
    } catch (error) {
      const status = (error as { statusCode?: number }).statusCode;
      if (status === 404 || status === 410) {
        const subscription: PushSubscription = JSON.parse(device.subscription);
        this.db.prepare('DELETE FROM devices WHERE id = ? AND endpoint = ?').run(device.id, subscription.endpoint);
        return 'expired';
      }
      return status === undefined || status === 429 || status >= 500 ? 'retry' : 'failed';
    }
  }
}

const deviceId = (token: string) => createHash('sha256').update(token).digest('hex');
