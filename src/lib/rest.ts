import type { Pose } from "./types";

// Animation de repos : respiration profonde (bras qui montent à l'inspiration,
// qui redescendent à l'expiration). Même format qu'un exercice : 11 points.
export const REST_TEMPO_MS = 2200;

export const REST_KEYFRAMES: Pose[] = [
  // expiration : bras le long du corps
  [[102, 37], [100, 54], [100, 101], [100, 78], [102, 100], [94, 78], [96, 100], [102, 140], [100, 178], [96, 140], [94, 178]],
  // inspiration : bras levés au-dessus de la tête
  [[100, 32], [100, 50], [100, 98], [106, 28], [106, 6], [100, 28], [100, 6], [102, 140], [100, 178], [96, 140], [94, 178]],
];
