import { expect, test } from "@playwright/test";

import { countTasks, getFeaturedSteps } from "../../src/lib/content";

const featured = getFeaturedSteps();
const firstGuide = featured[0];
if (!firstGuide) throw new Error("Expected at least one featured guide");

for (const width of [360, 1280]) {
  test(`task-first picker and checklist work at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const cards = page.locator("#popular").getByRole("link");
    await expect(cards).toHaveCount(featured.length);
    for (const [index, step] of featured.entries()) {
      await expect(cards.nth(index)).toHaveAttribute("href", `/steps/${step.id}`);
      await expect(cards.nth(index)).toContainText(`${countTasks(step)} משימות`);
    }
    await expect(page.getByText("הכי מבוקש", { exact: true })).toHaveCount(0);
    if (width >= 1024) {
      const nav = page.getByRole("navigation", { name: "ניווט ראשי" });
      const home = nav.getByRole("link", { name: "בית", exact: true });
      const about = nav.getByRole("link", { name: "אודות", exact: true });
      expect((await home.boundingBox())!.x).toBeGreaterThan((await about.boundingBox())!.x);
    }

    await cards.first().click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(firstGuide.title);
    if (width >= 1024) {
      const sidebar = page.getByRole("complementary", { name: "מדריכים ותוכן עניינים" });
      await expect(sidebar.locator('[aria-current="page"]')).toHaveAttribute("href", `/steps/${firstGuide.id}`);
      expect((await sidebar.boundingBox())!.x).toBeGreaterThan((await page.getByRole("heading", { level: 1 }).boundingBox())!.x);
    }
    const tasks = page.getByRole("checkbox");
    await expect(tasks).toHaveCount(countTasks(firstGuide));
    const first = tasks.first();
    await first.press("Space");
    await expect(first).toHaveAttribute("aria-checked", "true");
    await expect(first).toBeFocused();
    await expect(page.getByRole("progressbar")).toHaveAttribute("aria-valuenow", `${Math.round(100 / countTasks(firstGuide))}`);
    await page.reload();
    await expect(first).toHaveAttribute("aria-checked", "true");
    await first.click();
    await expect(first).toHaveAttribute("aria-checked", "false");
  });
}

test("the home search sends its query to the existing search page", async ({ page }) => {
  await page.goto("/");
  const field = page.getByRole("searchbox", { name: "חיפוש צעדים" });
  await field.fill("טופס 161");
  await field.press("Enter");
  await expect(page).toHaveURL(/\/search\/\?q=/);
  await expect(page.getByRole("searchbox", { name: "חיפוש", exact: true })).toHaveValue("טופס 161");
});

test("the checklist share link preselects that guide", async ({ page }) => {
  await page.goto(`/steps/${firstGuide.id}/`);
  await page.getByRole("link", { name: "שיתוף הרשימה" }).click();
  await expect(page).toHaveURL(`/share/?step=${firstGuide.id}`);
  await expect(page.getByRole("listitem").filter({ has: page.getByRole("button", { name: "הסרה" }) })).toContainText(firstGuide.title);
});
