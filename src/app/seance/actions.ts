"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { cleanItems } from "@/lib/workouts";
import type { WorkoutItem } from "@/lib/workouts";

function check(name: string, items: unknown) {
  const n = typeof name === "string" ? name.trim() : "";
  if (!n || n.length > 80) return { error: "Le nom de la séance doit faire entre 1 et 80 caractères." };
  const clean = cleanItems(items);
  if (!clean) return { error: "La liste d'exercices est invalide." };
  return { name: n, items: clean };
}

export async function createWorkout(name: string, items: WorkoutItem[]): Promise<{ error?: string }> {
  const r = check(name, items);
  if ("error" in r) return { error: r.error };
  await prisma.workout.create({ data: { name: r.name, items: JSON.stringify(r.items) } });
  revalidatePath("/seance");
  return {};
}

export async function updateWorkout(id: number, name: string, items: WorkoutItem[]): Promise<{ error?: string }> {
  const r = check(name, items);
  if ("error" in r) return { error: r.error };
  try {
    await prisma.workout.update({ where: { id }, data: { name: r.name, items: JSON.stringify(r.items) } });
  } catch {
    return { error: "Séance introuvable." };
  }
  revalidatePath("/seance");
  return {};
}

export async function deleteWorkout(id: number): Promise<{ error?: string }> {
  try {
    await prisma.workout.delete({ where: { id } });
  } catch {
    return { error: "Séance introuvable." };
  }
  revalidatePath("/seance");
  return {};
}
