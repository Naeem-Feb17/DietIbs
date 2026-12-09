import type { ScheduleSettings } from '../shared/schedule.ts';
import type { ReminderProfile } from '../shared/reminders.ts';
import type { SavedPush } from './storage.ts';

export function canPush() {
  return window.isSecureContext && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
}

export function appleHomeScreenRequired() {
  const appleMobile = /iPhone|iPod|iPad/.test(navigator.userAgent)
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  return appleMobile && !matchMedia('(display-mode: standalone)').matches;
}

async function api<T>(path: string, options: RequestInit): Promise<T> {
  const response = await fetch(`/api/push/${path}`, { ...options, credentials: 'same-origin' });
  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));
    throw new Error(payload.error ?? 'Could not reach the notification service.');
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

function decodeKey(key: string) {
  const padded = key.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - key.length % 4) % 4);
  return Uint8Array.from(atob(padded), (char) => char.charCodeAt(0));
}

function createToken() {
  return Array.from(crypto.getRandomValues(new Uint8Array(32)), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

export function reminderSchedule(settings: ScheduleSettings): ScheduleSettings {
  const { wake, workout, sleep, workoutEnabled, workoutMinutes, zone } = settings;
  return { wake, workout, sleep, workoutEnabled, workoutMinutes, zone };
}

export async function enablePush(current: SavedPush | undefined, profile: ReminderProfile): Promise<SavedPush> {
  if (!canPush()) throw new Error('Device notifications are unavailable in this browser.');
  const permission = await Notification.requestPermission();
  if (permission !== 'granted') throw new Error('Allow notifications in your browser’s site settings, then try again.');
  const { publicKey } = await api<{ publicKey: string }>('config', {});
  await navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' });
  const registration = await navigator.serviceWorker.ready;
  let subscription = await registration.pushManager.getSubscription();
  if (subscription && !current) {
    await subscription.unsubscribe();
    subscription = null;
  }
  const created = !subscription;
  subscription ??= await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: decodeKey(publicKey) });
  const saved = { token: current?.token ?? createToken(), enabled: true };
  try {
    await sendProfile(saved.token, subscription, profile);
  } catch (error) {
    if (created) await subscription.unsubscribe();
    throw error;
  }
  return saved;
}

export async function updatePush(saved: SavedPush, profile: ReminderProfile) {
  if (!canPush() || Notification.permission !== 'granted') throw new Error('Browser notification permission changed.');
  const registration = await navigator.serviceWorker.getRegistration('/');
  const subscription = await registration?.pushManager.getSubscription();
  if (!subscription) throw new Error('Reconnect this device from Settings to resume notifications.');
  await sendProfile(saved.token, subscription, profile);
}

function sendProfile(token: string, subscription: PushSubscription, profile: ReminderProfile) {
  return api<void>('subscription', {
    method: 'PUT',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ subscription: subscription.toJSON(), ...profile }),
  });
}

export async function disablePush(saved: SavedPush) {
  const unsubscribe = async () => {
    if (!('serviceWorker' in navigator)) return;
    const registration = await navigator.serviceWorker.getRegistration('/');
    await (await registration?.pushManager.getSubscription())?.unsubscribe();
  };
  const removeServer = () => api<void>('subscription', { method: 'DELETE', headers: { Authorization: `Bearer ${saved.token}` } });
  const [server, browser] = await Promise.allSettled([removeServer(), unsubscribe()]);
  if (server.status === 'rejected' || browser.status === 'rejected') {
    throw new Error('Stillwell will finish turning reminders off when this device reconnects.');
  }
}

export async function testPush(token: string) {
  return api<void>('test', { method: 'POST', headers: { Authorization: `Bearer ${token}` } });
}
