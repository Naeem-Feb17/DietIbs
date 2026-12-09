import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const base = process.env.STILLWELL_TEST_URL ?? 'http://localhost:3000';
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH ?? '/usr/bin/chromium',
  headless: true,
  args: ['--no-sandbox'],
});
try {
  const context = await browser.newContext({ permissions: ['notifications'] });
  const app = await context.newPage();
  await app.goto(`${base}/#settings`);
  const workerReady = context.waitForEvent('serviceworker');
  await app.evaluate(async () => {
    await navigator.serviceWorker.register('/sw.js');
    await navigator.serviceWorker.ready;
  });
  const worker = await workerReady;
  await app.close();

  const notification = await worker.evaluate(async () => {
    const push = new Event('push');
    let delivery;
    push.data = { json: () => ({ title: 'Stillwell', body: 'Open Stillwell to see what’s due.', tag: 'worker-test' }) };
    push.waitUntil = (promise) => { delivery = promise; };
    self.dispatchEvent(push);
    await delivery;
    const [notification] = await self.registration.getNotifications({ tag: 'worker-test' });
    const result = { title: notification.title, body: notification.body, tag: notification.tag };
    notification.close();
    return result;
  });
  assert.deepEqual(notification, { title: 'Stillwell', body: 'Open Stillwell to see what’s due.', tag: 'worker-test' });

  const destination = await worker.evaluate(async () => {
    const open = self.clients.openWindow;
    let destination;
    self.clients.openWindow = (url) => { destination = url; return Promise.resolve(null); };
    try {
      let navigation;
      const click = new Event('notificationclick');
      click.waitUntil = (value) => { navigation = value; };
      click.notification = { close() {} };
      self.dispatchEvent(click);
      await navigation;
      return destination;
    } finally {
      self.clients.openWindow = open;
    }
  });
  assert.equal(destination, new URL('/#timeline', base).href);
  console.log('The service worker displayed a simulated push with the app tab closed and routed the notification click to the timeline.');
} finally {
  await browser.close();
}
