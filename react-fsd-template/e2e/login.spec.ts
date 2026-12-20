import { expect, test } from "@playwright/test";

test("ホームからログインすると Form Validation に遷移し、再読み込みするとログイン画面に戻る", async ({ page }) => {
  await page.goto("/");

  await page.getByRole("button", { name: "Login" }).click();
  await expect(page).toHaveURL(/\/login$/);

  await page.getByLabel("Email address").fill("user@example.com");
  await page.getByLabel("Password").fill("01234567");
  await page.getByRole("button", { name: "Login" }).click();

  await expect(page).toHaveURL("/form-validation");
  await expect(page.getByRole("heading", { name: "Form Validation", exact: true })).toBeVisible();

  await page.reload();

  await expect(page).toHaveURL("/login");
  await expect(page.getByRole("heading", { name: "Login", exact: true })).toBeVisible();
});

test("ログインに失敗するとログイン画面に留まり、英語のエラーを表示する", async ({ page }) => {
  await page.goto("/login");

  await page.getByLabel("Email address").fill("other@example.com");
  await page.getByLabel("Password").fill("99999999");
  await page.getByRole("button", { name: "Login" }).click();

  await expect(page.getByText("Your session has expired. Please log in again.")).toBeVisible();
  await expect(page).toHaveURL("/login");
});

test("未ログインで Form Validation を開くとログイン画面に遷移する", async ({ page }) => {
  await page.goto("/form-validation");

  await expect(page).toHaveURL("/login");
  await expect(page.getByRole("heading", { name: "Login", exact: true })).toBeVisible();
});

test("ホームには Login と About の導線があり、Form Validation への直接リンクがない", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "Welcome to FSD Template" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Login", exact: true })).toBeVisible();
  await expect(page.locator('a[href="/form-validation"]')).toHaveCount(0);

  await page.getByRole("button", { name: "Open About" }).click();
  await expect(page).toHaveURL("/about");
});
