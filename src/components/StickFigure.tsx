"use client";

import { useEffect, useRef, useState } from "react";
import type { Pose } from "@/lib/types";
import FigureSvg from "./FigureSvg";

const mix = (a: Pose, b: Pose, t: number): Pose =>
  a.map(([x, y], i) => [x + (b[i][0] - x) * t, y + (b[i][1] - y) * t] as [number, number]);

// Petite pause aux deux extrémités, puis transition douce
const ease = (f: number) => {
  const g = Math.min(1, Math.max(0, (f - 0.12) / 0.76));
  return g * g * (3 - 2 * g);
};

export default function StickFigure({
  keyframes,
  tempoMs,
  name,
  controls = true,
  forcePlay = false,
  large = false,
  paused = false,
}: {
  keyframes: Pose[];
  tempoMs: number;
  name: string;
  controls?: boolean;
  forcePlay?: boolean;
  large?: boolean;
  paused?: boolean;
}) {
  const [pose, setPose] = useState<Pose>(keyframes[0]);
  const [playing, setPlaying] = useState(true);
  const running = playing && !paused;
  const elapsed = useRef(0);
  const raf = useRef(0);

  // Respecte la préférence « réduire les animations »
  useEffect(() => {
    if (!forcePlay && window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(false);
  }, [forcePlay]);

  useEffect(() => {
    if (!running || keyframes.length < 2) return;
    let last = performance.now();
    const n = keyframes.length;
    const loop = (now: number) => {
      elapsed.current += Math.max(0, now - last);
      last = now;
      const seg = 2 * (n - 1); // aller-retour entre les positions
      const pos = (elapsed.current / tempoMs) % seg;
      const i = Math.floor(pos);
      const a = i < n - 1 ? i : seg - i;
      const b = i < n - 1 ? i + 1 : seg - i - 1;
      setPose(mix(keyframes[a], keyframes[b], ease(pos - i)));
      raf.current = requestAnimationFrame(loop);
    };
    raf.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf.current);
  }, [running, keyframes, tempoMs]);

  const show = (index: number) => {
    setPlaying(false);
    setPose(keyframes[index]);
    elapsed.current = index === 0 ? 0 : tempoMs * index;
  };

  return (
    <div className={large ? "stage large" : "stage"}>
      <FigureSvg pose={pose} className="figure" label={`Bonhomme qui réalise : ${name}`} />
      {controls && (
        <div className="stage-controls">
          <button type="button" onClick={() => setPlaying((p) => !p)}>
            {playing ? "Pause" : "Lecture"}
          </button>
          <button type="button" onClick={() => show(0)}>Départ</button>
          <button type="button" onClick={() => show(keyframes.length - 1)}>Position basse</button>
        </div>
      )}
    </div>
  );
}
