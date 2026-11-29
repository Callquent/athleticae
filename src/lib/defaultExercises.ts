type P = [number, number];
// Une position = 11 points :
// [tête, cou, bassin, coudeA, mainA, coudeB, mainB, genouA, piedA, genouB, piedB]
// A = membres proches de l'écran, B = membres éloignés.
type Pose = P[];

// Vue de profil : les membres éloignés sont décalés de ceux du premier plan
const side = (
  head: P, neck: P, hip: P,
  arm: [P, P], leg: [P, P],
  legFar?: [P, P]
): Pose => {
  const sh = (p: P): P => [p[0] - 6, p[1]];
  return [
    head, neck, hip,
    arm[0], arm[1], sh(arm[0]), sh(arm[1]),
    leg[0], leg[1], ...(legFar ?? [sh(leg[0]), sh(leg[1])]),
  ];
};

export const defaultExercises = [
  {
    slug: "squat",
    name: "Squat",
    category: "Jambes",
    level: "Débutant",
    muscles: "Cuisses, fessiers",
    summary: "Le mouvement de base pour renforcer le bas du corps.",
    reps: "3 × 12",
    tempoMs: 1100,
    steps: [
      "Placez les pieds à la largeur des épaules, pointes légèrement ouvertes.",
      "Ouvrez la poitrine, regardez devant vous et tendez les bras à l'horizontale.",
      "Envoyez les fesses vers l'arrière et descendez jusqu'à ce que les cuisses soient parallèles au sol.",
      "Poussez dans les talons pour remonter, sans verrouiller les genoux.",
    ],
    tips: [
      "Gardez le dos droit, sans l'arrondir.",
      "Les genoux suivent la direction des pieds.",
      "Les talons restent collés au sol.",
    ],
    keyframes: [
      side([100, 34], [100, 52], [100, 100], [[100, 76], [102, 98]], [[102, 140], [100, 178]]),
      side([108, 78], [100, 95], [78, 138], [[120, 96], [140, 94]], [[116, 136], [104, 178]]),
    ],
  },
  {
    slug: "pompes",
    name: "Pompes",
    category: "Haut du corps",
    level: "Intermédiaire",
    muscles: "Pectoraux, épaules, triceps",
    summary: "Un classique pour la poitrine, les épaules et les bras.",
    reps: "3 × 8",
    tempoMs: 1000,
    steps: [
      "Placez les mains sous les épaules, le corps aligné de la tête aux talons.",
      "Contractez les abdos et les fessiers pour garder le corps gainé.",
      "Fléchissez les coudes, proches du buste, jusqu'à frôler le sol avec la poitrine.",
      "Poussez fort dans les mains pour revenir en position haute.",
    ],
    tips: [
      "Trop dur ? Faites-les sur les genoux.",
      "Ne creusez pas le bas du dos.",
      "Inspirez en descendant, soufflez en poussant.",
    ],
    keyframes: [
      side([150, 112], [135, 122], [82, 148], [[137, 150], [140, 177]], [[53, 162], [24, 176]]),
      side([151, 155], [135, 160], [82, 168], [[118, 170], [140, 177]], [[53, 172], [24, 176]]),
    ],
  },
  {
    slug: "jumping-jacks",
    name: "Jumping jacks",
    category: "Cardio",
    level: "Débutant",
    muscles: "Corps entier, cardio",
    summary: "Un échauffement simple qui fait monter le rythme cardiaque.",
    reps: "3 × 30 s",
    tempoMs: 450,
    steps: [
      "Debout, pieds joints, bras le long du corps.",
      "Sautez en écartant les jambes et levez les bras au-dessus de la tête.",
      "Sautez à nouveau pour revenir à la position de départ.",
      "Enchaînez à un rythme régulier.",
    ],
    tips: [
      "Atterrissez sur l'avant des pieds, genoux souples.",
      "Version sans saut : faites un pas sur le côté, un bras en l'air.",
    ],
    keyframes: [
      [[100, 36], [100, 54], [100, 100], [86, 78], [88, 100], [114, 78], [112, 100], [95, 140], [94, 178], [105, 140], [106, 178]],
      [[100, 26], [100, 44], [100, 90], [72, 44], [58, 22], [128, 44], [142, 22], [78, 128], [62, 166], [122, 128], [138, 166]],
    ],
  },
  {
    slug: "fentes",
    name: "Fentes avant",
    category: "Jambes",
    level: "Débutant",
    muscles: "Cuisses, fessiers, équilibre",
    summary: "Travaille chaque jambe séparément, idéal pour l'équilibre.",
    reps: "3 × 10 par jambe",
    tempoMs: 1100,
    steps: [
      "Debout, les mains sur les hanches.",
      "Faites un grand pas en avant.",
      "Fléchissez les deux genoux jusqu'à environ 90°, le genou arrière près du sol.",
      "Poussez dans le pied avant pour revenir, puis changez de jambe.",
    ],
    tips: [
      "Le buste reste droit.",
      "Le genou avant reste au-dessus de la cheville.",
    ],
    keyframes: [
      side([100, 34], [100, 52], [100, 100], [[112, 78], [102, 94]], [[102, 140], [100, 178]]),
      side([100, 56], [100, 74], [100, 118], [[114, 98], [102, 112]], [[134, 128], [128, 176]], [[80, 158], [58, 177]]),
    ],
  },
  {
    slug: "gainage",
    name: "Gainage (planche)",
    category: "Abdos et gainage",
    level: "Débutant",
    muscles: "Abdominaux, dos, épaules",
    summary: "Tenir la position pour renforcer toute la sangle abdominale.",
    reps: "3 × 30 s",
    tempoMs: 1500,
    steps: [
      "Posez les avant-bras au sol, coudes sous les épaules.",
      "Tendez les jambes en arrière, sur la pointe des pieds.",
      "Alignez le corps de la tête aux talons et serrez les abdos.",
      "Tenez la position en respirant calmement.",
    ],
    tips: [
      "Le bassin ne descend pas et ne monte pas.",
      "Regardez le sol, la nuque dans le prolongement du dos.",
    ],
    keyframes: [
      side([148, 128], [130, 140], [78, 157], [[130, 172], [150, 172]], [[50, 167], [22, 176]]),
      side([148, 127], [130, 139], [78, 153], [[130, 172], [150, 172]], [[50, 165], [22, 176]]),
    ],
  },
];

