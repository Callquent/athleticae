import Link from "next/link";
import Icon from "@/components/Icon";
import WorkoutList from "@/components/WorkoutList";
import { ensureExercises } from "@/lib/ensureExercises";
import { toView } from "@/lib/exercises";
import { prisma } from "@/lib/prisma";
import { parseItems, workoutSeconds } from "@/lib/workouts";

export const dynamic = "force-dynamic";

export default async function SeancesPage() {
  await ensureExercises();
  const [exRows, wRows] = await Promise.all([
    prisma.exercise.findMany(),
    prisma.workout.findMany({ orderBy: { updatedAt: "desc" } }),
  ]);
  const byId = new Map(exRows.map((r) => [r.id, toView(r)]));

  const workouts = wRows.map((w) => {
    const items = parseItems(w.items).filter((i) => byId.has(i.exId));
    const thumbs = [...new Set(items.map((i) => i.exId))].slice(0, 4).map((id) => byId.get(id)!.keyframes[0]);
    return { id: w.id, name: w.name, count: items.length, seconds: workoutSeconds(items), thumbs };
  });

  return (
    <>
      <section className="page-head">
        <div>
          <h1>Mes séances</h1>
          <p>Lancez une séance enregistrée ou créez-en une nouvelle.</p>
        </div>
        {workouts.length > 0 && (
          <Link className="btn primary" href="/seance/nouvelle"><Icon name="plus" size={16} /> Nouvelle séance</Link>
        )}
      </section>
      <WorkoutList workouts={workouts} />
    </>
  );
}
