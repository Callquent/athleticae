"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { createWorkout, deleteWorkout, updateWorkout } from "@/app/seance/actions";
import type { ExerciseView } from "@/lib/types";
import { formatDuration, workoutSeconds, type WorkoutItem } from "@/lib/workouts";
import { QueueEditor, makeItem, type Defaults, type Item } from "./QueueEditor";

export default function WorkoutEditor({
  exercises,
  workout,
}: {
  exercises: ExerciseView[];
  workout?: { id: number; name: string; items: WorkoutItem[] };
}) {
  const router = useRouter();
  const [name, setName] = useState(workout?.name ?? "");
  const [defaults, setDefaults] = useState<Defaults>({ work: 30, rest: 15 });
  const [queue, setQueue] = useState<Item[]>(() => (workout?.items ?? []).map((i) => makeItem(i.exId, i)));
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  const save = () => {
    if (!name.trim()) return setError("Donnez un nom à la séance.");
    if (queue.length === 0) return setError("Ajoutez au moins un exercice.");
    setError("");
    start(async () => {
      const items = queue.map(({ exId, work, rest }) => ({ exId, work, rest }));
      const res = workout ? await updateWorkout(workout.id, name, items) : await createWorkout(name, items);
      if (res.error) return setError(res.error);
      router.push("/seance");
      router.refresh();
    });
  };

  const remove = () => {
    if (!workout || !window.confirm(`Supprimer la séance « ${workout.name} » ?`)) return;
    start(async () => {
      const res = await deleteWorkout(workout.id);
      if (res.error) return setError(res.error);
      router.push("/seance");
      router.refresh();
    });
  };

  return (
    <div className="setup">
      <h1>{workout ? "Modifier la séance" : "Nouvelle séance"}</h1>

      <label className="field">
        Nom de la séance
        <input
          type="text"
          value={name}
          maxLength={80}
          placeholder="Par exemple : Jambes du lundi"
          onChange={(e) => setName(e.target.value)}
        />
      </label>

      <QueueEditor exercises={exercises} queue={queue} setQueue={setQueue} locked={-1} defaults={defaults} setDefaults={setDefaults} />

      {queue.length > 0 && (
        <p className="estimate">
          {queue.length} exercice{queue.length > 1 ? "s" : ""}, environ {formatDuration(workoutSeconds(queue))}
        </p>
      )}
      {error && <p className="error" role="alert">{error}</p>}

      <div className="prestart-actions">
        <button type="button" className="primary" disabled={pending} onClick={save}>
          {pending ? "Enregistrement…" : "Enregistrer"}
        </button>
        <Link className="btn" href="/seance">Annuler</Link>
        {workout && (
          <button type="button" className="btn danger" disabled={pending} onClick={remove}>Supprimer la séance</button>
        )}
      </div>
    </div>
  );
}
