import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";
import { getCategories } from "@/lib/task-queries";
import { CategoriesManager } from "./categories-manager";

export default async function CategoriesPage() {
  await requireAdmin();

  const [categories, groupedCounts] = await Promise.all([
    getCategories(),
    prisma.task.groupBy({
      by: ["category"],
      _count: { _all: true },
    }),
  ]);

  const countsBySlug = Object.fromEntries(
    groupedCounts.map((g) => [g.category, g._count._all])
  );

  const items = categories.map((c) => ({
    ...c,
    taskCount: countsBySlug[c.slug] ?? 0,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Categories</h1>
        <p className="text-sm text-muted-foreground">
          Manage task categories available when creating or filtering tasks.
        </p>
      </div>
      <CategoriesManager categories={items} />
    </div>
  );
}
