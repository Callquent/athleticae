"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { deleteWorkout } from "@/app/seance/actions";
import type { Pose } from "@/lib/types";
import { formatDuration } from "@/lib/workouts";
import FigureSvg from "./FigureSvg";
import Icon from "./Icon";

export interface WorkoutSummary {
  id: number;
  name: string;
  count: number;
  seconds: number;
  thumbs: Pose[];
}

export default function WorkoutList({ workouts }: { workouts: WorkoutSummary[] }) {
  const router = useRouter();
  const [pending, start] = useTransition();

  const remove = (w: WorkoutSummary) => {
    if (!window.confirm(`Supprimer la séance « ${w.name} » ?`)) return;
    start(async () => {
      await deleteWorkout(w.id);
      router.refresh();
    });
  };

  if (workouts.length === 0) {
    return (
      <div className="empty-state">
        <p>Aucune séance pour l&apos;instant.</p>
        <p>Créez votre première séance pour la retrouver ici et la lancer en un clic.</p>
        <Link className="btn primary" href="/seance/nouvelle"><Icon name="plus" size={16} /> Créer une séance</Link>
      </div>
    );
  }

  return (
    <ul className="workout-grid">
      {workouts.map((w) => (
        <li key={w.id} className="workout-card">
          <div className="thumbs">
            {w.thumbs.map((p, i) => <FigureSvg key={i} pose={p} className="q-thumb" label="" />)}
          </div>
          <h2>{w.name}</h2>
          <p className="meta">
            {w.count} exercice{w.count > 1 ? "s" : ""}, environ {formatDuration(w.seconds)}
          </p>
          <div className="card-actions">
            {w.count > 0 && (
              <Link className="btn primary" href={`/seance/${w.id}`}><Icon name="play" size={16} /> Lancer</Link>
            )}
            <Link className="btn" href={`/seance/${w.id}/modifier`}><Icon name="edit" size={16} /> Modifier</Link>
            <button type="button" className="btn danger" disabled={pending} onClick={() => remove(w)}>
              <Icon name="trash" size={16} /> Supprimer
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
