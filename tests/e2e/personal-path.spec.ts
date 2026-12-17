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
  const cta = entry.getByRole("link", { name: "למסלול האישי" });
  await expect(cta).toHaveClass(/bg-\[var\(--brand-500\)\]/);
  await cta.click();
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

test("renovation is an ordinary life step and the single car choice adds all six car guides", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/personal-path/");
  const ordinary = page.getByRole("group", {
    name: /אפשר לבחור כמה שלבים, או לדלג/,
  });
  const renovation = ordinary.getByRole("checkbox", {
    name: "לקראת שיפוץ דירה",
    exact: true,
  });
  const vehicle = ordinary.getByRole("checkbox", { name: "רכב", exact: true });
  await expect(
    page.getByRole("checkbox", {
      name: /^(?:לקראת )?(?:קניית רכב|ביטוח רכב|מכירת רכב|טיפול תקופתי|הוצאת רישיון)/,
    }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("checkbox", { name: "רכב", exact: true }),
  ).toHaveCount(1);
  await expect(ordinary.getByRole("checkbox").nth(-2)).toHaveAccessibleName(
    "רכב",
  );
  await expect(ordinary.getByRole("checkbox").last()).toHaveAccessibleName(
    "שלב אחר",
  );
  await expect(vehicle).not.toBeChecked();
  await expect(renovation).not.toBeChecked();
  await renovation.check();
  await page.getByRole("button", { name: showPath }).click();
  const direct = page.getByRole("region", { name: "מדריכים לשלב שבחרת" });
  await expect(direct.getByRole("link")).toHaveText(["שיפוץ דירה"]);
  const optional = page.getByRole("region", { name: adjacent });
  await expect(optional.getByRole("link")).toHaveText([
    "החלפת דוד שמש סולרי",
    "התקנת מסנן מים ביתי",
  ]);
  await expect(
    optional.getByRole("checkbox", { checked: false }),
  ).toHaveCount(2);
  await page.getByRole("button", { name: "עריכת תשובות" }).click();
  await expect(renovation).toBeChecked();
  await vehicle.check();
  await page.getByRole("button", { name: showPath }).click();
  await expect(direct.getByRole("link")).toHaveText([
    "שיפוץ דירה",
    "הוצאת רישיון נהיגה",
    "קניית רכב חדש",
    "קניית רכב יד שנייה",
    "ביטוח רכב",
    "טיפול תקופתי וטסט",
    "מכירת רכב",
  ]);
  await expect(
    page.locator('a[href="/steps/after-car-accident/"]'),
  ).toHaveCount(0);
  await page.getByRole("button", { name: "עריכת תשובות" }).click();
  await expect(vehicle).toBeChecked();
  await page.getByRole("button", { name: skip }).click();
  await expect(direct).toHaveCount(0);
  await expect(page.getByText(/לא נבחר שלב חיים/)).toBeVisible();
});

