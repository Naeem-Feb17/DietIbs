import { sampleSchedule } from '../shared/schedule.ts';
import type { ScheduleSettings } from '../shared/schedule.ts';

export type Symptom = 'All Good' | 'Bloating' | 'Cramps';
export type FoodLog = {
  title: string; foodKey: string; calories: number; protein: number; at: number;
  timing: 'Before workout' | 'After workout' | 'Rest day';
  workoutOffset?: number;
  label?: string;
  kind?: 'meal' | 'shake';
  symptom?: Symptom;
};
export type DayLog = {
  foods: Record<string, FoodLog>;
  completed: Record<string, boolean>;
  flare: boolean;
  flareCheckIn: boolean;
  recipe: string;
};
export type Settings = ScheduleSettings & { calorieGoal: number; proteinGoal: number };
export type SavedPush = { token: string; enabled: boolean };
export type State = { settings: Settings; days: Record<string, DayLog>; push?: SavedPush };

export const defaultDay: DayLog = { foods: {}, completed: {}, flare: false, flareCheckIn: false, recipe: 'banana-peanut' };
export const currentZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
export const defaultSettings: Settings = { ...sampleSchedule, zone: currentZone(), calorieGoal: 2300, proteinGoal: 100 };

type StoredItem = { key: string; value: unknown };
const channel = typeof BroadcastChannel === 'undefined' ? undefined : new BroadcastChannel('stillwell-changes');
let database: Promise<IDBDatabase> | undefined;

function openDatabase() {
  database ??= new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open('stillwell', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('entries', { keyPath: 'key' });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  return database;
}

export async function readState(): Promise<State> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const request = db.transaction('entries').objectStore('entries').getAll();
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const entries = request.result as StoredItem[];
      const settings = entries.find((entry) => entry.key === 'settings')?.value as Settings | undefined;
      const push = entries.find((entry) => entry.key === 'push')?.value as SavedPush | undefined;
      const days = Object.fromEntries(entries.filter((entry) => entry.key.startsWith('day:'))
        .map((entry) => [entry.key.slice(4), entry.value as DayLog]));
      resolve({ settings: { ...defaultSettings, ...settings, zone: currentZone() }, days, push });
    };
  });
}

async function updateEntry<T>(key: string, change: (value: T | undefined) => T | undefined) {
  const db = await openDatabase();
  return new Promise<void>((resolve, reject) => {
    const transaction = db.transaction('entries', 'readwrite');
    const store = transaction.objectStore('entries');
    const request = store.get(key);
    request.onsuccess = () => {
      const value = change((request.result as StoredItem | undefined)?.value as T | undefined);
      if (value === undefined) store.delete(key);
      else store.put({ key, value });
    };
    transaction.oncomplete = () => {
      channel?.postMessage('changed');
      resolve();
    };
    transaction.onabort = () => reject(transaction.error);
    transaction.onerror = () => reject(transaction.error);
  });
}

export const updateDay = (date: string, updater: (day: DayLog) => DayLog) =>
  updateEntry<DayLog>(`day:${date}`, (value) => updater(value ?? defaultDay));

export const saveSettings = (settings: Settings) => updateEntry<Settings>('settings', () => settings);
export const savePush = (push: SavedPush | undefined) => updateEntry<SavedPush>('push', () => push);

export function watchStorage(listener: () => void) {
  channel?.addEventListener('message', listener);
  return () => channel?.removeEventListener('message', listener);
}
