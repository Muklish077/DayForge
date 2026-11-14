import { useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Award, Flame, Target, TrendingUp } from "lucide-react";
import { format, subDays } from "date-fns";
import { useAuth } from "../context/AuthContext";
import { getHabits, getLogs } from "../services/localDatabase";
import type { Habit, HabitLog } from "../types";
import { getOverallStreak } from "../utils/calculations";

export default function AnalyticsPage() {
  const { user } = useAuth();
  const [habits, setHabits] = useState<Habit[]>([]);
  const [logs, setLogs] = useState<HabitLog[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!user) return;
    Promise.all([getHabits(user.id), getLogs(user.id)]).then(([h,l]) => { setHabits(h); setLogs(l); setLoading(false); });
  }, [user?.id]);

  if (loading) return <div className="loading-panel"><div className="spinner" />Calculating your progress…</div>;
  const days = Array.from({length:14}, (_, index) => subDays(new Date(), 13-index));
  const data = days.map((day) => {
    const key = format(day, "yyyy-MM-dd");
    const completed = logs.filter((log) => log.date === key && log.completed).length;
    return { day: format(day, "MMM d"), completed };
  });
  const active = habits.filter((habit) => habit.isActive);
  const completedCount = logs.filter((log) => log.completed).length;
  const streak = getOverallStreak(logs);
  const habitCounts = active.map((habit) => ({
    name: habit.name,
    count: logs.filter((log) => log.habitId === habit.id && log.completed).length
  })).sort((a,b) => b.count-a.count);
  const best = habitCounts[0];

  return <div className="page-stack">
    <div className="page-heading"><div><div className="eyebrow">YOUR PROGRESS, MADE VISIBLE</div><h1>Analytics</h1><p>Look for patterns, celebrate your wins, and keep improving.</p></div></div>
    <div className="stats-grid">
      <div className="stat-card"><div className="stat-icon green"><TrendingUp size={19} /></div><div className="stat-label">Total completions</div><div className="stat-value">{completedCount}</div><div className="stat-helper">All recorded check-ins</div></div>
      <div className="stat-card"><div className="stat-icon violet"><Target size={19} /></div><div className="stat-label">Active habits</div><div className="stat-value">{active.length}</div><div className="stat-helper">Routines you're working on</div></div>
      <div className="stat-card"><div className="stat-icon orange"><Flame size={19} /></div><div className="stat-label">Current streak</div><div className="stat-value">{streak.current} days</div><div className="stat-helper">Longest: {streak.longest} days</div></div>
      <div className="stat-card"><div className="stat-icon indigo"><Award size={19} /></div><div className="stat-label">Top habit</div><div className="stat-value small-stat-value">{best?.name ?? "—"}</div><div className="stat-helper">{best ? `${best.count} completions` : "Start tracking to see this"}</div></div>
    </div>
    <div className="dashboard-grid analytics-grid">
      <section className="panel chart-panel"><div className="panel-heading"><div><h2>Daily activity</h2><p>Habit completions over the last 14 days.</p></div></div>
        {completedCount ? <ResponsiveContainer width="100%" height={260}><LineChart data={data} margin={{top:10,right:12,left:-18,bottom:0}}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" /><XAxis dataKey="day" tick={{fill:"#94A3B8",fontSize:11}} axisLine={false} tickLine={false} /><YAxis allowDecimals={false} tick={{fill:"#94A3B8",fontSize:11}} axisLine={false} tickLine={false} /><Tooltip /><Line type="monotone" dataKey="completed" stroke="#6366F1" strokeWidth={3} dot={{r:3,fill:"#6366F1"}} activeDot={{r:5}} /></LineChart></ResponsiveContainer> : <div className="chart-empty">Your chart will appear as you complete habits.</div>}
      </section>
      <section className="panel chart-panel"><div className="panel-heading"><div><h2>Habits by completion</h2><p>Which routines are getting the most attention?</p></div></div>
        {habitCounts.some((item) => item.count > 0) ? <ResponsiveContainer width="100%" height={260}><BarChart data={habitCounts.slice(0,6)} layout="vertical" margin={{top:0,right:12,left:12,bottom:0}}><CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E2E8F0" /><XAxis type="number" allowDecimals={false} axisLine={false} tickLine={false} tick={{fill:"#94A3B8",fontSize:11}} /><YAxis type="category" dataKey="name" width={90} axisLine={false} tickLine={false} tick={{fill:"#64748B",fontSize:11}} /><Tooltip /><Bar dataKey="count" fill="#8B5CF6" radius={[0,6,6,0]} barSize={17} /></BarChart></ResponsiveContainer> : <div className="chart-empty">Complete a habit to see your top routines here.</div>}
      </section>
    </div>
    <div className="info-note"><Flame size={17} /><span>Streaks are calculated from days with at least one completed habit. Your progress is personal—use these numbers as guidance, not pressure.</span></div>
  </div>;
}
