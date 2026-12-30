import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BookOpen, CalendarDays, CheckCheck, Leaf, Settings2, Sun } from 'lucide-react';
import type { Slot } from '../shared/schedule.ts';
import { routineDate, scheduleForDate, shiftDate } from '../shared/schedule.ts';
import type { ReminderProfile } from '../shared/reminders.ts';
import { Dashboard, eventPresentation } from './Dashboard.tsx';
import { GroomingGuide, MovementGuide } from './CareGuides.tsx';
import { DailyRoutine } from './FoodGuides.tsx';
import { OriginalNotes } from './OriginalNotes.tsx';
import { RecipeLibrary } from './RecipeLibrary.tsx';
import { SkinCare } from './SkinCare.tsx';
import { HabitsView, SectionNavigation, SettingsView } from './Tabs.tsx';
import type { DayLog, FoodLog, Settings, State, Symptom } from './storage.ts';
import { currentZone, defaultDay, defaultSettings, readState, savePush, saveSettings, updateDay, watchStorage } from './storage.ts';
import { appleHomeScreenRequired, canPush, disablePush, enablePush, reminderSchedule, testPush, updatePush } from './push.ts';
import '@fontsource-variable/dm-sans';
import '@fontsource/dm-serif-display/400.css';
import './styles.css';

const tabs = [
  { id: 'timeline', label: 'Today’s Timeline', mobile: 'Timeline', icon: CalendarDays },
  { id: 'shakes', label: 'Recipes', mobile: 'Recipes', icon: BookOpen },
  { id: 'habits', label: 'Do’s & Don’ts', mobile: 'Habits', icon: CheckCheck },
  { id: 'skin-care', label: 'Skin care', mobile: 'Skin care', icon: Sun },
  { id: 'settings', label: 'Settings', mobile: 'Settings', icon: Settings2 },
] as const;
type Tab = typeof tabs[number]['id'];

const subviews = {
  'saved-recipes': 'shakes',
  groceries: 'shakes',
  'food-references': 'shakes',
  'daily-routine': 'habits',
  movement: 'habits',
  'original-notes': 'habits',
  grooming: 'skin-care',
} as const satisfies Record<string, Tab>;
type Subview = keyof typeof subviews;
type View = Tab | Subview;

const habitSections = [
  { id: 'habits', label: 'Checklist' },
  { id: 'daily-routine', label: 'Daily routine' },
  { id: 'movement', label: 'Movement' },
  { id: 'original-notes', label: 'Original notes' },
] as const;

const careSections = [
  { id: 'skin-care', label: 'Skin care' },
  { id: 'grooming', label: 'Grooming' },
] as const;

function isSubview(view: string): view is Subview {
  return Object.hasOwn(subviews, view);
}

function currentView(): View {
  const hash = location.hash.slice(1);
  if (isSubview(hash)) return hash;
  return tabs.find((tab) => tab.id === hash)?.id ?? 'timeline';
}

function useClock() {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const sync = () => setNow(Date.now());
    const timer = setInterval(sync, 5_000);
    window.addEventListener('focus', sync);
    document.addEventListener('visibilitychange', sync);
    return () => {
      clearInterval(timer);
      window.removeEventListener('focus', sync);
      document.removeEventListener('visibilitychange', sync);
    };
  }, []);
  return now;
}

function isComplete(day: DayLog, id: string) {
  return Boolean(day.foods[id] || day.completed[id]);
}

function tracked(day?: DayLog) {
  return day && (day.flareCheckIn || Object.keys(day.foods).length > 0);
}

function trackingStreak(date: string, days: State['days']) {
  let current = tracked(days[date]) ? date : shiftDate(date, -1);
  let count = 0;
  while (tracked(days[current])) {
    count += 1;
    current = shiftDate(current, -1);
  }
  return count;
}

function makeEntries(slots: Slot[], day: DayLog, duration: number) {
  const workout = slots.find((slot) => slot.kind === 'workout');
  const entries = slots.map((slot) => eventPresentation(slot, day, workout, duration));
  for (const [id, food] of Object.entries(day.foods)) {
    if (!entries.some((entry) => entry.id === id)) {
      entries.push({ id, kind: food.kind ?? 'meal', at: food.at, template: 'past', food, label: food.label ?? 'Logged meal', title: food.title, description: 'Meal recorded' });
    }
  }
  return entries.sort((a, b) => a.at - b.at);
}

