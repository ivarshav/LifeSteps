import { expect, test } from "@playwright/test";

test("search handles niqqud, final letters and task-only terms", async ({
  page,
}) => {
  await page.goto("/search/");
  const search = page.getByRole("searchbox", { exact: true, name: "חיפוש" });

  await search.fill("רֶכֶב");
  await expect(
    page.getByRole("link", { name: /קניית רכב יד שנייה/ }),
  ).toBeVisible();

  await search.fill("שעבודים");
  await expect(
    page.getByText("בדיקת שעבודים ועיקולים ברשם המשכונות"),
  ).toBeVisible();

  await search.fill("טופס 161");
  await expect(page.locator("article").first()).toBeVisible();
});

test("waiting or failing to fetch the index is not an empty result", async ({
  page,
}) => {
  let count = 0;
  let fail!: () => void;
  const firstResponse = new Promise<void>((resolve) => {
    fail = resolve;
  });
  await page.route("**/search-index.json", async (route) => {
    if (++count === 1) {
      await firstResponse;
      await route.fulfill({ status: 503 });
    } else {
      await route.continue();
    }
  });
  await page.goto("/search/?q=רכב");
  const empty = page.getByText("לא מצאנו תוצאה מתאימה");
  await expect(page.getByText("טוען את החיפוש…")).toBeVisible();
  await expect(empty).toHaveCount(0);
  fail();
  await expect(page.getByText("לא הצלחנו לטעון את החיפוש.")).toBeVisible();
  await expect(empty).toHaveCount(0);
  await page.getByRole("button", { name: "ניסיון חוזר" }).click();
  await expect(
    page.getByRole("link", { name: /קניית רכב יד שנייה/ }),
  ).toBeVisible();
});

test("a task result opens the matching task below the fixed header", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/search/?q=שעבודים");
  const task = page.getByRole("link", {
    name: "בדיקת שעבודים ועיקולים ברשם המשכונות",
    exact: true,
  });
  await expect(task).toHaveAttribute("href", /\/steps\/buy-used-car\/#task-/);
  await task.click();
  await expect(page).toHaveURL(/\/steps\/buy-used-car\/#task-/);
  await expect
    .poll(() =>
      page.evaluate(() => {
        const target = document.getElementById(location.hash.slice(1));
        const header = document.querySelector("header");
        if (!target || !header) return false;
        const rect = target.getBoundingClientRect();
        const visible = document.elementFromPoint(
          rect.left + rect.width / 2,
          rect.top + rect.height / 2,
        );
        return target.contains(visible);
      }),
    )
    .toBe(true);
});
