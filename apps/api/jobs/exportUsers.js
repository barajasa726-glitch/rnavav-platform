import cron from "node-cron";
import { PrismaClient } from "@prisma/client";
import { createObjectCsvWriter } from "csv-writer";
import fs from "fs";
import path from "path";

const prisma = new PrismaClient();

async function exportUsers() {
  const outDir = path.join(process.cwd(), "exports");
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const filePath = path.join(outDir, `users-${stamp}.csv`);

  const users = await prisma.user.findMany({
    orderBy: { id: "asc" },
    select: { id: true, email: true, role: true, createdAt: true },
  });

  const csvWriter = createObjectCsvWriter({
    path: filePath,
    header: [
      { id: "id", title: "id" },
      { id: "email", title: "email" },
      { id: "role", title: "role" },
      { id: "createdAt", title: "createdAt" },
    ],
  });

  await csvWriter.writeRecords(users);
  console.log(`🧾 Export listo: ${filePath}`);
}

export function startJobs() {
  // Todos los días 09:00 (hora local)
  cron.schedule("0 9 * * *", exportUsers);
  console.log("⏱️ Cron activo: export users diario 09:00");
}
