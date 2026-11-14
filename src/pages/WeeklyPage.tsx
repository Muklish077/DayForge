import { useEffect, useState, type CSSProperties } from "react";
import { format, isAfter, startOfDay } from "date-fns";
import { CalendarDays, CheckCircle2, Circle, Flame } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getHabits, getLogs } from "../services/localDatabase";
import type { Habit, HabitLog } from "../types";
import { weekDays, todayKey } from "../utils/dates";

export default function WeeklyPage() {
  const { user } = useAuth();
  const [habits, setHabits] = useState<Habit[]>([]);
  const [logs, setLogs] = useState<HabitLog[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!user) return;
    Promise.all([getHabits(user.id), getLogs(user.id)]).then(([h,l]) => { setHabits(h); setLogs(l); setLoading(false); });
  }, [user?.id]);

  if (loading) return <div className="loading-panel"><div className="spinner" />Loading your week…</div>;
  const days = weekDays();
  const active = habits.filter((habit) => habit.isActive);
  const dailyCount = active.filter((habit) => habit.frequency === "daily").length;
  const weeklyCount = active.filter((habit) => habit.frequency === "weekly").length;
  const rows = days.map((day) => {
    const key = format(day, "yyyy-MM-dd");
    const done = logs.filter((log) => log.date === key && log.completed).length;
    const expected = dailyCount;
    return { day, key, done, expected, percent: expected ? Math.min(100, Math.round(done / expected * 100)) : 0 };
  });
  const totalDone = logs.filter((log) => log.date >= rows[0].key && log.date <= rows[6].key).length;
  const weeklyDone = new Set(logs.filter((log) => log.date >= rows[0].key && log.date <= rows[6].key).map((log) => log.habitId));
  const weeklyGoalsDone = active.filter((habit) => habit.frequency === "weekly" && weeklyDone.has(habit.id)).length;

  return <div className="page-stack">
    <div className="page-heading"><div><div className="eyebrow">ZOOM OUT · SEE THE PATTERN</div><h1>Weekly tracker</h1><p>A week is made of small moments. Notice the progress you're making.</p></div><div className="week-range"><CalendarDays size={17} /> {format(days[0], "MMM d")} – {format(days[6], "MMM d, yyyy")}</div></div>
    <div className="stats-grid three-stats">
      <div className="stat-card"><div className="stat-icon green"><CheckCircle2 size={19} /></div><div className="stat-label">Completions this week</div><div className="stat-value">{totalDone}</div><div className="stat-helper">Habit check-ins recorded</div></div>
      <div className="stat-card"><div className="stat-icon violet"><CalendarDays size={19} /></div><div className="stat-label">Weekly habits done</div><div className="stat-value">{weeklyGoalsDone}/{weeklyCount}</div><div className="stat-helper">Once-per-week routines</div></div>
      <div className="stat-card"><div className="stat-icon orange"><Flame size={19} /></div><div className="stat-label">Daily habits</div><div className="stat-value">{dailyCount}</div><div className="stat-helper">Scheduled each day</div></div>
    </div>
    <section className="panel">
      <div className="panel-heading"><div><h2>Your seven-day view</h2><p>Daily percentages are based on active daily habits. Weekly habits are summarized separately.</p></div></div>
      <div className="week-days-grid">
        {rows.map((row) => {
          const future = isAfter(startOfDay(row.day), startOfDay(new Date()));
          return <div className={`week-day-card ${row.key === todayKey() ? "is-today" : ""}`} key={row.key}>
            <span className="week-day-name">{format(row.day, "EEE")}</span><strong className="week-day-date">{format(row.day, "d")}</strong>
            <div className="week-day-ring" style={{"--progress": `${future ? 0 : row.percent}%`} as CSSProperties}><span>{future ? "—" : `${row.percent}%`}</span></div>
            <span className="week-day-count">{future ? "Coming up" : `${row.done}/${row.expected} done`}</span>
          </div>;
        })}
      </div>
      <div className="week-summary"><span><i className="legend-dot indigo-dot" /> Daily habits</span><span><i className="legend-dot green-dot" /> Weekly goals: {weeklyGoalsDone} of {weeklyCount} completed</span></div>
    </section>
    <section className="panel">
      <div className="panel-heading"><div><h2>Completion by day</h2><p>Missed days are information, not failure.</p></div></div>
      <div className="day-table">{rows.map((row) => <div className="day-table-row" key={row.key}><div className="day-table-date"><strong>{format(row.day, "EEEE")}</strong><span>{format(row.day, "MMM d")}</span></div><div className="progress-track"><i style={{width:`${row.percent}%`}} /></div><strong className="day-table-percent">{isAfter(startOfDay(row.day), startOfDay(new Date())) ? "—" : `${row.percent}%`}</strong></div>)}</div>
    </section>
  </div>;
}
