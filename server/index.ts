import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { PushService } from './push.ts';
import { validateSchedule } from '../shared/schedule.ts';
import type { ScheduleSettings } from '../shared/schedule.ts';
import type { CompletedDay } from '../shared/reminders.ts';
import { validSubscription } from './subscription.ts';

const app = express();
const data = resolve(process.env.STILLWELL_DATA_DIR ?? '.stillwell');
mkdirSync(data, { mode: 0o700, recursive: true });
const port = Number(process.env.PORT ?? '3000');
const publicOrigin = process.env.STILLWELL_ORIGIN;
const push = new PushService(resolve(data, 'push.sqlite'), process.env.STILLWELL_VAPID_SUBJECT ?? publicOrigin ?? 'mailto:notifications@localhost');
app.disable('x-powered-by');

app.use('/api', express.json({ limit: '12kb' }), (req: Request, res: Response, next: NextFunction) => {
  res.set('Cache-Control', 'no-store');
  const origin = req.get('Origin');
  const host = req.get('host');
  const localOrigin = ['localhost', '127.0.0.1', '[::1]'].some((hostname) => host === `${hostname}:${port}`)
    ? `http://${host}`
    : undefined;
  const sameOrigin = origin && (origin === publicOrigin || origin === localOrigin || (!publicOrigin && origin === `https://${host}`));
  if (req.method !== 'GET' && (!sameOrigin || req.get('Sec-Fetch-Site') === 'cross-site')) {
    res.status(403).json({ error: 'Open Stillwell from its own address to change notifications.' });
    return;
  }
  next();
});

app.get('/api/push/config', (_req, res) => res.json({ publicKey: push.publicKey }));

app.put('/api/push/subscription', (req, res) => {
  const token = readToken(req);
  const { subscription, schedule: input, completed } = req.body ?? {};
  const schedule = readSchedule(input);
  if (!token || !validSubscription(subscription) || !schedule || !validCompleted(completed)) {
    res.status(400).json({ error: 'Check your schedule and use a supported browser to enable notifications.' });
    return;
  }
  if (!push.upsert(token, subscription, { schedule, completed })) {
    res.status(409).json({ error: 'This browser already has a subscription. Turn notifications off and try again.' });
    return;
  }
  res.status(204).end();
});

app.delete('/api/push/subscription', (req, res) => {
  const token = readToken(req);
  if (!token) {
    res.status(401).end();
    return;
  }
  push.remove(token);
  res.status(204).end();
});

app.post('/api/push/test', async (req, res) => {
  const token = readToken(req);
  if (!token) {
    res.status(401).end();
    return;
  }
  const result = await push.test(token);
  if (result === 'sent') {
    res.status(204).end();
    return;
  }
  if (result === 'limited') {
    res.status(429).json({ error: 'Wait 30 seconds between test notifications.' });
    return;
  }
  if (result === 'expired' || result === 'missing') {
    res.status(410).json({ error: 'This subscription expired. Turn notifications off and back on.' });
    return;
  }
  res.status(503).json({ error: 'The push service could not accept the test. Try again in a moment.' });
});

app.use('/api', (_req, res) => res.status(404).json({ error: 'Unknown notification action.' }));
app.use((_error: unknown, _req: Request, res: Response, _next: NextFunction) => {
  res.status(400).json({ error: 'The request could not be processed.' });
});

if (process.argv.includes('--dev')) {
  const { createServer } = await import('vite');
  const vite = await createServer({ server: { middlewareMode: true, allowedHosts: publicOrigin ? [new URL(publicOrigin).hostname] : [] } });
  app.use(vite.middlewares);
} else {
  app.use(express.static('dist', {
    setHeaders(res, path) {
      if (path.endsWith('sw.js') || path.endsWith('index.html')) res.set('Cache-Control', 'no-cache');
    },
  }));
  app.get('/', (_req, res) => res.sendFile(resolve('dist/index.html')));
}

const runDue = () => void push.tick().catch(() => console.error('Reminder scheduler could not finish this check.'));
const scheduler = setInterval(runDue, 30_000);
const server = app.listen(port, process.env.HOST ?? '0.0.0.0', () => {
  console.log(`Stillwell is listening on port ${port}`);
  runDue();
});

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, () => {
    clearInterval(scheduler);
    server.close(() => process.exit(0));
  });
}

function readToken(req: Request) {
  return /^Bearer ([0-9a-f]{64})$/.exec(req.get('Authorization') ?? '')?.[1];
}

function readSchedule(input: ScheduleSettings | null): ScheduleSettings | undefined {
  if (!input || typeof input !== 'object') return;
  const { wake, workout, sleep, workoutEnabled, workoutMinutes, zone } = input;
  const settings = { wake, workout, sleep, workoutEnabled, workoutMinutes, zone };
  if (!validateSchedule(settings)) return settings;
}

function validCompleted(input: unknown): input is CompletedDay[] {
  return Array.isArray(input) && input.length <= 3 && input.every((day) => day
    && typeof day.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(day.date) && Array.isArray(day.slots)
    && day.slots.length <= 36 && day.slots.every((id: unknown) => typeof id === 'string' && /^[a-z0-9-]{1,30}$/.test(id)));
}
