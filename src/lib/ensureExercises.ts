import type { PrismaClient } from "@prisma/client";
import { defaultExercises } from "./defaultExercises";
import { prisma } from "./prisma";

export async function upsertDefaults(client: PrismaClient) {
  for (const e of defaultExercises) {
    const data = {
      name: e.name,
      category: e.category,
      level: e.level,
      muscles: e.muscles,
      summary: e.summary,
      reps: e.reps,
      tempoMs: e.tempoMs,
      steps: JSON.stringify(e.steps),
      tips: JSON.stringify(e.tips),
      keyframes: JSON.stringify(e.keyframes),
    };
    await client.exercise.upsert({
      where: { slug: e.slug },
      update: data,
      create: { slug: e.slug, ...data },
    });
  }
}

// Ajoute les exercices par défaut si la base est vide
export async function ensureExercises() {
  if ((await prisma.exercise.count()) === 0) await upsertDefaults(prisma);
}
