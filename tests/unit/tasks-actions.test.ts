import { beforeEach, describe, expect, it, vi } from "vitest";

const mockRequireAdmin = vi.fn();
const mockRequireUser = vi.fn();
const mockTaskFindUnique = vi.fn();
const mockTaskUpdate = vi.fn();
const mockNotify = vi.fn();

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

vi.mock("@/lib/session", () => ({
  requireAdmin: (...args: unknown[]) => mockRequireAdmin(...args),
  requireUser: (...args: unknown[]) => mockRequireUser(...args),
}));

vi.mock("@/lib/prisma", () => ({
  prisma: {
    task: {
      findUnique: (...args: unknown[]) => mockTaskFindUnique(...args),
      update: (...args: unknown[]) => mockTaskUpdate(...args),
    },
    user: { findMany: vi.fn() },
    comment: { create: vi.fn(), findMany: vi.fn() },
  },
}));

vi.mock("@/lib/notify", () => ({
  notify: (...args: unknown[]) => mockNotify(...args),
}));

import { updateFileLink, updateStatus } from "@/app/(app)/tasks/actions";

describe("tasks server actions RBAC & validation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("blocks unassigned non-admin members from updating status", async () => {
    mockRequireUser.mockResolvedValue({
      id: "member-2",
      name: "Other Member",
      role: "MEMBER",
      active: true,
    });
    mockTaskFindUnique.mockResolvedValue({
      title: "Edit clip",
      createdById: "admin-1",
      assignees: [{ userId: "member-1" }],
    });

    const res = await updateStatus("task-1", "DONE");
    expect(res).toEqual({
      ok: false,
      error: "Only assigned members can change the status",
    });
    expect(mockTaskUpdate).not.toHaveBeenCalled();
  });

  it("allows assigned members to update status and sends notification", async () => {
    mockRequireUser.mockResolvedValue({
      id: "member-1",
      name: "Selam",
      role: "MEMBER",
      active: true,
    });
    mockTaskFindUnique.mockResolvedValue({
      title: "Edit clip",
      createdById: "admin-1",
      assignees: [{ userId: "member-1" }],
    });

    const res = await updateStatus("task-1", "IN_REVIEW");
    expect(res).toEqual({ ok: true });
    expect(mockTaskUpdate).toHaveBeenCalledWith({
      where: { id: "task-1" },
      data: { status: "IN_REVIEW" },
    });
    expect(mockNotify).toHaveBeenCalledWith(
      ["admin-1"],
      'Selam set "Edit clip" to In review',
      "/tasks?task=task-1"
    );
  });

  it("rejects javascript: URLs in updateFileLink", async () => {
    const res = await updateFileLink("task-1", "javascript:alert(1)");
    expect(res.ok).toBe(false);
    expect(mockTaskUpdate).not.toHaveBeenCalled();
  });
});
