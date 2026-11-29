export type Pose = [number, number][];

export interface ExerciseView {
  id: number;
  slug: string;
  name: string;
  category: string;
  level: string;
  muscles: string;
  summary: string;
  reps: string;
  tempoMs: number;
  steps: string[];
  tips: string[];
  keyframes: Pose[];
}