test("apartment purchase shows the eight guides and keeps each guide individually selectable", async ({
  page,
}) => {
  await page.goto("/personal-path/");
  const ordinary = page.getByRole("group", {
    name: /אפשר לבחור כמה שלבים, או לדלג/,
  });
  const purchase = ordinary.getByRole("checkbox", {
    name: "לקראת קניית דירה",
    exact: true,
  });
  await expect(purchase).not.toBeChecked();
  await purchase.check();
  await page.getByRole("button", { name: showPath }).click();

  const direct = page.getByRole("region", { name: "מדריכים לשלב שבחרת" });
  const optional = page.getByRole("region", { name: adjacent });
  const expected = [
    [direct, "buy-apartment", "קניית דירה"],
    [direct, "buy-from-developer", "קניית דירה מקבלן"],
    [direct, "get-mortgage", "לקיחת משכנתא"],
    [optional, "moving-home", "מעבר דירה"],
    [optional, "sell-apartment", "מכירת דירה"],
    [optional, "home-renovation", "שיפוץ דירה"],
    [optional, "investment-property", "נדל״ן להשקעה"],
    [optional, "check-plumbing-inspection", "בדיקת מערכת אינסטלציה לפני רכישת דירה"],
  ] as const;
  await expect(direct.getByRole("link")).toHaveCount(3);
  await expect(optional.getByRole("link")).toHaveCount(5);
  for (const [region, id, title] of expected) {
    await expect(region.getByRole("link", { name: title, exact: true })).toHaveAttribute(
      "href",
      `/steps/${id}/`,
    );
    const toggle = region.getByRole("checkbox", {
      name: `לכלול ברשימה: ${title}`,
      exact: true,
    });
    if (region === direct) {
      await expect(toggle).toBeChecked();
      await toggle.uncheck();
      await expect(toggle).not.toBeChecked();
    } else {
      await expect(toggle).not.toBeChecked();
      await toggle.check();
      await expect(toggle).toBeChecked();
    }
  }

  await page.getByRole("button", { name: "עריכת תשובות" }).click();
  await expect(purchase).toBeChecked();
  await ordinary.getByRole("checkbox", { name: "לקראת שיפוץ דירה" }).check();
  await page.getByRole("button", { name: showPath }).click();
  const renovationLink = page.getByRole("link", { name: "שיפוץ דירה", exact: true });
  await expect(renovationLink).toHaveCount(1);
  await expect(direct.getByRole("link", { name: "שיפוץ דירה", exact: true })).toBeVisible();
  await expect(optional.getByRole("link")).toHaveCount(6);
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
  page.on("request", (request) => {
    const url = new URL(request.url());
    // The root layout loads these static scripts independently of the questionnaire.
    if (
      url.origin === new URL(page.url()).origin &&
      !url.search &&
      request.method() === "GET" &&
      request.resourceType() === "script" &&
      [
        "/_vercel/insights/script.js",
        "/_vercel/speed-insights/script.js",
      ].includes(url.pathname)
    )
      return;
    requests.push(request.url());
  });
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
    "job-search",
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
  await expect(
    page.getByText(/אפשר לעיין בקטגוריות או לחפש מדריכים/),
  ).toBeVisible();
  await expect(page.getByText(/אין כרגע מדריך ישיר/)).toHaveCount(0);
  await expect(page.locator('a[href="/steps/divorce/"]')).toBeVisible();
  for (const name of ["צוואה", "ייפוי כוח מתמשך", "שינוי שם"]) {
    const option = page.getByRole("checkbox", {
      name: `לכלול ברשימה: ${name}`,
      exact: true,
    });
    await expect(option).toBeVisible();
    await expect(option).not.toBeChecked();
  }
  await page.getByRole("button", { name: "ניקוי תשובות והתחלה מחדש" }).click();
  await expect(page.getByText("לקראת פרידה או גירושין")).toBeHidden();
});

test("bereavement shows practical steps first and future planning as optional", async ({
  page,
}) => {
  await page.goto("/personal-path/");
  await page.getByText(/מצבי חיים אישיים נוספים/).click();
  await page.getByRole("checkbox", { name: "אחרי פטירה של אדם קרוב" }).check();
  await page.getByRole("button", { name: showPath }).click();
  await expect(
    page.getByRole("checkbox", { name: "לכלול ברשימה: פטירה של קרוב" }),
  ).toBeChecked();
  for (const name of [
    "צוואה",
    "ייפוי כוח מתמשך",
    "תכנון סוף חיים וטיפול בעניינים מעשיים",
  ]) {
    const option = page
      .getByRole("region", { name: adjacent })
      .getByRole("checkbox", { name: `לכלול ברשימה: ${name}`, exact: true });
    await expect(option).toBeVisible();
    await expect(option).not.toBeChecked();
  }
});

test("optional family context and relocation add their actual catalog guides", async ({
  page,
}) => {
  await page.goto("/personal-path/");
  const family = page.getByRole("group", { name: /מה עוד רלוונטי למשפחה שלך/ });
  await family.getByRole("checkbox", { name: "יש לי ילדים" }).check();
  await family.getByRole("checkbox", { name: /הורה מבוגר/ }).check();
  await page.getByRole("checkbox", { name: "לקראת רילוקיישן" }).check();
  await page.getByRole("button", { name: showPath }).click();
  for (const id of [
    "register-child-school",
    "elder-care",
    "relocation",
    "passport",
  ]) {
    await expect(page.locator(`a[href="/steps/${id}/"]`)).toBeVisible();
  }
  await expect(page.locator('a[href="/steps/divorce/"]')).toHaveCount(0);
});

