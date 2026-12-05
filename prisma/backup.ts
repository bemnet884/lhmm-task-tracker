import "dotenv/config";
import { mkdirSync, writeFileSync } from "fs";
import { dirname, resolve } from "path";
import { gzipSync } from "zlib";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

function parseOutArg(): string | null {
  const idx = process.argv.indexOf("--out");
  if (idx !== -1 && process.argv[idx + 1]) {
    return process.argv[idx + 1];
  }
  return null;
}

function timestampSlug(date = new Date()): string {
  return date.toISOString().replace(/[:.]/g, "-").replace("T", "_").slice(0, 19);
}

async function main() {
  const [
    users,
    accounts,
    sessions,
    verifications,
    categories,
    tasks,
    taskAssignees,
    comments,
    notifications,
  ] = await Promise.all([
    prisma.user.findMany({ orderBy: { createdAt: "asc" } }),
    prisma.account.findMany({ orderBy: { createdAt: "asc" } }),
    prisma.session.findMany({ orderBy: { createdAt: "asc" } }),
    prisma.verification.findMany({ orderBy: { createdAt: "asc" } }),
    prisma.category.findMany({ orderBy: { createdAt: "asc" } }),
    prisma.task.findMany({ orderBy: { createdAt: "asc" } }),
    prisma.taskAssignee.findMany(),
    prisma.comment.findMany({ orderBy: { createdAt: "asc" } }),
    prisma.notification.findMany({ orderBy: { createdAt: "asc" } }),
  ]);

  const payload = {
    version: 1,
    createdAt: new Date().toISOString(),
    counts: {
      users: users.length,
      accounts: accounts.length,
      sessions: sessions.length,
      verifications: verifications.length,
      categories: categories.length,
      tasks: tasks.length,
      taskAssignees: taskAssignees.length,
      comments: comments.length,
      notifications: notifications.length,
    },
    data: {
      users,
      accounts,
      sessions,
      verifications,
      categories,
      tasks,
      taskAssignees,
      comments,
      notifications,
    },
  };

  const outPath = resolve(
    parseOutArg() ?? `backups/backup-${timestampSlug()}.json.gz`
  );
  mkdirSync(dirname(outPath), { recursive: true });

  const compressed = gzipSync(Buffer.from(JSON.stringify(payload), "utf8"), {
    level: 9,
  });
  writeFileSync(outPath, compressed);

  console.log(`Backup written: ${outPath} (${compressed.byteLength} bytes)`);
  console.log("Counts:", payload.counts);
}

main()
  .catch((err) => {
    console.error("Backup failed:", err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
