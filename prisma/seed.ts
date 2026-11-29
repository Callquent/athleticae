import { PrismaClient } from "@prisma/client";
import { upsertDefaults } from "../src/lib/ensureExercises";

const prisma = new PrismaClient();

upsertDefaults(prisma)
  .then(() => console.log("Exercices par défaut en base."))
  .finally(() => prisma.$disconnect());
