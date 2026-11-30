import { notFound } from "next/navigation";
import WorkoutEditor from "@/components/WorkoutEditor";
import { ensureExercises } from "@/lib/ensureExercises";
import { toView } from "@/lib/exercises";
import { prisma } from "@/lib/prisma";
import { parseItems } from "@/lib/workouts";

export const dynamic = "force-dynamic";

export default async function ModifierSeancePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const wid = Number(id);
  if (!Number.isInteger(wid)) notFound();
  await ensureExercises();
  const [row, exRows] = await Promise.all([
    prisma.workout.findUnique({ where: { id: wid } }),
    prisma.exercise.findMany({ orderBy: { id: "asc" } }),
  ]);
  if (!row) notFound();
  const exercises = exRows.map(toView);
  const ids = new Set(exercises.map((e) => e.id));
  const items = parseItems(row.items).filter((i) => ids.has(i.exId));
  return <WorkoutEditor exercises={exercises} workout={{ id: row.id, name: row.name, items }} />;
}
