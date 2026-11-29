"use client";

import { useEffect, useRef, useState } from "react";
import type { ExerciseView } from "@/lib/types";
import FigureSvg from "./FigureSvg";
import Icon from "./Icon";
import StickFigure from "./StickFigure";
import { REST_KEYFRAMES, REST_TEMPO_MS } from "@/lib/rest";

interface Item {
  uid: number;
  exId: number;
  work: number; // durée d'effort (s)
  rest: number; // repos après l'exercice (s)
}

interface Run {
  i: number;
  phase: "work" | "rest";
  left: number;
  paused: boolean;
  done: boolean;
}

interface Defaults {
  work: number;
  rest: number;
}

let uidSeq = 0;
const makeItem = (exId: number, d: Defaults): Item => ({ uid: ++uidSeq, exId, work: d.work, rest: d.rest });

const fmt = (s: number) => `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, "0")} s`;

function IconButton({
  icon, label, onClick, disabled, className = "",
}: {
  icon: Parameters<typeof Icon>[0]["name"];
  label: string;
  onClick: () => void;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button type="button" className={`icon-btn ${className}`} aria-label={label} title={label} disabled={disabled} onClick={onClick}>
      <Icon name={icon} />
    </button>
  );
}

// Champ numérique qu'on peut effacer et retaper sans que la valeur saute
function NumField({
  value, min, max, onChange, disabled, label,
}: {
  value: number; min: number; max: number; onChange: (n: number) => void; disabled?: boolean; label: string;
}) {
  const [text, setText] = useState(String(value));
  useEffect(() => setText(String(value)), [value]);
  return (
    <input
      type="number"
      inputMode="numeric"
      className="num"
      value={text}
      min={min}
      max={max}
      disabled={disabled}
      aria-label={label}
      onChange={(e) => {
        setText(e.target.value);
        const n = parseInt(e.target.value, 10);
        if (!isNaN(n) && n >= min && n <= max) onChange(n);
      }}
      onBlur={() => {
        const n = parseInt(text, 10);
        const c = isNaN(n) ? value : Math.min(max, Math.max(min, n));
        setText(String(c));
        onChange(c);
      }}
    />
  );
}

