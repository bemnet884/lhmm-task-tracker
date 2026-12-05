import "dotenv/config";
import { readFileSync } from "fs";
import { resolve } from "path";
import { gunzipSync } from "zlib";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

function parseArgs() {
  const args = process.argv.slice(2);
  const confirm = args.includes("--confirm");
  const fileArg = args.find((a) => !a.startsWith("--"));
  return { confirm, fileArg };
}

async function main() {
  const { confirm, fileArg } = parseArgs();
  if (!fileArg) {
    console.error("Usage: npm run db:restore -- <path-to-backup.json.gz> --confirm");
    process.exit(1);
  }
  if (!confirm) {
    console.error("Refusing to overwrite database without --confirm flag.");
    process.exit(1);
  }

  const fullPath = resolve(fileArg);
  const raw = readFileSync(fullPath);
  const jsonText = fullPath.endsWith(".gz")
    ? gunzipSync(raw).toString("utf8")
    : raw.toString("utf8");
  const backup = JSON.parse(jsonText);

  if (backup?.version !== 1 || !backup?.data) {
    throw new Error("Unsupported or invalid backup format.");
  }

  const {
    users = [],
    accounts = [],
    sessions = [],
    verifications = [],
    categories = [],
    tasks = [],
    taskAssignees = [],
    comments = [],
    notifications = [],
  } = backup.data;

  await prisma.$transaction(
    async (tx) => {
      await tx.notification.deleteMany({});
      await tx.comment.deleteMany({});
      await tx.taskAssignee.deleteMany({});
      await tx.task.deleteMany({});
      await tx.category.deleteMany({});
      await tx.verification.deleteMany({});
      await tx.session.deleteMany({});
      await tx.account.deleteMany({});
      await tx.user.deleteMany({});

      if (users.length) await tx.user.createMany({ data: users });
      if (accounts.length) await tx.account.createMany({ data: accounts });
      if (sessions.length) await tx.session.createMany({ data: sessions });
      if (verifications.length) await tx.verification.createMany({ data: verifications });
      if (categories.length) await tx.category.createMany({ data: categories });
      if (tasks.length) await tx.task.createMany({ data: tasks });
      if (taskAssignees.length) await tx.taskAssignee.createMany({ data: taskAssignees });
      if (comments.length) await tx.comment.createMany({ data: comments });
      if (notifications.length) await tx.notification.createMany({ data: notifications });
    },
    { maxWait: 10000, timeout: 60000 }
  );

  console.log(`Restore complete from ${fullPath} (backup created ${backup.createdAt}).`);
}

main()
  .catch((err) => {
    console.error("Restore failed:", err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
