import { useState } from 'react';
import {
  Activity, ArrowDown, ArrowRight, CalendarDays, Check, ChevronDown, Clock3, Droplets,
  Dumbbell, Flame, GlassWater, HeartPulse, Leaf, Plus, Sprout, Sun, Target, Utensils,
} from 'lucide-react';
import type { Slot } from '../shared/schedule.ts';
import { calendarLabel, clockLabel } from '../shared/schedule.ts';
import { foodFor, habits } from './content.ts';
import type { DayLog, FoodLog, Settings, Symptom } from './storage.ts';

export const symptoms = ['All Good', 'Bloating', 'Cramps'] as const;
const icons = { meal: Utensils, shake: GlassWater, water: Droplets, habit: Leaf, workout: Dumbbell };
const categories: Record<string, string> = {
  breakfast: 'Breakfast', shake: 'Shake', lunch: 'Lunch', dinner: 'Dinner', evening: 'Evening snack',
  preWorkout: 'Pre-workout snack', recovery: 'Post-workout meal', water: 'Hydration', workout: 'Workout',
  caffeine: 'Habit', slow: 'Habit', cooked: 'Habit', walk: 'Habit',
};
type TimelineEntry = Slot & { label: string; title: string; description: string; food?: FoodLog };
type Filter = 'Full day' | 'Meals' | 'Habits';

export function eventPresentation(slot: Slot, day: DayLog, workout?: Slot, duration = 0): TimelineEntry {
  const logged = day.foods[slot.id];
  if (slot.kind === 'meal' || slot.kind === 'shake') {
    const suggestion = foodFor(slot.template, day.recipe, day.flare, slot.recovery);
    const gentleSnack = day.flare && slot.kind === 'shake';
    const kind = logged?.kind ?? (gentleSnack ? 'meal' : slot.kind);
    const label = logged?.label ?? (gentleSnack ? 'Gentle snack' : categories[slot.template]);
    const timing = !workout ? 'Rest day' : slot.at < workout.at ? 'Before workout' : 'After workout';
    const anchor = workout && workout.at + (timing === 'After workout' ? duration * 60_000 : 0);
    const workoutOffset = anchor === undefined ? undefined : Math.round(Math.abs(slot.at - anchor) / 60_000);
    const food: FoodLog = logged ?? { ...suggestion, foodKey: suggestion.foodKey ?? slot.template, timing, at: slot.at, label, kind, workoutOffset };
    return {
      ...slot, at: food.at, kind, food, label, title: food.title, description: logged ? 'Meal recorded' : suggestion.description,
    };
  }
  const habit = habits.find((item) => item.id === slot.template);
  if (habit) return { ...slot, label: 'Habit', title: habit.label, description: habit.text };
  if (slot.kind === 'water') return {
    ...slot, label: 'Hydration', title: 'Water break', description: 'Sip water between meals at a comfortable pace.',
  };
  return { ...slot, label: 'Workout', title: 'Workout', description: 'Your scheduled movement session.' };
}

function timeLeft(at: number, now: number) {
  const mins = Math.ceil((at - now) / 60_000);
  if (mins <= 0) return 'Due now';
  if (mins < 60) return `In ${mins} min`;
  const hours = Math.floor(mins / 60);
  return `In ${hours} hr${mins % 60 ? ` ${mins % 60} min` : ''}`;
}

type DashboardProps = {
  date: string; now: number; day: DayLog; settings: Settings; events: TimelineEntry[];
  next?: { event: TimelineEntry; tomorrow: boolean }; streak: number; days: Record<string, DayLog>;
  onFlare: () => void; onLog: (id: string, food: FoodLog) => void; onUndo: (id: string) => void;
  onSymptom: (id: string, symptom: Symptom) => void; onCheck: (id: string) => void;
  onRecipes: () => void; onSettings: () => void;
};