function QueueEditor({
  exercises, queue, setQueue, locked, current, onJump, defaults, setDefaults,
}: {
  exercises: ExerciseView[];
  queue: Item[];
  setQueue: (q: Item[]) => void;
  locked: number; // dernier index non modifiable (-1 = tout est modifiable)
  current?: number;
  onJump?: (index: number) => void;
  defaults: Defaults;
  setDefaults: (d: Defaults) => void;
}) {
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [overIdx, setOverIdx] = useState<number | null>(null);
  const byId = new Map(exercises.map((e) => [e.id, e]));

  const move = (from: number, to: number) => {
    if (from === to || from <= locked || to <= locked) return;
    const q = [...queue];
    const [it] = q.splice(from, 1);
    q.splice(to, 0, it);
    setQueue(q);
  };
  const duplicate = (idx: number) => {
    const q = [...queue];
    q.splice(idx + 1, 0, { ...queue[idx], uid: ++uidSeq });
    setQueue(q);
  };
  const update = (idx: number, patch: Partial<Item>) =>
    setQueue(queue.map((it, i) => (i === idx ? { ...it, ...patch } : it)));
  const resetDrag = () => { setDragIdx(null); setOverIdx(null); };

  return (
    <section className="queue">
      <h3>Programme <span>{queue.length} exercice{queue.length > 1 ? "s" : ""}</span></h3>
      {queue.length === 0 && <p className="empty">Choisissez des exercices ci-dessous.</p>}
      <ul>
        {queue.map((it, idx) => {
          const e = byId.get(it.exId);
          if (!e) return null;
          const editable = idx > locked;
          const status = current === undefined ? "" : idx < current ? "done" : idx === current ? "now" : "";
          const cls = ["q-row", status, overIdx === idx && dragIdx !== idx ? "over" : "", dragIdx === idx ? "dragging" : ""].join(" ");
          return (
            <li
              key={it.uid}
              className={cls}
              draggable={editable}
              onDragStart={() => setDragIdx(idx)}
              onDragOver={(ev) => { if (dragIdx !== null && editable) { ev.preventDefault(); setOverIdx(idx); } }}
              onDrop={() => { if (dragIdx !== null) move(dragIdx, idx); resetDrag(); }}
              onDragEnd={resetDrag}
            >
              <span className={editable ? "grip" : "grip off"} title={editable ? "Glisser pour déplacer" : ""}>
                <Icon name="grip" />
              </span>
              <FigureSvg pose={e.keyframes[0]} className="q-thumb" label="" />
              <span className="q-name">
                <strong>{e.name}</strong>
                <small>{status === "done" ? "Fait" : status === "now" ? "En cours" : e.reps}</small>
              </span>
              <span className="q-actions">
                {onJump && editable && <IconButton icon="play" label={`Faire ${e.name} maintenant`} onClick={() => onJump(idx)} />}
                <IconButton icon="up" label={`Monter ${e.name}`} disabled={!editable || idx - 1 <= locked} onClick={() => move(idx, idx - 1)} />
                <IconButton icon="down" label={`Descendre ${e.name}`} disabled={!editable || idx >= queue.length - 1} onClick={() => move(idx, idx + 1)} />
                <IconButton icon="copy" label={`Répéter ${e.name}`} onClick={() => duplicate(idx)} />
                <IconButton icon="trash" label={`Retirer ${e.name}`} disabled={!editable} onClick={() => setQueue(queue.filter((_, i) => i !== idx))} />
              </span>
              <span className="q-times">
                <label>
                  Effort
                  <NumField value={it.work} min={5} max={600} disabled={!editable} label={`Effort de ${e.name} en secondes`} onChange={(n) => update(idx, { work: n })} />
                  s
                </label>
                <label>
                  Repos
                  <NumField value={it.rest} min={0} max={600} disabled={!editable} label={`Repos après ${e.name} en secondes`} onChange={(n) => update(idx, { rest: n })} />
                  s
                </label>
              </span>
            </li>
          );
        })}
      </ul>

      <details className="adder" open={current === undefined ? true : undefined}>
        <summary>Ajouter un exercice</summary>
        <div className="adder-times">
          <span>Durées des nouveaux ajouts</span>
          <label>
            Effort <NumField value={defaults.work} min={5} max={600} label="Effort des nouveaux ajouts en secondes" onChange={(n) => setDefaults({ ...defaults, work: n })} /> s
          </label>
          <label>
            Repos <NumField value={defaults.rest} min={0} max={600} label="Repos des nouveaux ajouts en secondes" onChange={(n) => setDefaults({ ...defaults, rest: n })} /> s
          </label>
          <button
            type="button"
            className="mini-text"
            onClick={() => setQueue(queue.map((q, i) => (i > locked ? { ...q, work: defaults.work, rest: defaults.rest } : q)))}
          >
            {current === undefined ? "Appliquer à tous" : "Appliquer aux suivants"}
          </button>
        </div>
        <div className="picker-grid">
          {exercises.map((e) => {
            const count = queue.filter((q) => q.exId === e.id).length;
            return (
              <button
                key={e.id}
                type="button"
                className="pick"
                aria-label={`Ajouter ${e.name}`}
                onClick={() => setQueue([...queue, makeItem(e.id, defaults)])}
              >
                {count > 0 && <span className="pick-count">×{count}</span>}
                <FigureSvg pose={e.keyframes[e.keyframes.length - 1]} className="pick-fig" label="" />
                <span className="pick-name">{e.name}</span>
                <span className="pick-plus"><Icon name="plus" size={14} /></span>
              </button>
            );
          })}
        </div>

      </details>
    </section>
  );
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

export default function WorkoutPlayer({ exercises }: { exercises: ExerciseView[] }) {
  const [defaults, setDefaults] = useState<Defaults>({ work: 30, rest: 15 });
  const [queue, setQueue] = useState<Item[]>(() => exercises.map((e) => makeItem(e.id, { work: 30, rest: 15 })));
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
    const totalSeconds = queue.reduce((s, q) => s + q.work + q.rest, 0) - (queue.at(-1)?.rest ?? 0);
    return (
      <div className="setup">
        <QueueEditor exercises={exercises} queue={queue} setQueue={setQueue} locked={-1} defaults={defaults} setDefaults={setDefaults} />
        {total > 0 && <p className="estimate">Durée estimée : {fmt(Math.max(0, totalSeconds))}</p>}
        <button
          type="button"
          className="primary with-icon"
          disabled={total === 0}
          onClick={() => setRun({ i: 0, phase: "work", left: queue[0].work, paused: false, done: false })}
        >
          <Icon name="play" /> Démarrer la séance
        </button>
      </div>
    );
  }

  if (run.done) {
    return (
      <div className="setup">
        <h2>Séance terminée</h2>
        <p>{total} exercice{total > 1 ? "s" : ""} réalisé{total > 1 ? "s" : ""}. Bien joué.</p>
        <button type="button" className="primary" onClick={() => setRun(null)}>Refaire une séance</button>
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
