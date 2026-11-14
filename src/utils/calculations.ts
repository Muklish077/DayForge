import { differenceInCalendarDays, format, parseISO, startOfWeek } from "date-fns";
import type { Habit, HabitLog } from "../types";
import { todayKey } from "./dates";

export function getDashboardStats(habits: Habit[], logs: HabitLog[]) {
  const active = habits.filter((habit) => habit.isActive);
  const today = todayKey();
  const weekStartKey = format(startOfWeek(new Date(), { weekStartsOn: 1 }), "yyyy-MM-dd");
  const weeklyDoneIds = new Set(
    logs.filter((log) => log.date >= weekStartKey && log.date <= today).map((log) => log.habitId)
  );
  const dueToday = active.filter((habit) =>
    habit.frequency === "daily" || !weeklyDoneIds.has(habit.id)
  );
  const completedToday = dueToday.filter((habit) =>
    logs.some((log) => log.habitId === habit.id && log.date === today)
  ).length;
  const percentage = dueToday.length ? Math.round((completedToday / dueToday.length) * 100) : 0;
  const streak = getOverallStreak(logs);

  return {
    totalHabits: active.length,
    dueToday: dueToday.length,
    completedToday,
    percentage,
    currentStreak: streak.current,
    longestStreak: streak.longest,
    today
  };
}

export function getOverallStreak(logs: HabitLog[]) {
  const days = [...new Set(logs.filter((log) => log.completed).map((log) => log.date))].sort();
  if (!days.length) return { current: 0, longest: 0 };

  let longest = 1;
  let run = 1;
  for (let i = 1; i < days.length; i += 1) {
    const difference = differenceInCalendarDays(parseISO(days[i]), parseISO(days[i - 1]));
    run = difference === 1 ? run + 1 : 1;
    longest = Math.max(longest, run);
  }

  const today = todayKey();
  const latest = days[days.length - 1];
  const daysSinceLatest = differenceInCalendarDays(parseISO(today), parseISO(latest));
  let current = 0;
  if (daysSinceLatest <= 1) {
    current = 1;
    for (let i = days.length - 1; i > 0; i -= 1) {
      if (differenceInCalendarDays(parseISO(days[i]), parseISO(days[i - 1])) === 1) current += 1;
      else break;
    }
  }
  return { current, longest };
}

export function getWeeklyChartData(habits: Habit[], logs: HabitLog[], days: Date[]) {
  const dailyHabits = habits.filter((habit) => habit.isActive && habit.frequency === "daily");
  return days.map((day) => {
    const key = format(day, "yyyy-MM-dd");
    const completed = logs.filter((log) => log.date === key && log.completed).length;
    const expected = dailyHabits.length;
    return {
      day: format(day, "EEE"),
      date: key,
      completed,
      expected,
      percentage: expected ? Math.min(100, Math.round((completed / expected) * 100)) : 0
    };
  });
}
