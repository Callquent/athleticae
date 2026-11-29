import type { Exercise } from "@prisma/client";
import type { ExerciseView } from "./types";

export function toView(e: Exercise): ExerciseView {
  return {
    id: e.id,
    slug: e.slug,
    name: e.name,
    category: e.category,
    level: e.level,
    muscles: e.muscles,
    summary: e.summary,
    reps: e.reps,
    tempoMs: e.tempoMs,
    steps: JSON.parse(e.steps),
    tips: JSON.parse(e.tips),
    keyframes: JSON.parse(e.keyframes),
  };
}
