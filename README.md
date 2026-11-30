# Athleticae : exercices sportifs avec bonhomme animé

Next.js 15 (App Router) + Prisma + SQLite.

## Démarrage

```bash
npm install
npm run setup     # crée la base SQLite (prisma/dev.db) et ajoute les exercices
npm run dev
```

## Ajouter un exercice

Dans `prisma/seed.ts`, ajoutez un objet au tableau `exercises` puis lancez `npm run db:seed`.
Une position du bonhomme = 11 points [x, y] dans une zone de 200 × 200 :
tête, cou, bassin, coude A, main A, coude B, main B, genou A, pied A, genou B, pied B.
Donnez au moins deux positions (départ et fin) : l'animation fait l'aller-retour.
