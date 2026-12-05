export type CategoryItem = {
  id: string;
  slug: string;
  label: string;
  color: string;
  isDefault: boolean;
};

export type CategoryMeta = {
  label: string;
  color: string;
};

export type CategoryMap = Record<string, CategoryMeta>;

export const CATEGORY_COLOR_PRESETS = [
  { name: "Blue", value: "bg-blue-100 text-blue-800" },
  { name: "Purple", value: "bg-purple-100 text-purple-800" },
  { name: "Pink", value: "bg-pink-100 text-pink-800" },
  { name: "Amber", value: "bg-amber-100 text-amber-800" },
  { name: "Indigo", value: "bg-indigo-100 text-indigo-800" },
  { name: "Cyan", value: "bg-cyan-100 text-cyan-800" },
  { name: "Orange", value: "bg-orange-100 text-orange-800" },
  { name: "Green", value: "bg-green-100 text-green-800" },
  { name: "Rose", value: "bg-rose-100 text-rose-800" },
  { name: "Teal", value: "bg-teal-100 text-teal-800" },
] as const;

export const DEFAULT_CATEGORIES = [
  { slug: "SHOOTING", label: "Shooting", color: "bg-blue-100 text-blue-800", isDefault: true },
  { slug: "EDITING", label: "Editing", color: "bg-purple-100 text-purple-800", isDefault: true },
  { slug: "GRAPHICS_DESIGN", label: "Graphics design", color: "bg-pink-100 text-pink-800", isDefault: true },
  { slug: "REVIEWING", label: "Reviewing", color: "bg-amber-100 text-amber-800", isDefault: true },
  { slug: "CONTENT_CREATING", label: "Content creating", color: "bg-indigo-100 text-indigo-800", isDefault: true },
  { slug: "PHOTOGRAPH_EDITING", label: "Photograph editing", color: "bg-cyan-100 text-cyan-800", isDefault: true },
  { slug: "ADVERTISING", label: "Advertising", color: "bg-orange-100 text-orange-800", isDefault: true },
  { slug: "POSTING", label: "Posting", color: "bg-green-100 text-green-800", isDefault: true },
] as const;

const FALLBACK_META: CategoryMeta = {
  label: "Uncategorized",
  color: "bg-slate-100 text-slate-800",
};

const DEFAULT_CATEGORY_MAP: CategoryMap = Object.fromEntries(
  DEFAULT_CATEGORIES.map((c) => [c.slug, { label: c.label, color: c.color }])
);

export function toCategoryMap(categories: Pick<CategoryItem, "slug" | "label" | "color">[]): CategoryMap {
  return Object.fromEntries(categories.map((c) => [c.slug, { label: c.label, color: c.color }]));
}

export function getCategoryMeta(slug: string, map?: CategoryMap): CategoryMeta {
  return map?.[slug] ?? DEFAULT_CATEGORY_MAP[slug] ?? { label: slug || FALLBACK_META.label, color: FALLBACK_META.color };
}

export const STATUSES = {
  TODO: "To do",
  IN_PROGRESS: "In progress",
  IN_REVIEW: "In review",
  DONE: "Done",
} as const;

export const PRIORITIES = {
  LOW: "Low",
  MEDIUM: "Medium",
  HIGH: "High",
} as const;

export type Status = keyof typeof STATUSES;
export type PriorityKey = keyof typeof PRIORITIES;
