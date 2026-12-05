import { describe, expect, it } from "vitest";
import {
  fileLinkSchema,
  memberSchema,
  profileSchema,
  taskSchema,
} from "@/lib/validation";

describe("fileLinkSchema", () => {
  it("accepts http, https, and empty string", () => {
    expect(fileLinkSchema.safeParse("https://drive.google.com/file/d/1").success).toBe(true);
    expect(fileLinkSchema.safeParse("http://example.com/asset").success).toBe(true);
    expect(fileLinkSchema.safeParse("").success).toBe(true);
  });

  it("rejects dangerous URI schemes (XSS vectors)", () => {
    for (const bad of [
      "javascript:alert(1)",
      "JAVASCRIPT:alert(document.cookie)",
      "data:text/html,<script>alert(1)</script>",
      "vbscript:msgbox(1)",
      "file:///etc/passwd",
    ]) {
      expect(fileLinkSchema.safeParse(bad).success).toBe(false);
    }
  });

  it("rejects oversized URLs", () => {
    const longUrl = `https://example.com/${"a".repeat(2040)}`;
    expect(fileLinkSchema.safeParse(longUrl).success).toBe(false);
  });
});

describe("taskSchema", () => {
  const validTask = {
    title: "Shoot Sunday service",
    description: "Bring two cameras",
    category: "SHOOT",
    priority: "HIGH",
    due: "2026-12-06T09:00",
    fileLink: "https://drive.google.com/drive/folders/abc",
    assigneeIds: ["user-1"],
  };

  it("accepts valid task input", () => {
    expect(taskSchema.safeParse(validTask).success).toBe(true);
  });

  it("rejects invalid due format or missing assignees", () => {
    expect(
      taskSchema.safeParse({ ...validTask, due: "2026-12-06" }).success
    ).toBe(false);
    expect(
      taskSchema.safeParse({ ...validTask, assigneeIds: [] }).success
    ).toBe(false);
  });

  it("enforces max length bounds", () => {
    expect(
      taskSchema.safeParse({ ...validTask, title: "a".repeat(201) }).success
    ).toBe(false);
  });
});

describe("memberSchema & profileSchema", () => {
  it("normalizes email to lowercase and enforces bounds", () => {
    const res = memberSchema.safeParse({
      name: "Selam Girma",
      email: "  SELAM@Example.ORG ",
      phone: "+251911000002",
      role: "MEMBER",
    });
    expect(res.success).toBe(true);
    if (res.success) {
      expect(res.data.email).toBe("selam@example.org");
    }
  });

  it("rejects overly long phone numbers in profileSchema", () => {
    expect(
      profileSchema.safeParse({ name: "Selam", phone: "1".repeat(21) }).success
    ).toBe(false);
  });
});
