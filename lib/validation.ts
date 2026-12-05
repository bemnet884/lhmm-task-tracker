import { z } from "zod";

export const fileLinkSchema = z.union([
  z
    .string()
    .trim()
    .max(2048, "Link is too long")
    .url("Link must be a valid URL")
    .refine((val) => {
      try {
        const { protocol } = new URL(val);
        return protocol === "http:" || protocol === "https:";
      } catch {
        return false;
      }
    }, "Link must use http:// or https://"),
  z.literal(""),
]);

export const taskSchema = z.object({
  title: z.string().trim().min(2, "Title is too short").max(200, "Title is too long"),
  description: z.string().trim().max(5000, "Description is too long").optional(),
  category: z.string().trim().min(1, "Pick a category").max(50, "Category is too long"),
  priority: z.enum(["LOW", "MEDIUM", "HIGH"]),
  status: z.enum(["TODO", "IN_PROGRESS", "IN_REVIEW", "DONE"]).optional(),
  due: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, "Pick a due date and time"),
  fileLink: fileLinkSchema.optional(),
  assigneeIds: z
    .array(z.string())
    .min(1, "Assign at least one person")
    .max(100, "Too many assignees"),
});

export const memberSchema = z.object({
  name: z.string().trim().min(2, "Name is too short").max(100, "Name is too long"),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(254, "Email is too long")
    .email("Invalid email"),
  phone: z.string().trim().max(20, "Phone number is too long").optional(),
  role: z.enum(["ADMIN", "MEMBER"]),
});

export const profileSchema = z.object({
  name: z.string().trim().min(2, "Name is too short").max(100, "Name is too long"),
  phone: z.string().trim().max(20, "Phone number is too long").optional(),
});

export const categorySchema = z.object({
  label: z.string().trim().min(2, "Category name is too short").max(40, "Category name is too long"),
  color: z.string().trim().min(1, "Pick a color").max(60),
});
