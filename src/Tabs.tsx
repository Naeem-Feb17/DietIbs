import { useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import {
  Bell, BellRing, Check, CircleCheck, Clock3, FlaskConical,
  Moon, Settings2, ShieldCheck, Sprout, Sun, Target,
} from 'lucide-react';
import { habits } from './content.ts';
import { clockLabel, validateSchedule } from '../shared/schedule.ts';
import type { Slot } from '../shared/schedule.ts';
import type { DayLog, Settings } from './storage.ts';

export function SectionIntro({ title, children }: { title: string; children: ReactNode }) {
  return <header className="page-heading sub-heading"><div><h1>{title}</h1><p>{children}</p></div></header>;
}

export function SectionNavigation<View extends string>({ label, items, current, onSelect }: {
  label: string;
  items: readonly { id: View; label: string }[];
  current: View;
  onSelect: (id: View) => void;
}) {
  return <div className="segments section-navigation" role="group" aria-label={label}>
    {items.map(({ id, label }) => <button key={id} type="button" aria-pressed={current === id} onClick={() => onSelect(id)}>{label}</button>)}
  </div>;
}

export function HabitsView({ slots, zone, day, onCheck }: { slots: Slot[]; zone: string; day: DayLog; onCheck: (id: string) => void }) {
  const [filter, setFilter] = useState<'all' | 'open' | 'done'>('all');
  const items = habits.map((habit) => {
    const slot = habit.id === 'sips' ? slots.find((item) => item.kind === 'water') : slots.find((item) => item.template === habit.id);
    const id = slot?.id ?? `habit-${habit.id}`;
    return { ...habit, id, when: slot ? clockLabel(slot.at, zone) : habit.timing, done: Boolean(day.completed[id]) };
  });
  const count = items.filter((habit) => habit.done).length;
  const visible = items.filter((habit) => filter === 'all' || habit.done === (filter === 'done'));
  return <>
    <SectionIntro title="Do’s & don’ts">Small habits to try around meals and on training days.</SectionIntro>
    <div className="section-top habit-toolbar">
      <span className="onboarding-progress"><CircleCheck size={18} /> {count} of {items.length} checked today</span>
      <div className="segments" aria-label="Filter habit checklist">
        {([['all', 'All habits'], ['open', 'To do'], ['done', 'Done']] as const).map(([key, label]) => <button type="button" key={key} aria-pressed={filter === key} onClick={() => setFilter(key)}>{label}</button>)}
      </div>
    </div>
    <div className="habit-grid">
      {(['do', 'avoid'] as const).map((type) => <section key={type} className="panel habit-card">
        <header className="aside-heading"><span className={`icon-tile ${type === 'do' ? 'icon-sage' : 'icon-amber'}`}>{type === 'do' ? <Sprout size={20} /> : <ShieldCheck size={20} />}</span><h2>{type === 'do' ? 'Do' : 'Don’t'}</h2></header>
        <div>{visible.filter((habit) => habit.type === type).map((habit) => <div key={habit.id} className="habit-item">
          <button type="button" className={`round-check ${habit.done ? 'checked' : ''}`} aria-pressed={habit.done} aria-label={`Mark ${habit.label} ${habit.done ? 'incomplete' : 'complete'}`} onClick={() => onCheck(habit.id)}><Check size={16} /></button>
          <div><h3>{habit.label}</h3><p>{habit.text}</p><span className="habit-time"><Clock3 size={13} /> {habit.when}</span></div>
        </div>)}</div>
        {!visible.some((habit) => habit.type === type) && <p className="habit-empty">No habits in this view.</p>}
      </section>)}
    </div>
  </>;
}

type SettingsProps = {
  settings: Settings;
  onSave: (value: Settings) => Promise<void>;
  push?: { enabled: boolean; supported: boolean; install: boolean; busy: boolean; message: string };
  onPush: () => void;
  onTest: () => void;
};

export function SettingsView({ settings, onSave, push, onPush, onTest }: SettingsProps) {
  const [draft, setDraft] = useState(settings);
  const [feedback, setFeedback] = useState('');
  const [invalid, setInvalid] = useState(false);
  const [saving, setSaving] = useState(false);
  const dirty = Object.keys(settings).some((key) => draft[key as keyof Settings] !== settings[key as keyof Settings]);

  function field<K extends keyof Settings>(key: K, value: Settings[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
    setFeedback('');
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const error = validateSchedule(draft);
    if (error || !Number.isInteger(draft.calorieGoal) || !Number.isInteger(draft.proteinGoal) || draft.calorieGoal < 1 || draft.proteinGoal < 1) {
      setInvalid(true);
      setFeedback(error || 'Enter positive whole numbers for both nutrition targets.');
      return;
    }
    setSaving(true);
    try {
      await onSave(draft);
      setInvalid(false);
      setFeedback('Preferences saved.');
    } catch {
      setInvalid(true);
      setFeedback('Couldn’t save on this device. Try again.');
    } finally {
      setSaving(false);
    }
  }

  return <>
    <SectionIntro title="Settings">Set your daily timings, nutrition targets, and device reminders.</SectionIntro>
    <div className="settings-grid">
      <form onSubmit={submit} className="settings-form">
        <section className="panel settings-card">
          <header className="aside-heading"><span className="icon-tile icon-sage"><Settings2 size={20} /></span><h2>Daily timings</h2></header>
          <div className="form-grid">
            <label><span><Sun size={15} /> Wake-up time</span><input required type="time" value={draft.wake} onChange={(event) => field('wake', event.target.value)} /></label>
            <label><span><Moon size={15} /> Bedtime</span><input required type="time" value={draft.sleep} onChange={(event) => field('sleep', event.target.value)} /></label>
          </div>
          <label className="checkbox-control"><input type="checkbox" checked={draft.workoutEnabled} onChange={(event) => field('workoutEnabled', event.target.checked)} /> Schedule a workout</label>
          {draft.workoutEnabled && <div className="form-grid">
            <label>Workout time<input required type="time" value={draft.workout} onChange={(event) => field('workout', event.target.value)} /></label>
            <label>Workout duration (min)<input required type="number" min="1" max="240" value={draft.workoutMinutes || ''} onChange={(event) => field('workoutMinutes', event.target.valueAsNumber)} /></label>
          </div>}
          <p className="setting-note">Your device time zone is {settings.zone.replaceAll('_', ' ')}.</p>
        </section>
        <section className="panel settings-card">
          <header className="aside-heading"><span className="icon-tile icon-sage"><Target size={20} /></span><h2>Nutrition targets</h2></header>
          <div className="form-grid">
            <label>Daily calories (kcal)<input required type="number" min="1" value={draft.calorieGoal || ''} onChange={(event) => field('calorieGoal', event.target.valueAsNumber)} /></label>
            <label>Daily protein (g)<input required type="number" min="1" value={draft.proteinGoal || ''} onChange={(event) => field('proteinGoal', event.target.valueAsNumber)} /></label>
          </div>
          <p className="setting-note">Starting values are examples. Set targets that suit you and adjust as needed.</p>
        </section>
        <div className="settings-actions"><button className="primary-button" type="submit" disabled={!dirty || saving}>{saving ? 'Saving…' : 'Save preferences'}</button><span role="status" className={invalid ? 'error-text' : ''}>{feedback}</span></div>
      </form>
      <aside className="settings-side">
        {push ? <section className="panel settings-card">
          <header className="aside-heading"><span className="icon-tile icon-sage"><Bell size={19} /></span><h2>Device reminders</h2></header>
          <p className="setting-note">Get a notification when something is due, even with the app closed, while the Stillwell server is running.</p>
          {push.install && <p className="setting-note">On iPhone or iPad, open Stillwell from an icon added with Safari’s Share → Add to Home Screen.</p>}
          {!push.supported && !push.install && <p className="setting-note">Device notifications are unavailable in this browser. Reminders appear in your timeline.</p>}
          <button type="button" className={push.enabled ? 'small-button push-action' : 'primary-button push-action'} onClick={onPush} disabled={push.busy || (!push.supported && !push.enabled)}>
            <BellRing size={17} /> {push.busy ? 'Working…' : push.enabled ? 'Turn off device reminders' : 'Enable device reminders'}
          </button>
          {push.enabled && <button type="button" className="text-button push-test" disabled={push.busy} onClick={onTest}><FlaskConical size={15} /> Send test notification</button>}
          <p role="status" className="setting-note push-status">{push.message}</p>
        </section> : <section className="panel settings-card">
          <header className="aside-heading"><span className="icon-tile icon-sage"><Bell size={19} /></span><h2>Timeline reminders</h2></header>
          <p className="setting-note">Check Next up on <a href="#timeline">today’s timeline</a> for your next meal or habit. Background notifications require the server version of Stillwell.</p>
        </section>}
        <section className="panel settings-card privacy-card">
          <header className="aside-heading"><span className="icon-tile icon-amber"><ShieldCheck size={19} /></span><h2>Your data</h2></header>
          <p className="setting-note">{push
            ? 'Food logs and gut check-ins stay in this browser. Device reminders use your schedule and completed reminder slots.'
            : 'Your logs and settings stay on this device. They don’t sync between the app and your browser.'}</p>
        </section>
      </aside>
    </div>
  </>;
}
