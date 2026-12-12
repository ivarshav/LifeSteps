import { expect, test } from "@playwright/test";

const firstQuestion = "מה קורה בחיים שלך עכשיו או בקרוב?";
const refinement = "מה לא צריך להציע לך?";
const showPath = "הצגת המסלול";
const skip = "דילוג על השאלה";
const adjacent = "מה עוד יכול להתאים";

test("root home has one working personal-path card and no coming-soon placeholder", async ({
  page,
}) => {
  await page.goto("/");
  const entry = page.locator("#personal-path-entry");
  await expect(entry).toHaveCount(1);
  await expect(
    entry.getByRole("heading", { name: "מה רלוונטי עבורך?" }),
  ).toBeVisible();
  await expect(page.getByText("בקרוב: מסלול אישי")).toHaveCount(0);
  await entry.getByRole("link", { name: "למסלול האישי" }).click();
  await expect(page).toHaveURL(/\/personal-path\/$/);
  await expect(
    page.getByRole("heading", { name: firstQuestion }),
  ).toBeVisible();
});

test("skips by keyboard and still finds sensitive guides via ordinary search", async ({
  page,
}) => {
  await page.goto("/personal-path/");
  await page.getByRole("button", { name: skip }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "המסלול שלך" })).toBeFocused();
  await expect(page.getByText(/לא נבחר שלב חיים/)).toBeVisible();
  await page.getByRole("link", { name: "חיפוש בכל המדריכים" }).click();
  await page
    .getByRole("searchbox", { name: "חיפוש", exact: true })
    .fill("גירושין");
  await expect(
    page.locator('main a[href^="/steps/divorce"]').first(),
  ).toBeVisible();
});

test("combines wedding, birth and retirement without showing a divorce suggestion", async ({
  page,
}) => {
  await page.goto("/personal-path/");
  for (const name of ["לקראת חתונה", "לקראת לידה", "לקראת פרישה"])
    await page.getByRole("checkbox", { name }).check();
  await expect(page.getByText("לקראת פרידה או גירושין")).toBeHidden();
  await page.getByRole("button", { name: showPath }).click();
  for (const id of [
    "getting-married",
    "childbirth",
    "retirement",
    "child-savings-benefits",
  ])
    await expect(page.locator(`a[href="/steps/${id}/"]`)).toBeVisible();
  await expect(page.locator('a[href="/steps/divorce/"]')).toHaveCount(0);
});

test("infers post-discharge studies and rent and pre-enlistment license; answers never leave the page", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/app/personal-path/");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await page.waitForLoadState("load");
  const requests: string[] = [];
  page.on("request", (request) => requests.push(request.url()));
  const storage = () =>
    page.evaluate(() => [
      Object.keys(localStorage),
      Object.keys(sessionStorage),
    ]);
  const before = await storage();
  await page.getByRole("checkbox", { name: /לקראת גיוס/ }).check();
  await page.getByRole("checkbox", { name: /לקראת שחרור/ }).check();
  await page.getByRole("button", { name: "המשך" }).click();
  await expect(page.getByRole("heading", { name: refinement })).toBeFocused();
  await page.getByRole("button", { name: skip }).click();
  for (const id of [
    "get-drivers-license",
    "academic-studies",
    "rent-apartment",
  ]) {
    await expect(
      page
        .getByRole("region", { name: adjacent })
        .locator(`a[href="/steps/${id}/"]`),
    ).toBeVisible();
  }
  await page.getByRole("button", { name: "עריכת תשובות" }).click();
  await page.getByRole("button", { name: "המשך" }).click();
  await page.getByRole("checkbox", { name: "כבר יש לי רישיון נהיגה" }).check();
  await page.getByRole("checkbox", { name: /לימודים לא רלוונטיים/ }).check();
  await page.getByRole("button", { name: showPath }).click();
  await expect(
    page.locator(
      'a[href="/steps/get-drivers-license/"], a[href="/steps/academic-studies/"]',
    ),
  ).toHaveCount(0);
  await expect(
    page
      .getByRole("region", { name: adjacent })
      .locator('a[href="/steps/rent-apartment/"]'),
  ).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    360,
  );
  expect(await storage()).toEqual(before);
  expect(requests).toEqual([]);
  await page.reload();
  await expect(
    page.getByRole("checkbox", { name: /לקראת שחרור/ }),
  ).not.toBeChecked();
});

test("labels unmatched events and requires explicit choice for sensitive events", async ({
  page,
}) => {
  await page.goto("/personal-path/");
  await page.getByRole("checkbox", { name: /שלב אחר/ }).check();
  await page.getByText(/מצבי חיים אישיים נוספים/).click();
  await page.getByRole("checkbox", { name: /לקראת פרידה/ }).check();
  await page.getByRole("button", { name: showPath }).click();
  await expect(page.getByText(/אין כרגע מדריך ישיר/)).toBeVisible();
  await expect(page.locator('a[href="/steps/divorce/"]')).toBeVisible();
  await page.getByRole("button", { name: "ניקוי תשובות והתחלה מחדש" }).click();
  await expect(page.getByText("לקראת פרידה או גירושין")).toBeHidden();
});