export function Dashboard(props: DashboardProps) {
  const { date, now, day, settings, next, events } = props;
  const [filter, setFilter] = useState<Filter>('Full day');
  const [expanded, setExpanded] = useState('');
  const nextToday = next && !next.tomorrow ? next.event.id : undefined;
  const displayed = events.filter((event) => filter === 'Full day'
    || (filter === 'Meals' ? event.kind === 'meal' || event.kind === 'shake' : event.kind === 'habit' || event.kind === 'water'));

  function jumpToNext() {
    setFilter('Full day');
    requestAnimationFrame(() => document.getElementById(nextToday ? `slot-${nextToday}` : 'timeline-heading')
      ?.scrollIntoView({ block: 'center', behavior: 'smooth' }));
  }

  return (
    <>
      <div className="page-heading today-heading">
        <div>
          <div className="eyebrow date-label"><CalendarDays size={14} />{calendarLabel(date, { weekday: 'long', month: 'long', day: 'numeric' })}</div>
          <h1>Today’s routine</h1>
          <p>Give your meals, movement, and digestion a steady rhythm.</p>
        </div>
        <button type="button" className={`flare-toggle ${day.flare ? 'is-on' : ''}`} role="switch" aria-checked={day.flare} aria-label="Flare-up mode" onClick={props.onFlare}>
          <span className="icon-tile icon-amber"><HeartPulse size={18} /></span>
          <span className="flare-text"><strong>Flare-up mode</strong><small>{day.flare ? 'Gentler meals are on today' : 'Switch to gentler meals'}</small></span>
          <span className="switch-track" aria-hidden="true"><span /></span>
        </button>
      </div>
      <div className="dashboard-grid">
        <div className="main-column">
          <section className="next-card" aria-labelledby="next-heading">
            <div className="next-content">
              <div className="next-top"><span className="next-dot" /> <span className="eyebrow">Next up{next?.tomorrow ? ' tomorrow' : ''}</span></div>
              <h2 id="next-heading">{next?.event.title ?? 'You’re all caught up'}</h2>
              {next && <div className="next-meta"><Clock3 size={16} /> {clockLabel(next.event.at, settings.zone)}
                <span className="next-separator" /><span>{next.event.label}</span></div>}
              {next && <span className="countdown">{timeLeft(next.event.at, now)}</span>}
            </div>
            {nextToday && <button className="next-jump" aria-label="Jump to the next event" onClick={jumpToNext}><ArrowDown size={19} /></button>}
          </section>
          {day.flare && <div className="flare-note"><Sprout size={18} /><div><strong>Gentler meals for today</strong><p>Your usual targets will return on your next routine day.</p></div></div>}
          <section className="timeline" aria-labelledby="timeline-heading">
            <div className="section-top">
              <h2 id="timeline-heading">Your timeline</h2>
              <div className="segments" aria-label="Filter timeline">
                {(['Full day', 'Meals', 'Habits'] as const).map((option) => <button type="button" key={option} aria-pressed={filter === option} onClick={() => setFilter(option)}>{option}</button>)}
              </div>
            </div>
            <div className="timeline-rows">
              {displayed.length === 0 && <div className="panel empty-timeline">No events in this view. <button className="text-button" onClick={props.onSettings}>Edit your timings</button></div>}
              {displayed.map((event) => {
                const Icon = icons[event.kind];
                const logged = day.foods[event.id];
                const complete = Boolean(logged || day.completed[event.id]);
                const isNext = event.id === nextToday;
                const details = expanded === event.id;
                return (
                  <article key={event.id} id={`slot-${event.id}`} className={`timeline-row ${isNext ? 'is-next' : ''}`}>
                    <div className="timeline-time">{clockLabel(event.at, settings.zone).split(' ')[0]}<small>{clockLabel(event.at, settings.zone).split(' ')[1]}</small></div>
                    <div className={`timeline-icon event-${event.kind}`} aria-hidden="true">{complete ? <Check size={17} /> : <Icon size={17} />}</div>
                    <div className="event-card panel">
                      <div className="event-main">
                        <div className="event-text">
                          <div className="event-label">{event.label}{isNext && <span className="due-label">Next up</span>}</div>
                          <h3>{event.title}</h3>
                          {event.food ? <div className="event-nutrition">{event.food.calories} kcal <span>·</span> {event.food.protein} g protein
                            {logged?.symptom && <span className={`repeat-symptom ${logged.symptom === 'All Good' ? 'good' : ''}`}>{logged.symptom}</span>}
                          </div> : <p className="event-description">{event.description}</p>}
                        </div>
                        <div className="event-controls">
                          {event.food ? (
                            logged
                              ? <button type="button" className="small-button logged-button" aria-expanded={details} onClick={() => setExpanded(details ? '' : event.id)}><Check size={14} /> Logged <ChevronDown size={13} /></button>
                              : <button type="button" className="small-button" onClick={() => { props.onLog(event.id, event.food!); setExpanded(event.id); }}><Plus size={15} /> <span>Log {event.kind === 'shake' ? 'shake' : 'meal'}</span></button>
                          ) : (
                            <button type="button" className={`round-check ${complete ? 'checked' : ''}`} aria-label={`Mark ${event.title} ${complete ? 'incomplete' : 'complete'}`} aria-pressed={complete} onClick={() => props.onCheck(event.id)}><Check size={16} /></button>
                          )}
                          {event.food && !logged && <button type="button" className="icon-button detail-toggle" aria-label={`Details for ${event.title}`} aria-expanded={details} onClick={() => setExpanded(details ? '' : event.id)}><ChevronDown size={18} /></button>}
                        </div>
                      </div>
                      {details && event.food && (
                        <div className="event-details">
                          {logged ? <><span className="checkin-label">How did it sit?</span><div className="symptom-options">
                            {symptoms.map((symptom) => <button type="button" key={symptom} aria-pressed={logged.symptom === symptom} onClick={() => props.onSymptom(event.id, symptom)}>{symptom}</button>)}
                            <button type="button" className="undo-button" onClick={() => props.onUndo(event.id)}>Undo log</button>
                          </div></> : <><p>{event.description}</p>{event.kind === 'shake' && <button type="button" className="text-button" onClick={props.onRecipes}>See shake recipes <ArrowRight size={13} /></button>}</>}
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        </div>
        <aside className="dashboard-aside" aria-label="Tracking summary">
          <NutritionCard day={day} settings={settings} onSettings={props.onSettings} />
          <div className="streak-card">
            <span className="icon-tile icon-amber"><Flame size={22} /></span>
            <div><strong>{props.streak} {props.streak === 1 ? 'day' : 'days'} in a row</strong><p>Tracking streak</p></div>
          </div>
          <CheckInHistory days={props.days} />
        </aside>
      </div>
    </>
  );
}

function NutritionCard({ day, settings, onSettings }: Pick<DashboardProps, 'day' | 'settings' | 'onSettings'>) {
  const totals = Object.values(day.foods).reduce((sum, food) => ({
    calories: sum.calories + food.calories, protein: sum.protein + food.protein,
  }), { calories: 0, protein: 0 });
  return (
    <section className="panel nutrition-card" aria-labelledby="nutrition-heading">
      <header className="aside-heading"><span className="icon-tile icon-sage"><Target size={20} /></span><h2 id="nutrition-heading">Daily nutrition</h2></header>
      <div className="nutrition-metrics">
        <Metric label="Calories" unit="kcal" value={totals.calories} target={!day.flare ? settings.calorieGoal : undefined} />
        <Metric label="Protein" unit="g" value={totals.protein} target={!day.flare ? settings.proteinGoal : undefined} />
      </div>
      <div className="nutrition-footer">
        {day.flare ? <><Sprout size={15} /> Targets paused for today</> : <button type="button" className="text-button" onClick={onSettings}>Edit nutrition targets <ArrowRight size={14} /></button>}
      </div>
    </section>
  );
}

function Metric({ label, unit, value, target }: { label: string; unit: string; value: number; target?: number }) {
  const pretty = (number: number) => number.toLocaleString('en-US');
  return <div className="metric">
    <div className="metric-label"><span>{label}</span><span><strong>{pretty(value)}</strong> {target ? <span className="metric-target">/ {pretty(target)} {unit}</span> : unit}</span></div>
    {target && <div className="progress-track" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={target} aria-valuenow={Math.min(value, target)} aria-valuetext={`${value} of ${target} ${unit}`}>
      <span style={{ width: `${Math.min(100, value / target * 100)}%` }} />
    </div>}
  </div>;
}

function CheckInHistory({ days }: { days: Record<string, DayLog> }) {
  const [history, setHistory] = useState(false);
  const [filter, setFilter] = useState('');
  const entries = Object.entries(days).sort(([a], [b]) => b.localeCompare(a)).flatMap(([date, day]) =>
    Object.entries(day.foods).filter(([, food]) => food.symptom).sort(([, a], [, b]) => b.at - a.at).map(([id, food]) => ({ ...food, date, id })));
  const types = [...new Map(entries.map((food) => [food.foodKey, food.title])).entries()];
  const visible = (filter ? entries.filter((food) => food.foodKey === filter) : entries).slice(0, history ? undefined : 1);

  return <section className="panel history-card" aria-labelledby="history-heading">
    <header className="aside-heading"><span className="icon-tile icon-sage"><Activity size={19} /></span><h2 id="history-heading">Gut check-ins</h2></header>
    {entries.length === 0 ? (
      <div className="history-empty"><Sun size={21} /><p>Log a meal and check in to see what sits well with you.</p></div>
    ) : <>
      {history && <label className="history-filter">Filter by meal<select value={filter} onChange={(event) => setFilter(event.target.value)}><option value="">All meals</option>{types.map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>}
      <div className="history-list">{visible.map((food) => <div className="history-item" key={food.date + food.id}>
        <strong>{food.title}</strong><span className={`repeat-symptom ${food.symptom === 'All Good' ? 'good' : ''}`}>{food.symptom}</span>
        <small>{calendarLabel(food.date, { month: 'short', day: 'numeric' })} · {food.workoutOffset === undefined || food.workoutOffset > 180
          ? food.timing : `${food.workoutOffset} min ${food.timing.toLowerCase()}`}</small>
      </div>)}</div>
      <button type="button" className="text-button history-more" aria-expanded={history} onClick={() => { setHistory(!history); setFilter(''); }}>{history ? 'Show latest only' : 'View check-in history'} <ArrowRight size={14} /></button>
    </>}
  </section>;
}
