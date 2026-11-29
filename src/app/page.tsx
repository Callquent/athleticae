import ExerciseBrowser from "@/components/ExerciseBrowser";
import { toView } from "@/lib/exercises";
import { ensureExercises } from "@/lib/ensureExercises";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function Home() {
  await ensureExercises();
  const rows = await prisma.exercise.findMany({ orderBy: { id: "asc" } });
  return (
    <>
      <section className="intro">
        <h1>Choisissez un exercice</h1>
        <p>Chaque mouvement est animé pas à pas par un bonhomme.</p>
      </section>
      <ExerciseBrowser exercises={rows.map(toView)} />
    </>
  );
}