test("builds and reopens a personal list with chosen career guides only", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/personal-path/");
  await page
    .getByRole("checkbox", { name: "חיפוש עבודה או פיתוח קריירה" })
    .check();
  await page.getByRole("button", { name: showPath }).click();
  const job = page.getByRole("checkbox", { name: "לכלול ברשימה: חיפוש עבודה" });
  const career = page.getByRole("checkbox", {
    name: "לכלול ברשימה: פיתוח קריירה",
  });
  const newJob = page.getByRole("checkbox", {
    name: "לכלול ברשימה: תחילת העסקה",
  });
  await expect(job).toBeChecked();
  await expect(career).toBeChecked();
  await expect(newJob).not.toBeChecked();
  await career.uncheck();
  await newJob.check();
  await page.getByRole("button", { name: "יצירת מסלול אישי" }).click();
  await expect(page.getByRole("status")).toContainText("המסלול נשמר");
  await page.getByRole("link", { name: "לרשימות ששמרתי" }).click();
  await expect(page).toHaveURL(/\/saved\/$/);
  await expect(
    page.getByRole("heading", { name: "המסלול האישי שלי" }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "המסלול האישי שלי" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "פתיחת הרשימה" }).click();
  await expect(
    page.getByRole("heading", { name: "חיפוש עבודה", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "תחילת העסקה", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "פיתוח קריירה", exact: true }),
  ).toHaveCount(0);
  await page.goto("/personal-path/");
  await expect(
    page.getByRole("checkbox", { name: "חיפוש עבודה או פיתוח קריירה" }),
  ).not.toBeChecked();
});

test("an unmatched choice offers manual guide selection, not invented matches", async ({
  page,
}) => {
  await page.goto("/personal-path/");
  await page.getByRole("checkbox", { name: /שלב אחר/ }).check();
  await page.getByRole("button", { name: showPath }).click();
  await expect(
    page.getByText(/אפשר לעיין בקטגוריות או לחפש מדריכים/),
  ).toBeVisible();
  await expect(page.getByText(/אין כרגע מדריך ישיר/)).toHaveCount(0);
  await expect(page.getByRole("region", { name: adjacent })).toHaveCount(0);
  const create = page.getByRole("button", { name: "יצירת מסלול אישי" });
  await expect(create).toBeDisabled();
  const search = page.getByRole("searchbox", { name: "חיפוש מדריך להוספה" });
  const browse = page.getByRole("button", {
    name: "מסמכים ונסיעות",
    exact: true,
  });
  await browse.click();
  await expect(browse).toHaveAttribute("aria-pressed", "true");
  const passport = page.getByRole("checkbox", {
    name: /לכלול ברשימה: הוצאת דרכון/,
  });
  await expect(passport).not.toBeChecked();
  await passport.check();
  await expect(
    page.getByText(/המדריכים שבחרת ייכנסו למסלול האישי שלך/),
  ).toBeVisible();
  for (const spelling of ["גירושים", "גירושין"]) {
    await search.fill(spelling);
    await expect(
      page.getByRole("checkbox", {
        name: "לכלול ברשימה: גירושין",
        exact: true,
      }),
    ).toBeVisible();
  }
  await search.fill("רילוקיישן");
  await page.getByRole("checkbox", { name: "לכלול ברשימה: רילוקיישן" }).check();
  await expect(page.getByText(/אין כרגע מדריך ישיר/)).toBeHidden();
  await expect(
    page.getByText(/המדריכים שבחרת ייכנסו למסלול האישי שלך/),
  ).toBeVisible();
  await search.clear();
  await expect(page.getByRole("list", { name: "מדריכים שבחרת" })).toContainText(
    "רילוקיישן",
  );
  await create.click();
  await expect(page.getByRole("status")).toContainText("המסלול נשמר");
});

