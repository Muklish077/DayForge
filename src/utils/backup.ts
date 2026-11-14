import type { UserDataBundle } from "../types";
import { getUserBundle, importUserBundle } from "../services/localDatabase";

export async function downloadBackup(userId: string) {
  const data = await getUserBundle(userId);
  const bundle: UserDataBundle = {
    version: 1,
    userId,
    exportedAt: new Date().toISOString(),
    ...data
  };
  const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `dayforge-backup-${new Date().toISOString().slice(0, 10)}.json`;
  anchor.click();
  URL.revokeObjectURL(url);
}

export async function restoreBackup(file: File, userId: string) {
  const parsed: unknown = JSON.parse(await file.text());
  if (!parsed || typeof parsed !== "object") throw new Error("The backup file is not valid JSON data.");
  const bundle = parsed as Partial<UserDataBundle>;
  if (bundle.version !== 1) throw new Error("Unsupported backup version.");
  if (bundle.userId !== userId) throw new Error("This backup belongs to a different account.");
  if (!Array.isArray(bundle.habits) || !Array.isArray(bundle.logs) || !Array.isArray(bundle.reflections)) {
    throw new Error("The backup is missing required data collections.");
  }
  for (const habit of bundle.habits) {
    if (!habit || typeof habit.id !== "string" || typeof habit.name !== "string" || habit.userId !== userId) {
      throw new Error("The backup contains an invalid habit record.");
    }
  }
  for (const log of bundle.logs) {
    if (!log || typeof log.id !== "string" || typeof log.habitId !== "string" || typeof log.date !== "string" || log.userId !== userId) {
      throw new Error("The backup contains an invalid completion record.");
    }
  }
  for (const reflection of bundle.reflections) {
    if (!reflection || typeof reflection.id !== "string" || typeof reflection.date !== "string" || reflection.userId !== userId) {
      throw new Error("The backup contains an invalid reflection record.");
    }
  }
  await importUserBundle({
    userId,
    habits: bundle.habits,
    logs: bundle.logs,
    reflections: bundle.reflections,
    profile: bundle.profile ?? null
  });
}
