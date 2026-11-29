import WorkoutPlayer from "@/components/WorkoutPlayer";
import { toView } from "@/lib/exercises";
import { ensureExercises } from "@/lib/ensureExercises";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function SeancePage() {
  await ensureExercises();
  const rows = await prisma.exercise.findMany({ orderBy: { id: "asc" } });
  return (
    <>
      <section className="intro">
        <h1>Séance guidée</h1>
        <p>Les exercices s'enchaînent avec un minuteur d'effort et de repos.</p>
      </section>
      <WorkoutPlayer exercises={rows.map(toView)} />
    </>
  );
}
