import { expect, test } from "@playwright/test";

test("walks through all skips with keyboard focus and leaves search available", async ({
  page,
}) => {
  await page.goto("/personal-path/");
  const skip = page.getByRole("button", { name: "דילוג על השאלה" });
  await skip.focus();
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("heading", { name: "מה עוד רלוונטי כרגע?" }),
  ).toBeFocused();
  await skip.click();
  await skip.click();
  await expect(page.getByRole("heading", { name: "המסלול שלך" })).toBeFocused();
  await expect(page.getByText(/לא נבחרו נושאים למסלול/)).toBeVisible();
  await page.getByRole("link", { name: "חיפוש בכל המדריכים" }).click();
  await page
    .getByRole("searchbox", { name: "חיפוש", exact: true })
    .fill("גירושין");
  await expect(
    page.locator('main a[href^="/steps/divorce"]').first(),
  ).toBeVisible();
});

test("married does not suggest marriage or divorce; direct choice works and resets", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/app/personal-path/");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await page.getByRole("button", { name: "דילוג על השאלה" }).click();
  await page.getByLabel("תחום נוסף לעיון").selectOption("family");
  await page.getByRole("checkbox", { name: /כבר התחתנתי/ }).check();
  await page.getByRole("button", { name: "המשך" }).click();
  await page.getByRole("button", { name: "הצגת המסלול" }).click();
  await expect(
    page.getByRole("heading", { name: "לעיון בהמשך" }),
  ).toBeVisible();
  await expect(
    page.locator(
      'a[href="/steps/divorce/"], a[href="/steps/getting-married/"]',
    ),
  ).toHaveCount(0);
  await page.getByRole("button", { name: "ניקוי תשובות והתחלה מחדש" }).click();
  await page.getByLabel("נושא לטיפול עכשיו").selectOption("divorce");
  await page.getByRole("button", { name: "המשך" }).click();
  await page.getByRole("button", { name: "דילוג על השאלה" }).click();
  await page.getByRole("button", { name: "הצגת המסלול" }).click();
  await expect(
    page
      .getByRole("region", { name: "עכשיו" })
      .locator('a[href="/steps/divorce/"]'),
  ).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    360,
  );
  await page.reload();
  await expect(page.getByLabel("נושא לטיפול עכשיו")).toHaveValue("");
});
