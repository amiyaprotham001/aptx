import { expect, test } from "@playwright/test";

test("overview introduces the product and marks unfinished modules", async ({
  page,
}) => {
  await page.goto("/");

  await expect(
    page.getByRole("heading", {
      name: "All AI. One workspace. One API.",
    }),
  ).toBeVisible();
  await expect(page.getByText("Connect and validate your own OpenAI key.")).toBeVisible();
  await expect(page.getByText("Unified API · planned")).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Manage providers" }),
  ).toBeVisible();
});

test("overview makes account activity private and explicit when signed out", async ({
  page,
}) => {
  await page.goto("/");

  await expect(
    page.getByRole("heading", { name: "Provider requests" }),
  ).toBeVisible();
  await expect(page.getByText("Request metadata only")).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Sign in" }).last(),
  ).toBeVisible();
});

test("Supabase configuration is read from the runtime environment", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByText("Supabase keys set", { exact: true })).toBeVisible();

  await page.goto("/auth/sign-up");
  await expect(page.locator(".auth-setup-notice")).toHaveCount(0);
});

test("account pages render their expected forms", async ({
  page,
}) => {
  await page.goto("/auth/sign-up");

  await expect(
    page.getByRole("heading", { name: "Create your account" }),
  ).toBeVisible();
  await expect(page.getByLabel("Email address")).toBeVisible();
  await expect(page.getByLabel("Password")).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Sign in" }),
  ).toBeVisible();

  await page.goto("/auth/forgot-password");
  await expect(
    page.getByRole("heading", { name: "Reset your password" }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: /send reset link/i })).toBeVisible();
});

test("account settings requires a verified session", async ({ page }) => {
  await page.goto("/account");

  await expect(page).toHaveURL(/\/auth\/sign-in$/);
  await expect(
    page.getByRole("heading", { name: "Sign in to your workspace" }),
  ).toBeVisible();
});

test("server actions accept an explicitly trusted forwarded origin", async ({
  page,
}) => {
  test.skip(Boolean(process.env.CI), "CI uses the production server.");

  await page.route("**/auth/sign-in", async (route) => {
    const request = route.request();
    const headers = request.headers();
    if (request.method() === "POST" && headers["next-action"]) {
      await route.continue({
        headers: {
          ...headers,
          "x-forwarded-host": "proxy.example.test",
        },
      });
      return;
    }
    await route.continue();
  });

  await page.goto("/auth/sign-in");
  await page.getByLabel("Email address").fill("test@example.com");
  await page.getByLabel("Password").fill("password-for-test");
  await page.getByRole("button", { name: "Sign in" }).click();

  await expect(page.locator("form.auth-form p[role='alert']")).toContainText(
    "We couldn't sign you in",
  );
});

test("overview has no horizontal overflow on a narrow mobile viewport", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
  expect(hasHorizontalOverflow).toBe(false);
});