test("names a personal path, renames it without duplication, and persists both across reload", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/personal-path/");
  await page.getByRole("checkbox", { name: "לקראת רילוקיישן" }).check();
  await page.getByRole("button", { name: showPath }).click();
  const name = page.getByRole("textbox", { name: "שם המסלול (לא חובה)" });
  await name.fill("  מעבר ללונדון  ");
  await page.getByRole("button", { name: "יצירת מסלול אישי" }).click();
  await page.reload();
  await expect(page.getByRole("link", { name: "מעבר ללונדון" })).toBeVisible();
  await page.getByRole("button", { name: "עריכת מעבר ללונדון" }).click();
  await expect(name).toHaveValue("מעבר ללונדון");
  await name.fill("המעבר שלי");
  await page.getByRole("button", { name: "שמירת המסלול" }).click();
  await page.reload();
  await expect(page.getByRole("link", { name: "המעבר שלי" })).toHaveCount(1);
  await expect(page.getByRole("link", { name: "מעבר ללונדון" })).toHaveCount(0);
});

test("child age options are optional, conditional and change the suggestions without persisting answers", async ({
  page,
}) => {
  await page.goto("/personal-path/");
  const children = page.getByRole("checkbox", { name: "יש לי ילדים" });
  const ages = page.getByRole("group", { name: /אילו קבוצות גיל רלוונטיות/ });
  await expect(ages).toHaveCount(0);
  await children.check();
  await expect(ages).toBeVisible();
  await ages.getByRole("checkbox", { name: "מעון או גן" }).check();
  await children.uncheck();
  await children.check();
  await expect(
    ages.getByRole("checkbox", { name: "מעון או גן" }),
  ).not.toBeChecked();
  await ages.getByRole("checkbox", { name: "נוער" }).check();
  await page.getByRole("button", { name: showPath }).click();
  await expect(
    page.locator('a[href="/steps/register-child-school/"]'),
  ).toHaveCount(0);
  await expect(page.locator('a[href="/steps/bar-bat-mitzvah/"]')).toBeVisible();
  const savings = page
    .locator("li")
    .filter({ has: page.locator('a[href="/steps/child-savings-benefits/"]') });
  await expect(savings.getByRole("checkbox")).not.toBeChecked();
  await expect(savings).toContainText("אם גיל 18 מתקרב");
  await page.getByRole("button", { name: "עריכת תשובות" }).click();
  await ages.getByRole("checkbox", { name: "יסודי" }).check();
  await page.getByRole("button", { name: showPath }).click();
  await expect(
    page.locator('a[href="/steps/register-child-school/"]'),
  ).toBeVisible();
  await expect(page.locator('a[href="/steps/bar-bat-mitzvah/"]')).toBeVisible();
  const registration = page
    .locator("li")
    .filter({ has: page.locator('a[href="/steps/register-child-school/"]') });
  await expect(registration.getByRole("checkbox")).not.toBeChecked();
  await expect(registration).toContainText("אם מתקרבים לרישום לכיתה א׳");
  await page.reload();
  await expect(ages).toHaveCount(0);
});

