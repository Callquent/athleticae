import WorkoutEditor from "@/components/WorkoutEditor";
import { ensureExercises } from "@/lib/ensureExercises";
import { toView } from "@/lib/exercises";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function NouvelleSeancePage() {
  await ensureExercises();
  const rows = await prisma.exercise.findMany({ orderBy: { id: "asc" } });
  return <WorkoutEditor exercises={rows.map(toView)} />;
}
