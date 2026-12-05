"use client";

import { useState, useTransition } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CATEGORY_COLOR_PRESETS, type CategoryItem } from "@/lib/task-constants";
import { createCategory, deleteCategory, updateCategory } from "./actions";

type CategoryRow = CategoryItem & { taskCount: number };

export function CategoriesManager({ categories }: { categories: CategoryRow[] }) {
  const [label, setLabel] = useState("");
  const [color, setColor] = useState<string>(CATEGORY_COLOR_PRESETS[0].value);
  const [editing, setEditing] = useState<CategoryRow | null>(null);
  const [editLabel, setEditLabel] = useState("");
  const [editColor, setEditColor] = useState<string>(CATEGORY_COLOR_PRESETS[0].value);
  const [pending, startTransition] = useTransition();

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await createCategory({ label, color });
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success("Category created");
      setLabel("");
    });
  }

  function openEdit(cat: CategoryRow) {
    setEditing(cat);
    setEditLabel(cat.label);
    setEditColor(cat.color);
  }

  function handleUpdate(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    startTransition(async () => {
      const res = await updateCategory(editing.id, {
        label: editLabel,
        color: editColor,
      });
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success("Category updated");
      setEditing(null);
    });
  }

  function handleDelete(cat: CategoryRow) {
    startTransition(async () => {
      const res = await deleteCategory(cat.id);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success(`Deleted "${cat.label}"`);
    });
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Add custom category</CardTitle>
          <CardDescription>
            Create a new category for your team&apos;s tasks.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreate} className="flex flex-col gap-4 sm:flex-row sm:items-end">
            <div className="flex-1 space-y-2">
              <Label htmlFor="cat-label">Category name</Label>
              <Input
                id="cat-label"
                placeholder="e.g. Sound Mixing"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                minLength={2}
                maxLength={40}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cat-color">Badge color</Label>
              <select
                id="cat-color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs sm:w-40"
              >
                {CATEGORY_COLOR_PRESETS.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-3">
              <span className={`rounded px-2.5 py-1 text-xs font-medium ${color}`}>
                {label.trim() || "Preview"}
              </span>
              <Button type="submit" disabled={pending}>
                <Plus className="mr-1.5 h-4 w-4" />
                Add
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">All categories ({categories.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="divide-y">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
              >
                <div className="flex items-center gap-3">
                  <span className={`rounded px-2.5 py-1 text-xs font-medium ${cat.color}`}>
                    {cat.label}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {cat.taskCount} {cat.taskCount === 1 ? "task" : "tasks"}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => openEdit(cat)}
                    disabled={pending}
                  >
                    <Pencil className="mr-1 h-3.5 w-3.5" />
                    Edit
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="text-destructive hover:text-destructive"
                    onClick={() => handleDelete(cat)}
                    disabled={pending || cat.taskCount > 0}
                    title={
                      cat.taskCount > 0
                        ? "Cannot delete a category that has tasks"
                        : "Delete category"
                    }
                  >
                    <Trash2 className="mr-1 h-3.5 w-3.5" />
                    Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Dialog open={Boolean(editing)} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit category</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleUpdate} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="edit-cat-label">Category name</Label>
              <Input
                id="edit-cat-label"
                value={editLabel}
                onChange={(e) => setEditLabel(e.target.value)}
                minLength={2}
                maxLength={40}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-cat-color">Badge color</Label>
              <select
                id="edit-cat-color"
                value={editColor}
                onChange={(e) => setEditColor(e.target.value)}
                className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs"
              >
                {CATEGORY_COLOR_PRESETS.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <span className={`rounded px-2.5 py-1 text-xs font-medium ${editColor}`}>
                {editLabel.trim() || "Preview"}
              </span>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setEditing(null)}>
                Cancel
              </Button>
              <Button type="submit" disabled={pending}>
                Save changes
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
