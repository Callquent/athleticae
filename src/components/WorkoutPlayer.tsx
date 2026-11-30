"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { REST_KEYFRAMES, REST_TEMPO_MS } from "@/lib/rest";
import type { ExerciseView } from "@/lib/types";
import { formatDuration, workoutSeconds, type WorkoutItem } from "@/lib/workouts";
import FigureSvg from "./FigureSvg";
import Icon from "./Icon";
import { IconButton, QueueEditor, makeItem, type Defaults, type Item } from "./QueueEditor";
import StickFigure from "./StickFigure";

interface Run {
  i: number;
  phase: "work" | "rest";
  left: number;
  paused: boolean;
  done: boolean;
}

function Ring({ left, total, rest }: { left: number; total: number; rest: boolean }) {
  const C = 2 * Math.PI * 44;
  return (
    <div className={rest ? "ring rest" : "ring"} role="timer" aria-label={`${left} secondes restantes`}>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle className="ring-bg" cx="50" cy="50" r="44" />
        <circle
          className="ring-fg" cx="50" cy="50" r="44"
          strokeDasharray={C} strokeDashoffset={C * (1 - Math.min(1, left / Math.max(1, total)))}
          transform="rotate(-90 50 50)"
        />
      </svg>
      <span>{left}</span>
    </div>
  );
}

export default function WorkoutPlayer({
  exercises,
  workout,
}: {
  exercises: ExerciseView[];
  workout: { id: number; name: string; items: WorkoutItem[] };
}) {
  const [defaults, setDefaults] = useState<Defaults>({ work: 30, rest: 15 });
  // Les changements faits pendant la séance ne modifient pas la séance enregistrée
  const [queue, setQueue] = useState<Item[]>(() => workout.items.map((i) => makeItem(i.exId, i)));
  const [run, setRun] = useState<Run | null>(null);

  const queueRef = useRef(queue);
  queueRef.current = queue;

  const byId = new Map(exercises.map((e) => [e.id, e]));
  const active = !!run && !run.paused && !run.done;
  const total = queue.length;

  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => {
      setRun((r) => {
        if (!r || r.paused || r.done) return r;
        if (r.left > 1) return { ...r, left: r.left - 1 };
        const q = queueRef.current;
        const nextItem = q[r.i + 1];
        if (r.phase === "work") {
          if (!nextItem) return { ...r, done: true, left: 0 };
          const rs = q[r.i]?.rest ?? 0;
          return rs > 0 ? { ...r, phase: "rest", left: rs } : { ...r, i: r.i + 1, left: nextItem.work };
        }
        if (!nextItem) return { ...r, done: true, left: 0 };
        return { ...r, phase: "work", i: r.i + 1, left: nextItem.work };
      });
    }, 1000);
    return () => clearInterval(id);
  }, [active]);

  if (!run) {
    return (
      <div className="setup">
        <h1>{workout.name}</h1>
        <p className="estimate">
          {total} exercice{total > 1 ? "s" : ""}, environ {formatDuration(workoutSeconds(queue))}
        </p>
        <ol className="summary">
          {queue.map((q) => {
            const e = byId.get(q.exId);
            if (!e) return null;
            return (
              <li key={q.uid}>
                <FigureSvg pose={e.keyframes[0]} className="q-thumb" label="" />
                <span>
                  <strong>{e.name}</strong>
                  <small>{q.work} s d&apos;effort, {q.rest} s de repos</small>
                </span>
              </li>
            );
          })}
        </ol>
        <div className="prestart-actions">
          <button
            type="button"
            className="primary with-icon"
            disabled={total === 0}
            onClick={() => setRun({ i: 0, phase: "work", left: queue[0].work, paused: false, done: false })}
          >
            <Icon name="play" /> Démarrer la séance
          </button>
          <Link className="btn" href={`/seance/${workout.id}/modifier`}><Icon name="edit" size={16} /> Modifier</Link>
          <Link className="btn" href="/seance">Retour aux séances</Link>
        </div>
      </div>
    );
  }

  if (run.done) {
    return (
      <div className="setup">
        <h1>Séance terminée</h1>
        <p>{total} exercice{total > 1 ? "s" : ""} réalisé{total > 1 ? "s" : ""}. Bien joué.</p>
        <div className="prestart-actions">
          <button type="button" className="primary" onClick={() => setRun(null)}>Refaire la séance</button>
          <Link className="btn" href="/seance">Retour aux séances</Link>
        </div>
      </div>
    );
  }

  const cur = queue[run.i];
  const current = byId.get(cur?.exId ?? -1);
  const next = byId.get(queue[run.i + 1]?.exId ?? -1);
  const resting = run.phase === "rest";
  if (!current || !cur) return null;

  const goNext = () =>
    setRun((r) => {
      if (!r) return r;
      const n = queue[r.i + 1];
      return n ? { ...r, i: r.i + 1, phase: "work", left: n.work } : { ...r, done: true, left: 0 };
    });
  const goPrev = () =>
    setRun((r) => {
      if (!r) return r;
      const idx = Math.max(0, r.i - 1);
      return { ...r, i: idx, phase: "work", left: queue[idx].work };
    });

  return (
    <div className="live">
      <div className="live-main">
        <div className="progress" aria-hidden="true">
          {queue.map((q, idx) => (
            <span key={q.uid} className={idx < run.i ? "seg done" : idx === run.i ? "seg now" : "seg"} />
          ))}
        </div>

        <div className={["live-stage", resting ? "resting" : "", run.paused ? "paused" : ""].join(" ")}>
          <span className={resting ? "badge rest" : "badge"}>{resting ? "Repos" : `Exercice ${run.i + 1} sur ${total}`}</span>
          <Ring left={run.left} total={resting ? cur.rest : cur.work} rest={resting} />
          <StickFigure
            key={resting ? "rest" : current.id}
            keyframes={resting ? REST_KEYFRAMES : current.keyframes}
            tempoMs={resting ? REST_TEMPO_MS : current.tempoMs}
            name={resting ? "Respiration pendant le repos" : current.name}
            controls={false}
            forcePlay
            large
            paused={run.paused}
          />
        </div>

        <div className="live-title">
          {resting ? (
            <>
              <h2>Repos</h2>
              <p>Respirez profondément, buvez une gorgée d&apos;eau.</p>
            </>
          ) : (
            <>
              <h2>{current.name}</h2>
              <p>{current.reps}{next ? `, puis ${next.name}` : ""}</p>
            </>
          )}
        </div>

        {resting && next && (
          <div className="next-card">
            <FigureSvg pose={next.keyframes[0]} className="q-thumb" label="" />
            <span>
              <small>Ensuite</small>
              <strong>{next.name}</strong>
              <em>{next.reps}</em>
            </span>
          </div>
        )}

        <div className="controls">
          <IconButton icon="prev" label="Exercice précédent" className="round" onClick={goPrev} />
          <IconButton icon={run.paused ? "play" : "pause"} label={run.paused ? "Reprendre" : "Pause"} className="round big" onClick={() => setRun({ ...run, paused: !run.paused })} />
          <IconButton icon="next" label="Exercice suivant" className="round" onClick={goNext} />
          <IconButton icon="stop" label="Arrêter la séance" className="round stop" onClick={() => setRun(null)} />
        </div>
      </div>

      <QueueEditor
        exercises={exercises}
        queue={queue}
        setQueue={setQueue}
        locked={run.i}
        current={run.i}
        defaults={defaults}
        setDefaults={setDefaults}
        onJump={(idx) => setRun({ ...run, i: idx, phase: "work", left: queue[idx].work, paused: false })}
      />
    </div>
  );
}
