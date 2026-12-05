"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";
import { CATEGORY_COLOR_PRESETS } from "@/lib/task-constants";
import { categorySchema } from "@/lib/validation";

type Result = { ok: true } | { ok: false; error: string };

const ALLOWED_COLORS = new Set<string>(CATEGORY_COLOR_PRESETS.map((c) => c.value));

function toSlug(label: string): string {
  return label
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

function revalidateCategoryPaths() {
  revalidatePath("/admin/categories");
  revalidatePath("/tasks");
  revalidatePath("/week");
  revalidatePath("/my-tasks");
  revalidatePath("/dashboard");
}

export async function createCategory(input: unknown): Promise<Result> {
  await requireAdmin();
  const parsed = categorySchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid category" };
  }

  const label = parsed.data.label;
  const color = ALLOWED_COLORS.has(parsed.data.color)
    ? parsed.data.color
    : CATEGORY_COLOR_PRESETS[0].value;
  const slug = toSlug(label);
  if (!slug) {
    return { ok: false, error: "Category name must contain letters or numbers" };
  }

  const existing = await prisma.category.findFirst({
    where: {
      OR: [
        { slug },
        { label: { equals: label, mode: "insensitive" } },
      ],
    },
    select: { id: true },
  });
  if (existing) {
    return { ok: false, error: "A category with this name already exists" };
  }

  await prisma.category.create({
    data: { slug, label, color, isDefault: false },
  });

  revalidateCategoryPaths();
  return { ok: true };
}

export async function updateCategory(id: string, input: unknown): Promise<Result> {
  await requireAdmin();
  const parsed = categorySchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid category" };
  }

  const label = parsed.data.label;
  const color = ALLOWED_COLORS.has(parsed.data.color)
    ? parsed.data.color
    : CATEGORY_COLOR_PRESETS[0].value;

  const duplicate = await prisma.category.findFirst({
    where: {
      id: { not: id },
      label: { equals: label, mode: "insensitive" },
    },
    select: { id: true },
  });
  if (duplicate) {
    return { ok: false, error: "Another category already uses that name" };
  }

  await prisma.category.update({
    where: { id },
    data: { label, color },
  });

  revalidateCategoryPaths();
  return { ok: true };
}

export async function deleteCategory(id: string): Promise<Result> {
  await requireAdmin();

  const cat = await prisma.category.findUnique({
    where: { id },
    select: { id: true, slug: true, label: true },
  });
  if (!cat) {
    return { ok: false, error: "Category not found" };
  }

  const usedCount = await prisma.task.count({
    where: { category: cat.slug },
  });
  if (usedCount > 0) {
    return {
      ok: false,
      error: `Cannot delete "${cat.label}" because ${usedCount} task(s) use it`,
    };
  }

  const totalCount = await prisma.category.count();
  if (totalCount <= 1) {
    return { ok: false, error: "At least one category must remain" };
  }

  await prisma.category.delete({ where: { id } });
  revalidateCategoryPaths();
  return { ok: true };
}
