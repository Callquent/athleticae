"use client";

import { useEffect, useState } from "react";
import type { ExerciseView } from "@/lib/types";
import FigureSvg from "./FigureSvg";
import Icon from "./Icon";

export interface Item {
  uid: number;
  exId: number;
  work: number; // durée d'effort (s)
  rest: number; // repos après l'exercice (s)
}

export interface Defaults {
  work: number;
  rest: number;
}

let uidSeq = 0;
export const makeItem = (exId: number, d: Defaults): Item => ({ uid: ++uidSeq, exId, work: d.work, rest: d.rest });

export function IconButton({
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
export function NumField({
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

export function QueueEditor({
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
