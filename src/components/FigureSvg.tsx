import type { Pose } from "@/lib/types";

const pts = (...p: [number, number][]) =>
  p.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");

export default function FigureSvg({
  pose,
  className,
  label,
}: {
  pose: Pose;
  className?: string;
  label: string;
}) {
  const [head, neck, hip, eA, hA, eB, hB, kA, fA, kB, fB] = pose;
  return (
    <svg viewBox="0 0 200 200" className={className} role="img" aria-label={label}>
      <ellipse cx="100" cy="185" rx="72" ry="4" className="fig-shadow" />
      <g className="fig-far">
        <polyline points={pts(neck, eB, hB)} />
        <polyline points={pts(hip, kB, fB)} />
      </g>
      <polyline className="fig-torso" points={pts(neck, hip)} />
      <g className="fig-near">
        <polyline points={pts(neck, eA, hA)} />
        <polyline points={pts(hip, kA, fA)} />
      </g>
      <circle className="fig-head" cx={head[0]} cy={head[1]} r="11" />
    </svg>
  );
}
