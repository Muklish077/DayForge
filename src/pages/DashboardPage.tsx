import { useEffect, useState } from "react";
import { ArrowRight, Check, CheckCircle2, Flame, Plus, Sparkles, Target, TrendingUp } from "lucide-react";
import { Link } from "react-router-dom";
import { format } from "date-fns";
import { useAuth } from "../context/AuthContext";
import { getHabits, getLogs, getLocalProfile, toggleHabitLog } from "../services/localDatabase";
import type { Habit, HabitLog } from "../types";
import { getDashboardStats } from "../utils/calculations";
import { todayKey, weekDays } from "../utils/dates";
import StatCard from "../components/StatCard";
import { getWeeklyChartData } from "../utils/calculations";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis } from "recharts";

export default function DashboardPage() {
  const { user } = useAuth();
  const [habits, setHabits] = useState<Habit[]>([]);
  const [logs, setLogs] = useState<HabitLog[]>([]);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(true);

  async function load() {
    if (!user) return;
    const [nextHabits, nextLogs, profile] = await Promise.all([
      getHabits(user.id), getLogs(user.id), getLocalProfile(user.id)
    ]);
    setHabits(nextHabits); setLogs(nextLogs); setName(profile?.displayName ?? "");
    setLoading(false);
  }
  useEffect(() => { void load(); }, [user?.id]);

  async function toggle(habitId: string) {
    if (!user) return;
    await toggleHabitLog(user.id, habitId, todayKey());
    await load();
  }

  const stats = getDashboardStats(habits, logs);
  const week = getWeeklyChartData(habits, logs, weekDays());
  const active = habits.filter((habit) => habit.isActive);
  const weekStartKey = format(weekDays()[0], "yyyy-MM-dd");
  const weeklyDone = new Set(logs.filter((log) => log.date >= weekStartKey && log.date <= todayKey()).map((log) => log.habitId));
  const due = active.filter((habit) => habit.frequency === "daily" || !weeklyDone.has(habit.id));
  const completedIds = new Set(logs.filter((log) => log.date === todayKey()).map((log) => log.habitId));

  if (loading) return <div className="loading-panel"><div className="spinner" />Loading your workspace…</div>;

  return (
    <div className="page-stack">
      <div className="page-heading dashboard-heading">
        <div><div className="eyebrow">YOUR DAILY RESET · {format(new Date(), "EEEE, MMMM d")}</div><h1>Good {new Date().getHours() < 12 ? "morning" : new Date().getHours() < 17 ? "afternoon" : "evening"}{name ? `, ${name.split(" ")[0]}` : ""} <span>👋</span></h1><p>Small steps add up. Let's make today count.</p></div>
        <Link to="/app/habits" className="button button-primary"><Plus size={17} /> Add a habit</Link>
      </div>

      <div className="stats-grid">
        <StatCard label="Active habits" value={stats.totalHabits} helper="Your current routines" icon={<Target size={19} />} />
        <StatCard label="Completed today" value={`${stats.completedToday}/${stats.dueToday}`} helper="Habits checked off" icon={<CheckCircle2 size={19} />} tone="green" />
        <StatCard label="Today's progress" value={`${stats.percentage}%`} helper="Keep moving forward" icon={<TrendingUp size={19} />} tone="violet" />
        <StatCard label="Current streak" value={`${stats.currentStreak} days`} helper={`Best: ${stats.longestStreak} days`} icon={<Flame size={19} />} tone="orange" />
      </div>

      <div className="dashboard-grid">
        <section className="panel today-panel">
          <div className="panel-heading"><div><h2>Today's habits</h2><p>Your next small wins are right here.</p></div><span className="count-pill">{stats.completedToday} / {stats.dueToday} done</span></div>
          <div className="progress-track large"><i style={{ width: `${stats.percentage}%` }} /></div>
          {due.length ? <div className="habit-list">
            {due.map((habit) => {
              const done = completedIds.has(habit.id);
              return <div className={`habit-row ${done ? "habit-done" : ""}`} key={habit.id}>
                <button className={`habit-tick ${done ? "checked" : ""}`} onClick={() => void toggle(habit.id)} aria-label={`${done ? "Undo" : "Complete"} ${habit.name}`}>{done && <Check size={15} />}</button>
                <div className="habit-row-main"><strong>{habit.name}</strong><span>{habit.category} · {habit.frequency}</span></div>
                <span className={`status-text ${done ? "status-done" : ""}`}>{done ? "Completed" : "To do"}</span>
              </div>;
            })}
          </div> : <div className="empty-state"><div className="empty-icon"><CheckCircle2 size={22} /></div><strong>You're all caught up</strong><p>Add a habit or enjoy the breathing room.</p><Link to="/app/habits">Manage habits <ArrowRight size={14} /></Link></div>}
          <Link to="/app/habits" className="panel-link">View all habits <ArrowRight size={15} /></Link>
        </section>

        <section className="panel week-panel">
          <div className="panel-heading"><div><h2>This week</h2><p>Daily habit completion at a glance.</p></div><Link to="/app/weekly" className="subtle-link">Details</Link></div>
          <div className="mini-chart"><ResponsiveContainer width="100%" height={190}><BarChart data={week} margin={{top:10,right:0,left:-24,bottom:0}}><XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fill:"#94A3B8",fontSize:11}} /><Tooltip cursor={{fill:"#EEF2FF"}} /><Bar dataKey="completed" fill="#6366F1" radius={[6,6,0,0]} maxBarSize={25} /></BarChart></ResponsiveContainer></div>
          <div className="week-note"><Sparkles size={16} /><span>Consistency is built by returning, not by being perfect.</span></div>
        </section>
      </div>

      <section className="comeback-banner"><div className="comeback-banner-icon"><Sparkles size={21} /></div><div><strong>Missed a day? You're still moving forward.</strong><p>One missed day doesn't define your progress. Start again today. Consistency is built by returning.</p></div><Link to="/app/reflection" aria-label="Write today's reflection"><ArrowRight size={19} /></Link></section>
    </div>
  );
}
