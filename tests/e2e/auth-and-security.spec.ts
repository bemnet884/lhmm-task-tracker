import { expect, test } from "@playwright/test";

test.describe("Authentication & Security Headers", () => {
  test("redirects unauthenticated users from protected routes to /login", async ({
    page,
  }) => {
    for (const path of ["/dashboard", "/week", "/my-tasks", "/tasks", "/admin/team"]) {
      await page.goto(path);
      await expect(page).toHaveURL(/\/login$/);
    }
  });

  test("sets security headers and no-store cache control on /login", async ({
    request,
  }) => {
    const res = await request.get("/login");
    expect(res.status()).toBe(200);
    const headers = res.headers();
    expect(headers["x-frame-options"]).toBe("DENY");
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
    expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");
    expect(headers["cache-control"]).toContain("no-store");
  });

  test("rejects invalid login credentials cleanly", async ({ page }) => {
    await page.goto("/login");
    await page.fill('input[name="email"]', "nobody@example.com");
    await page.fill('input[name="password"]', "wrong-password-123");
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/\/login$/);
  });

  test("shows invalid link message when /set-password has no token", async ({
    page,
  }) => {
    await page.goto("/set-password");
    await expect(page.getByText("Invalid link")).toBeVisible();
  });
});

test.describe("Authenticated Admin Flow (optional)", () => {
  const email = process.env.E2E_ADMIN_EMAIL;
  const password = process.env.E2E_ADMIN_PASSWORD;

  test.skip(!email || !password, "Set E2E_ADMIN_EMAIL and E2E_ADMIN_PASSWORD to run");

  test("admin can sign in and access /admin/team", async ({ page }) => {
    await page.goto("/login");
    await page.fill('input[name="email"]', email!);
    await page.fill('input[name="password"]', password!);
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/\/dashboard$/);

    await page.goto("/admin/team");
    await expect(page.getByRole("heading", { name: "Team" })).toBeVisible();
  });
});