function App() {
  const [view, setView] = useState<View>(currentView);
  const tab = isSubview(view) ? subviews[view] : view;
  const [state, setState] = useState<State>({ settings: defaultSettings, days: {} });
  const [storageError, setStorageError] = useState(false);
  const [pushMessage, setPushMessage] = useState('');
  const [pushBusy, setPushBusy] = useState(false);
  const [toast, setToast] = useState('');
  const syncQueue = useRef(Promise.resolve());
  const latestSync = useRef('');
  const now = useClock();
  const settings = { ...state.settings, zone: currentZone() };
  const date = routineDate(now, settings);
  const day = state.days[date] ?? defaultDay;
  const slots = scheduleForDate(date, settings);
  const entries = makeEntries(slots, day, settings.workoutMinutes);
  const nextEvent = entries.find((entry) => entry.at >= now - 5 * 60_000 && !isComplete(day, entry.id));
  const tomorrow = shiftDate(date, 1);
  const nextDay = state.days[tomorrow] ?? defaultDay;
  const tomorrowEvent = nextEvent ? undefined : makeEntries(scheduleForDate(tomorrow, settings), nextDay, settings.workoutMinutes)
    .find((entry) => !isComplete(nextDay, entry.id));
  const next = nextEvent ? { event: nextEvent, tomorrow: false } : tomorrowEvent ? { event: tomorrowEvent, tomorrow: true } : undefined;
  const pushProfile: ReminderProfile = {
    schedule: reminderSchedule(settings),
    completed: [shiftDate(date, -1), date, tomorrow].flatMap((date) => {
      const existing = state.days[date];
      if (!existing) return [];
      const slots = [...new Set([...Object.keys(existing.foods), ...Object.keys(existing.completed).filter((id) => existing.completed[id])])];
      return slots.length ? [{ date, slots }] : [];
    }),
  };
  const profileJson = JSON.stringify(pushProfile);

  async function refresh() {
    try {
      setState(await readState());
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }

  useEffect(() => {
    void refresh();
    const unwatch = watchStorage(() => { void refresh(); });
    const readView = () => setView(currentView());
    window.addEventListener('hashchange', readView);
    return () => {
      unwatch();
      window.removeEventListener('hashchange', readView);
    };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timeout = setTimeout(() => setToast(''), 3600);
    return () => clearTimeout(timeout);
  }, [toast]);

  useEffect(() => {
    const saved = state.push;
    if (!saved || pushBusy) return;
    const signature = saved.token + profileJson;
    let active = true;
    function queueSync() {
      if (!saved || !navigator.onLine) return;
      const subscription = saved;
      syncQueue.current = syncQueue.current.then(async () => {
        if (!active || (subscription.enabled && latestSync.current === signature)) return;
        try {
          if (subscription.enabled) {
            await updatePush(subscription, JSON.parse(profileJson));
            latestSync.current = signature;
          } else {
            await disablePush(subscription);
            await savePush(undefined);
            await refresh();
          }
        } catch (error) {
          if (active) setPushMessage(message(error));
        }
      });
    }
    queueSync();
    const interval = setInterval(queueSync, 45_000);
    window.addEventListener('online', queueSync);
    return () => {
      active = false;
      clearInterval(interval);
      window.removeEventListener('online', queueSync);
    };
  }, [state.push?.token, state.push?.enabled, profileJson, pushBusy]);

  function go(destination: View) {
    if (view === destination) return;
    setView(destination);
    location.hash = destination;
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function update(change: (previous: DayLog) => DayLog, confirmation?: string) {
    void updateDay(date, change).then(async () => {
      await refresh();
      if (confirmation) setToast(confirmation);
    }).catch(() => setStorageError(true));
  }

  function check(id: string) {
    update((previous) => ({ ...previous, completed: { ...previous.completed, [id]: !previous.completed[id] } }));
  }

  function log(id: string, food: FoodLog) {
    const { title, foodKey, calories, protein, at, timing, label, kind, workoutOffset } = food;
    update((previous) => previous.foods[id] ? previous : {
      ...previous, foods: { ...previous.foods, [id]: { title, foodKey, calories, protein, at, timing, label, kind, workoutOffset } },
    });
  }

  function undo(id: string) {
    update((previous) => {
      const foods = { ...previous.foods };
      delete foods[id];
      return { ...previous, foods };
    });
  }

  function markSymptom(id: string, symptom: Symptom) {
    update((previous) => {
      const food = previous.foods[id];
      return food ? { ...previous, foods: { ...previous.foods, [id]: { ...food, symptom } } } : previous;
    }, 'Check-in saved');
  }

  async function persist(settings: Settings) {
    await saveSettings(settings);
    await refresh();
  }

  async function togglePush() {
    setPushBusy(true);
    setPushMessage('');
    try {
      await syncQueue.current;
      if (state.push?.enabled) {
        await savePush({ ...state.push, enabled: false });
        await refresh();
        await disablePush(state.push);
        await savePush(undefined);
        setPushMessage('Device reminders are off.');
      } else {
        const saved = await enablePush(state.push, pushProfile);
        await savePush(saved);
        latestSync.current = saved.token + profileJson;
        setPushMessage('Device reminders are on.');
      }
      await refresh();
    } catch (error) {
      setPushMessage(message(error));
    } finally {
      setPushBusy(false);
    }
  }

  async function sendTest() {
    if (!state.push?.enabled) return;
    setPushBusy(true);
    try {
      await updatePush(state.push, pushProfile);
      await testPush(state.push.token);
      setPushMessage('Test sent. Check your device’s notification center.');
    } catch (error) {
      setPushMessage(message(error));
    } finally {
      setPushBusy(false);
    }
  }

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <header className="site-header">
        <div className="header-inner">
          <a className="wordmark" href="#timeline" onClick={(event) => { event.preventDefault(); go('timeline'); }} aria-label="Stillwell home">
            <span className="brand-mark"><Leaf size={21} strokeWidth={1.8} /></span><span>Stillwell<span className="brand-period">.</span></span>
          </a>
          <nav className="site-nav" aria-label="Main navigation">
            {tabs.map(({ id, label, mobile, icon: Icon }) => <a key={id} href={`#${id}`} aria-current={tab === id ? 'page' : undefined}
              aria-label={label} onClick={(event) => { event.preventDefault(); go(id); }}>
              <Icon size={17} strokeWidth={1.8} /><span className="nav-label">{label}</span><span className="nav-short">{mobile}</span>
            </a>)}
          </nav>
        </div>
      </header>
      <main className="site-main" id="main-content">
        {storageError && <div className="storage-error" role="alert">Stillwell couldn’t save on this browser. Check that local storage is available and try again.</div>}
        {tab === 'timeline' && <Dashboard date={date} now={now} day={day} settings={settings} events={entries} next={next}
          days={state.days} streak={trackingStreak(date, state.days)} onLog={log} onUndo={undo} onSymptom={markSymptom} onCheck={check}
          onFlare={() => update((previous) => ({ ...previous, flare: !previous.flare, flareCheckIn: true }))}
          onRecipes={() => go('shakes')} onSettings={() => go('settings')} />}
        {tab === 'shakes' && <RecipeLibrary selected={day.recipe} dayFlare={day.flare} hasShake={slots.some((slot) => slot.kind === 'shake' && !day.foods[slot.id])}
          section={view === 'saved-recipes' || view === 'groceries' || view === 'food-references' ? view : 'shakes'} onSectionChange={go}
          onSelectShake={(recipe) => update((previous) => ({ ...previous, recipe }), 'Today’s shake updated')} />}
        {tab === 'habits' && <>
          <SectionNavigation label="Habits and routines" items={habitSections} current={view} onSelect={go} />
          {view === 'habits' && <HabitsView slots={slots} zone={settings.zone} day={day} onCheck={check} />}
          {view === 'daily-routine' && <DailyRoutine />}
          {view === 'movement' && <MovementGuide />}
          {view === 'original-notes' && <OriginalNotes />}
        </>}
        {tab === 'skin-care' && <>
          <SectionNavigation label="Skin care and grooming" items={careSections} current={view} onSelect={go} />
          {view === 'grooming' ? <GroomingGuide /> : <SkinCare />}
        </>}
        {tab === 'settings' && <SettingsView settings={settings} onSave={persist} onPush={() => void togglePush()} onTest={() => void sendTest()}
          push={{ enabled: Boolean(state.push?.enabled), supported: canPush(), install: appleHomeScreenRequired(), busy: pushBusy, message: pushMessage }} />}
      </main>
      {toast && <div className="toast" role="status"><CheckCheck size={18} /> {toast}</div>}
    </>
  );
}

function message(error: unknown) {
  return error instanceof Error ? error.message : 'Couldn’t update device reminders.';
}

createRoot(document.getElementById('root')!).render(<App />);
