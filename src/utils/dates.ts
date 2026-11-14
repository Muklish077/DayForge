import { format, startOfWeek, endOfWeek, eachDayOfInterval, subDays } from "date-fns";

export const todayKey = () => format(new Date(), "yyyy-MM-dd");
export const dateKey = (date: Date) => format(date, "yyyy-MM-dd");
export const weekStart = (date = new Date()) => startOfWeek(date, { weekStartsOn: 1 });
export const weekEnd = (date = new Date()) => endOfWeek(date, { weekStartsOn: 1 });
export const weekDays = (date = new Date()) =>
  eachDayOfInterval({ start: weekStart(date), end: weekEnd(date) });
export const previousDay = (date: Date) => subDays(date, 1);
