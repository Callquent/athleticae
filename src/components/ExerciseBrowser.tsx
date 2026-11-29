"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { ExerciseView } from "@/lib/types";
import FigureSvg from "./FigureSvg";

export default function ExerciseBrowser({ exercises }: { exercises: ExerciseView[] }) {
  const [category, setCategory] = useState("Tous");
  const [query, setQuery] = useState("");

  const categories = useMemo(
    () => ["Tous", ...Array.from(new Set(exercises.map((e) => e.category)))],
    [exercises]
  );

  const filtered = exercises.filter(
    (e) =>
      (category === "Tous" || e.category === category) &&
      `${e.name} ${e.muscles}`.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <>
      <div className="filters">
        <input
          type="search"
          placeholder="Rechercher un exercice ou un muscle"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Rechercher un exercice"
        />
        <div className="chips">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              className={c === category ? "chip on" : "chip"}
              onClick={() => setCategory(c)}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="empty">Aucun exercice ne correspond. Essayez un autre mot ou une autre catégorie.</p>
      ) : (
        <ul className="grid">
          {filtered.map((e) => (
            <li key={e.id}>
              <Link href={`/exercices/${e.slug}`} className="card">
                <FigureSvg pose={e.keyframes[0]} className="thumb" label="" />
                <div>
                  <h2>{e.name}</h2>
                  <p>{e.muscles}</p>
                  <p className="meta">{e.level}, {e.reps}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