test("shows saved personal paths with edit, delete and create-another", async ({
  page,
}) => {
  await page.goto("/personal-path/");
  await page
    .getByRole("checkbox", { name: "חיפוש עבודה או פיתוח קריירה" })
    .check();
  await page.getByRole("button", { name: showPath }).click();
  await page.getByRole("button", { name: "יצירת מסלול אישי" }).click();
  await expect(page.getByRole("status")).toContainText("המסלול נשמר");
  await expect(
    page.getByRole("heading", { name: "המסלולים האישיים ששמרת" }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "המסלול האישי שלי", exact: true }),
  ).toBeVisible();

  await expect(
    page.getByRole("heading", { name: "יצירת מסלול נוסף" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "יצירת מסלול נוסף" }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("checkbox", { name: "חיפוש עבודה או פיתוח קריירה" }),
  ).not.toBeChecked();
  await page.getByRole("checkbox", { name: "לקראת חתונה" }).check();
  await page.getByRole("button", { name: showPath }).click();
  await page.getByRole("button", { name: "יצירת מסלול אישי" }).click();
  await expect(page.getByRole("status")).toContainText("המסלול נשמר");
  await expect(
    page.getByRole("link", { name: "המסלול האישי שלי 2", exact: true }),
  ).toBeVisible();

  await page.getByRole("button", { name: "עריכת המסלול האישי שלי 2" }).click();
  await expect(
    page.getByRole("heading", { name: "עריכת המסלול", exact: true }),
  ).toBeFocused();
  await expect(page.getByText(/עריכת המסלול ששמרת/)).toBeVisible();
  await page
    .getByRole("searchbox", { name: "חיפוש מדריך להוספה" })
    .fill("רילוקיישן");
  await page.getByRole("checkbox", { name: "לכלול ברשימה: רילוקיישן" }).check();
  await page.getByRole("button", { name: "שמירת המסלול" }).click();
  await expect(page.getByRole("status")).toContainText("המסלול עודכן");
  await expect(
    page.getByRole("link", { name: "המסלול האישי שלי 2", exact: true }),
  ).toHaveCount(1);
  await expect(page.getByText("המסלול האישי שלי 3")).toHaveCount(0);

  await page
    .getByRole("link", { name: "המסלול האישי שלי 2", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "רילוקיישן", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "נישואין", exact: true }),
  ).toBeVisible();

  await page.goto("/personal-path/");
  await page.getByRole("button", { name: "מחיקת המסלול האישי שלי 2" }).click();
  await page
    .getByRole("alertdialog")
    .getByRole("button", { name: "מחיקת מסלול" })
    .click();
  await expect(
    page.getByRole("link", { name: "המסלול האישי שלי 2", exact: true }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("link", { name: "המסלול האישי שלי", exact: true }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("link", { name: "המסלול האישי שלי 2", exact: true }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("link", { name: "המסלול האישי שלי", exact: true }),
  ).toBeVisible();
});

test("keeps explicit guide choices on answer edits and same-tab Back, but not on refresh", async ({
  page,
}) => {
  await page.goto("/personal-path/");
  const wedding = page.getByRole("checkbox", { name: "לקראת חתונה" });
  const other = page.getByRole("checkbox", { name: "שלב אחר" });
  const retirement = page.getByRole("checkbox", { name: "לקראת פרישה" });
  const show = page.getByRole("button", { name: showPath });
  const edit = page.getByRole("button", { name: "עריכת תשובות" });
  const guide = (id: string) => page.locator(`a[href="/steps/${id}/"]`);
  const choice = (id: string) =>
    page
      .locator("li")
      .filter({ has: guide(id) })
      .getByRole("checkbox");
  await wedding.check();
  await other.check();
  await show.click();
  await choice("getting-married").uncheck();
  await choice("prenup-agreement").check();
  await page
    .getByRole("searchbox", { name: "חיפוש מדריך להוספה" })
    .fill("רילוקיישן");
  await page
    .getByRole("checkbox", { name: "לכלול ברשימה: רילוקיישן", exact: true })
    .check();
  const name = page.getByRole("textbox", { name: "שם המסלול (לא חובה)" });
  await name.fill("שם זמני");
  await edit.click();
  await wedding.uncheck();
  await retirement.check();
  await show.click();
  await expect(guide("getting-married")).toHaveCount(0);
  await expect(page.getByRole("list", { name: "מדריכים שבחרת" })).toContainText(
    "הסכם ממון",
  );
  await edit.click();
  await wedding.check();
  await page.getByRole("checkbox", { name: "לקראת רילוקיישן" }).check();
  await show.click();
  await expect(choice("getting-married")).not.toBeChecked();
  await expect(choice("prenup-agreement")).toBeChecked();
  await expect(choice("retirement")).toBeChecked();
  await expect(choice("relocation")).toBeChecked();
  await guide("retirement").click();
  await expect(page).toHaveURL(/\/steps\/retirement\/$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/personal-path\/$/);
  await expect(choice("getting-married")).not.toBeChecked();
  await expect(choice("prenup-agreement")).toBeChecked();
  await expect(choice("relocation")).toBeChecked();
  await expect(name).toHaveValue("שם זמני");
  await page.reload();
  await expect(wedding).not.toBeChecked();
  await expect(retirement).not.toBeChecked();
  await expect(name).toHaveCount(0);
});
