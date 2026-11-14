import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import type { Habit, HabitLog, LocalProfile, Reflection } from "../types";

interface DayForgeDB extends DBSchema {
  habits: {
    key: string;
    value: Habit;
    indexes: { "by-user": string };
  };
  logs: {
    key: string;
    value: HabitLog;
    indexes: {
      "by-user": string;
      "by-user-date": [string, string];
      "by-habit-date": [string, string, string];
    };
  };
  reflections: {
    key: string;
    value: Reflection;
    indexes: {
      "by-user": string;
      "by-user-date": [string, string];
    };
  };
  profiles: {
    key: string;
    value: LocalProfile;
  };
}

let dbPromise: Promise<IDBPDatabase<DayForgeDB>> | null = null;

function database() {
  if (!dbPromise) {
    dbPromise = openDB<DayForgeDB>("dayforge-local", 1, {
      upgrade(db) {
        const habits = db.createObjectStore("habits", { keyPath: "id" });
        habits.createIndex("by-user", "userId");

        const logs = db.createObjectStore("logs", { keyPath: "id" });
        logs.createIndex("by-user", "userId");
        logs.createIndex("by-user-date", ["userId", "date"]);
        logs.createIndex("by-habit-date", ["userId", "habitId", "date"], { unique: true });

        const reflections = db.createObjectStore("reflections", { keyPath: "id" });
        reflections.createIndex("by-user", "userId");
        reflections.createIndex("by-user-date", ["userId", "date"], { unique: true });

        db.createObjectStore("profiles", { keyPath: "userId" });
      }
    });
  }
  return dbPromise;
}

export async function getHabits(userId: string): Promise<Habit[]> {
  return (await database()).getAllFromIndex("habits", "by-user", userId);
}

export async function saveHabit(habit: Habit): Promise<void> {
  await (await database()).put("habits", habit);
}

export async function removeHabit(userId: string, habitId: string): Promise<void> {
  const db = await database();
  const tx = db.transaction(["habits", "logs"], "readwrite");
  const logs = await tx.objectStore("logs").index("by-user").getAll(userId);
  for (const log of logs) {
    if (log.habitId === habitId && log.userId === userId) {
      await tx.objectStore("logs").delete(log.id);
    }
  }
  await tx.objectStore("habits").delete(habitId);
  await tx.done;
}

export async function getLogs(userId: string): Promise<HabitLog[]> {
  return (await database()).getAllFromIndex("logs", "by-user", userId);
}

export async function toggleHabitLog(
  userId: string,
  habitId: string,
  date: string
): Promise<void> {
  const db = await database();
  const index = db.transaction("logs").store.index("by-habit-date");
  const existing = await index.get([userId, habitId, date]);
  if (existing) {
    await db.delete("logs", existing.id);
    return;
  }
  const log: HabitLog = {
    id: crypto.randomUUID(),
    userId,
    habitId,
    date,
    completed: true,
    createdAt: new Date().toISOString()
  };
  await db.add("logs", log);
}

export async function getReflections(userId: string): Promise<Reflection[]> {
  return (await database()).getAllFromIndex("reflections", "by-user", userId);
}

export async function getReflection(userId: string, date: string): Promise<Reflection | undefined> {
  return (await database()).getFromIndex("reflections", "by-user-date", [userId, date]);
}

export async function saveReflection(reflection: Reflection): Promise<void> {
  await (await database()).put("reflections", reflection);
}

export async function getLocalProfile(userId: string): Promise<LocalProfile | undefined> {
  return (await database()).get("profiles", userId);
}

export async function saveLocalProfile(profile: LocalProfile): Promise<void> {
  await (await database()).put("profiles", profile);
}

export async function getUserBundle(userId: string) {
  const db = await database();
  const [habits, logs, reflections, profile] = await Promise.all([
    db.getAllFromIndex("habits", "by-user", userId),
    db.getAllFromIndex("logs", "by-user", userId),
    db.getAllFromIndex("reflections", "by-user", userId),
    db.get("profiles", userId)
  ]);
  return { habits, logs, reflections, profile: profile ?? null };
}

export async function deleteUserData(userId: string): Promise<void> {
  const db = await database();
  const tx = db.transaction(["habits", "logs", "reflections", "profiles"], "readwrite");
  const [habits, logs, reflections] = await Promise.all([
    tx.objectStore("habits").index("by-user").getAllKeys(userId),
    tx.objectStore("logs").index("by-user").getAllKeys(userId),
    tx.objectStore("reflections").index("by-user").getAllKeys(userId)
  ]);
  for (const key of habits) await tx.objectStore("habits").delete(key);
  for (const key of logs) await tx.objectStore("logs").delete(key);
  for (const key of reflections) await tx.objectStore("reflections").delete(key);
  await tx.objectStore("profiles").delete(userId);
  await tx.done;
}

export async function importUserBundle(bundle: {
  userId: string;
  habits: Habit[];
  logs: HabitLog[];
  reflections: Reflection[];
  profile: LocalProfile | null;
}): Promise<void> {
  const { userId } = bundle;
  const allRecordsMatch = [
    ...bundle.habits.map((item) => item.userId),
    ...bundle.logs.map((item) => item.userId),
    ...bundle.reflections.map((item) => item.userId),
    ...(bundle.profile ? [bundle.profile.userId] : [])
  ].every((id) => id === userId);

  if (!allRecordsMatch) {
    throw new Error("This backup contains records for a different account.");
  }

  const db = await database();
  const tx = db.transaction(["habits", "logs", "reflections", "profiles"], "readwrite");
  for (const item of bundle.habits) await tx.objectStore("habits").put(item);
  for (const item of bundle.logs) await tx.objectStore("logs").put(item);
  for (const item of bundle.reflections) await tx.objectStore("reflections").put(item);
  if (bundle.profile) await tx.objectStore("profiles").put(bundle.profile);
  await tx.done;
}
