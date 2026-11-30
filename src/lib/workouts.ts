export interface WorkoutItem {
  exId: number;
  work: number; // effort (s)
  rest: number; // repos après l'exercice (s)
}

// Vérifie et nettoie une liste reçue du navigateur
export function cleanItems(raw: unknown): WorkoutItem[] | null {
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > 100) return null;
  const out: WorkoutItem[] = [];
  for (const r of raw) {
    if (typeof r !== "object" || r === null) return null;
    const { exId, work, rest } = r as Record<string, unknown>;
    if (!Number.isInteger(exId) || !Number.isInteger(work) || !Number.isInteger(rest)) return null;
    const w = work as number;
    const rs = rest as number;
    if (w < 5 || w > 600 || rs < 0 || rs > 600) return null;
    out.push({ exId: exId as number, work: w, rest: rs });
  }
  return out;
}

export function parseItems(json: string): WorkoutItem[] {
  try {
    return cleanItems(JSON.parse(json)) ?? [];
  } catch {
    return [];
  }
}

// Le dernier repos n'est pas compté
export const workoutSeconds = (items: { work: number; rest: number }[]) =>
  Math.max(0, items.reduce((s, i) => s + i.work + i.rest, 0) - (items.at(-1)?.rest ?? 0));

export const formatDuration = (s: number) =>
  s < 60 ? `${s} s` : `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, "0")} s`;
