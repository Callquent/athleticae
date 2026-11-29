import Link from "next/link";
import { notFound } from "next/navigation";
import StickFigure from "@/components/StickFigure";
import { toView } from "@/lib/exercises";
import { ensureExercises } from "@/lib/ensureExercises";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function ExercisePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  await ensureExercises();
  const row = await prisma.exercise.findUnique({ where: { slug } });
  if (!row) notFound();
  const e = toView(row);

  return (
    <article className="detail">
      <Link href="/" className="back">Retour aux exercices</Link>
      <div className="detail-grid">
        <StickFigure keyframes={e.keyframes} tempoMs={e.tempoMs} name={e.name} />
        <div>
          <h1>{e.name}</h1>
          <p className="lead">{e.summary}</p>
          <p className="meta">{e.level}, {e.muscles}. Objectif : {e.reps}.</p>

          <h2>Comment faire</h2>
          <ol className="steps">
            {e.steps.map((s, i) => <li key={i}>{s}</li>)}
          </ol>

          <h2>Conseils</h2>
          <ul className="tips">
            {e.tips.map((t, i) => <li key={i}>{t}</li>)}
          </ul>
        </div>
      </div>
    </article>
  );
}
