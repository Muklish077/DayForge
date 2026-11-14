export type HabitCategory =
  | "Study"
  | "Fitness"
  | "Health"
  | "Personal Development"
  | "Coding"
  | "Reading"
  | "Other";

export type HabitFrequency = "daily" | "weekly";

export interface Habit {
  id: string;
  userId: string;
  name: string;
  description: string;
  category: HabitCategory;
  frequency: HabitFrequency;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface HabitLog {
  id: string;
  userId: string;
  habitId: string;
  date: string;
  completed: boolean;
  createdAt: string;
}

export interface Reflection {
  id: string;
  userId: string;
  date: string;
  accomplishments: string;
  wentWell: string;
  improvements: string;
  updatedAt: string;
}

export interface LocalProfile {
  userId: string;
  displayName: string;
  updatedAt: string;
}

export interface UserDataBundle {
  version: 1;
  userId: string;
  exportedAt: string;
  habits: Habit[];
  logs: HabitLog[];
  reflections: Reflection[];
  profile: LocalProfile | null;
}

export const HABIT_CATEGORIES: HabitCategory[] = [
  "Study",
  "Fitness",
  "Health",
  "Personal Development",
  "Coding",
  "Reading",
  "Other"
];
