import { normalize } from "./hebrew";

export type PathGuide = { id: string; title: string; nid: number };

export function normalizePathSearch(value: string) {
  return normalize(value)
    .toLocaleLowerCase("he")
    .replace(/גירושימ/g, "גירושינ");
}

export const childAgeBands = [
  { id: "preschool", label: "מעון או גן" },
  { id: "primary", label: "יסודי" },
  { id: "teen", label: "נוער" },
] as const;
export type ChildAgeBand = (typeof childAgeBands)[number]["id"];

export const PERSONAL_PATH_TITLE = "המסלול האישי שלי";

export function isPersonalPathTitle(title: string | undefined): boolean {
  return (
    typeof title === "string" &&
    (title === PERSONAL_PATH_TITLE ||
      (title.startsWith(`${PERSONAL_PATH_TITLE} `) &&
        /^[1-9]\d*$/.test(title.slice(PERSONAL_PATH_TITLE.length + 1))))
  );
}

export function nextPersonalPathTitle(
  existing: readonly (string | undefined)[],
  keep?: string,
): string {
  if (keep) return keep;
  if (!existing.includes(PERSONAL_PATH_TITLE)) return PERSONAL_PATH_TITLE;
  let suffix = 2;
  while (existing.includes(`${PERSONAL_PATH_TITLE} ${suffix}`)) suffix += 1;
  return `${PERSONAL_PATH_TITLE} ${suffix}`;
}

type Match = {
  guideId: string;
  reason: string;
  unless?: RefinementId;
  explicitSensitiveMatch?: true;
  childAges?: readonly ChildAgeBand[];
  onlyWithChildAge?: true;
};
type Stage = {
  id: string;
  label: string;
  sensitive?: boolean;
  context?: true;
  direct: readonly Match[];
  adjacent?: readonly Match[];
};

const refinements = {
  licensed: "כבר יש לי רישיון נהיגה",
  studies: "לימודים לא רלוונטיים לי כרגע",
  rent: "שכירת דירה לא רלוונטית לי כרגע",
} as const;
export type RefinementId = keyof typeof refinements;

// Recommendations are based only on the life events people select. Do not use
// catalog categories, demographics or related-guide lists to infer matches.
export const lifeStages: readonly Stage[] = [
  {
    id: "wedding",
    label: "לקראת חתונה",
    direct: [
      {
        guideId: "getting-married",
        reason: "לקראת החתונה: רישום, מסמכים ותעודת נישואין.",
      },
    ],
    adjacent: [
      {
        guideId: "prenup-agreement",
        explicitSensitiveMatch: true,
        reason:
          "אם שוקלים להסדיר מראש ענייני רכוש, אפשר לקרוא על הסכם ממון ואיך מאשרים אותו.",
      },
      {
        guideId: "change-name",
        reason:
          "אם בוחרים לשנות שם משפחה אחרי החתונה, כך מעדכנים מסמכים וחשבונות.",
      },
      {
        guideId: "open-bank-account",
        reason:
          "אם שוקלים לפתוח חשבון משותף או לעבור בנק, אפשר להשוות תנאים ולבדוק איך עושים את זה.",
      },
    ],
  },
  {
    id: "birth",
    label: "לקראת לידה",
    direct: [
      {
        guideId: "childbirth",
        reason: "לקראת הלידה: מה להכין ומה לבדוק בימים שאחריה.",
      },
    ],
    adjacent: [
      {
        guideId: "child-savings-benefits",
        reason: "אחרי הלידה אפשר לבדוק קצבאות ואת תוכנית חיסכון לכל ילד.",
      },
      {
        guideId: "register-child-school",
        reason:
          "אם מתכננים מעון בהמשך, המדריך עוזר להבין מה להכין לקראת רישום.",
      },
    ],
  },
  {
    id: "children",
    label: "יש לי ילדים",
    context: true,
    direct: [
      {
        guideId: "register-child-school",
        childAges: ["preschool"],
        onlyWithChildAge: true,
        reason: "לקראת רישום למעון או לגן: מה להכין ואיך בודקים שיבוץ וסבסוד.",
      },
    ],
    adjacent: [
      {
        guideId: "register-child-school",
        childAges: ["primary"],
        reason:
          "אם מתקרבים לרישום לכיתה א׳, המדריך מסביר מה להכין ואיך בודקים שיבוץ. הוא לא מיועד למעבר בין כיתות ביסודי.",
      },
      {
        guideId: "child-savings-benefits",
        childAges: ["teen"],
        onlyWithChildAge: true,
        reason:
          "אם גיל 18 מתקרב, אפשר לבדוק מה קורה לחיסכון לכל ילד ומתי אפשר למשוך אותו.",
      },
      {
        guideId: "child-savings-benefits",
        childAges: ["preschool", "primary"],
        reason:
          "אפשר לבדוק את תוכנית חיסכון לכל ילד ואת המענקים הרלוונטיים למשפחה.",
      },
      {
        guideId: "leisure-activities",
        reason: "אם מחפשים חוג או קייטנה, אפשר לבדוק אפשרויות ועלויות.",
      },
      {
        guideId: "bar-bat-mitzvah",
        childAges: ["teen"],
        reason:
          "אם הילד או הילדה מתקרבים לגיל מצוות, כדאי לבדוק מה צריך להכין.",
      },
    ],
  },
  {
    id: "enlistment",
    label: 'לקראת גיוס לצה"ל',
    direct: [
      {
        guideId: "idf-enlistment",
        reason: "לקראת הגיוס: זימונים, שאלונים ומסמכים.",
      },
    ],
    adjacent: [
      {
        guideId: "get-drivers-license",
        reason:
          "אם רוצים להוציא רישיון לפני הגיוס, המדריך מסביר איך להתחיל. רישיון אינו דרישה במסלול הזה.",
        unless: "licensed",
      },
      {
        guideId: "open-bank-account",
        reason:
          "אם אין לך חשבון לקבלת תשלומים בזמן השירות, אפשר לבדוק איך פותחים אחד ומשווים עמלות.",
      },
    ],
  },
  {
    id: "discharge",
    label: 'לקראת שחרור מצה"ל',
    direct: [
      {
        guideId: "idf-discharge",
        reason: "לקראת השחרור: מסמכים, מענק, פיקדון וסידורים לאזרחות.",
      },
    ],
    adjacent: [
      {
        guideId: "academic-studies",
        reason:
          "אם שוקלים ללמוד אחרי השחרור, אפשר להתחיל בבדיקת מסלולים, תנאי קבלה ומימון.",
        unless: "studies",
      },
      {
        guideId: "rent-apartment",
        reason:
          "אם מתכננים לשכור דירה אחרי השחרור, כדאי לדעת מה לבדוק לפני חתימה.",
        unless: "rent",
      },
      {
        guideId: "job-search",
        reason:
          "אם מחפשים עבודה אזרחית אחרי השחרור, המדריך עוזר לברר זכויות ולבדוק הצעת עבודה.",
      },
    ],
  },
  {
    id: "retire",
    label: "לקראת פרישה",
    direct: [
      {
        guideId: "retirement",
        reason: "לקראת הפרישה: מה לבדוק לגבי פנסיה, קצבאות ומס.",
      },
    ],
    adjacent: [
      {
        guideId: "pension-transfer",
        reason:
          "אפשר למפות את החסכונות והכיסויים הפנסיוניים לפני החלטה. ניוד אינו צעד נדרש.",
      },
      {
        guideId: "tax-refund",
        reason:
          "אם ההכנסה השתנתה במהלך שנת הפרישה, אפשר לבדוק אם יש מקום לבקש החזר מס.",
      },
    ],
  },
  {
    id: "study",
    label: "לקראת תחילת לימודים",
    direct: [
      {
        guideId: "academic-studies",
        reason: "לקראת לימודים: בחירת מסלול, הרשמה ומימון.",
      },
    ],
    adjacent: [
      {
        guideId: "rent-apartment",
        reason:
          "אם שוכרים דירה ליד מוסד הלימודים, כדאי לבדוק את החוזה ואת הוצאות הכניסה מראש.",
        unless: "rent",
      },
      {
        guideId: "career-development",
        reason:
          "אם שוקלים הכשרה מקצועית כחלופה לתואר, המדריך מסביר איך לבדוק הכרה ומימון.",
      },
    ],
  },
  {
    id: "move",
    label: "לקראת מעבר דירה",
    direct: [
      {
        guideId: "moving-home",
        reason: "לקראת המעבר: אריזה, עדכון כתובת והעברת שירותים.",
      },
    ],
    adjacent: [
      {
        guideId: "rent-apartment",
        reason:
          "אם הדירה הבאה תהיה בשכירות, המדריך עוזר לבדוק את החוזה והעלויות.",
        unless: "rent",
      },
      {
        guideId: "buy-apartment",
        reason:
          "אם המעבר כרוך בקנייה של דירה יד שנייה, אפשר לבדוק מה עושים לפני חתימה.",
      },
    ],
  },
  {
    id: "purchase",
    label: "לקראת קניית דירה",
    direct: [
      {
        guideId: "buy-apartment",
        reason: "אם קונים דירה יד שנייה: מה לבדוק לפני החתימה.",
      },
      {
        guideId: "buy-from-developer",
        reason: "אם קונים דירה חדשה מקבלן: מה לבדוק במפרט, בחוזה ובבטוחות.",
      },
      {
        guideId: "get-mortgage",
        reason: "אם צריך משכנתא: איך מבקשים אישור עקרוני ומשווים הצעות.",
      },
    ],
    adjacent: [
      {
        guideId: "moving-home",
        reason: "אם מתכננים לעבור לדירה: אריזה, עדכון כתובת והעברת שירותים.",
      },
      {
        guideId: "sell-apartment",
        reason: "אם מוכרים דירה כדי לקנות אחרת: מה להכין לקראת המכירה.",
      },
      {
        guideId: "home-renovation",
        reason: "אם מתכננים לשפץ אחרי הקנייה: איך לתכנן תקציב ולבחור קבלן.",
      },
      {
        guideId: "investment-property",
        reason: "אם קונים להשקעה: מה לבדוק לגבי מסים, שכירות והוצאות.",
      },
      {
        guideId: "check-plumbing-inspection",
        reason: "לפני החתימה, אפשר לבדוק את מצב הצנרת ולחפש סימני נזילה.",
      },
    ],
  },
  {
    id: "renovation",
    label: "לקראת שיפוץ דירה",
    direct: [
      {
        guideId: "home-renovation",
        reason: "לקראת שיפוץ: איך לתכנן תקציב, לבדוק אם צריך היתר ולבחור קבלן.",
      },
    ],
    adjacent: [
      {
        guideId: "replace-water-heater-solar",
        reason: "אם השיפוץ כולל החלפת דוד שמש: מה לבדוק לגבי הגג והצנרת.",
      },
      {
        guideId: "install-water-filter-home",
        reason: "אם רוצים להתקין מסנן מים: איך משווים בין סוגי המסננים.",
      },
    ],
  },
  {
    id: "relocation",
    label: "לקראת רילוקיישן",
    direct: [
      {
        guideId: "relocation",
        reason: "לקראת מעבר לחו״ל: מה כדאי להסדיר בישראל ובמדינת היעד.",
      },
    ],
    adjacent: [
      {
        guideId: "passport",
        reason:
          "אם צריך להוציא דרכון או לחדש אותו לפני המעבר, כאן אפשר לבדוק איך.",
      },
      {
        guideId: "tax-refund",
        reason:
          "אם המעבר שינה את ההכנסה בישראל במהלך שנת המס, אפשר לבדוק אם יש מקום לבקש החזר.",
      },
    ],
  },
  {
    id: "work",
    label: "לקראת התחלת עבודה חדשה",
    direct: [
      {
        guideId: "start-new-job",
        reason: "לקראת עבודה חדשה: מה להכין ליום הראשון ומה לבדוק בתלוש.",
      },
    ],
    adjacent: [
      {
        guideId: "pension-transfer",
        reason:
          "במעבר עבודה כדאי להבין מה קורה לרצף הכיסויים. אין צורך להעביר קרן כדי להשתמש במדריך.",
      },
      {
        guideId: "study-fund",
        reason:
          "אם מקום העבודה החדש מציע קרן השתלמות, כדאי לבדוק זכאות והפקדות.",
      },
    ],
  },
  {
    id: "career",
    label: "חיפוש עבודה או פיתוח קריירה",
    direct: [
      {
        guideId: "job-search",
        reason: "אם מחפשים עבודה: זכויות בזמן החיפוש, ראיונות ובדיקת הצעה.",
      },
      {
        guideId: "career-development",
        reason:
          "אם מתכננים להתפתח במקצוע: בחירת הכשרה, הכרה בתעודה ואפשרויות מימון.",
      },
    ],
    adjacent: [
      {
        guideId: "start-new-job",
        reason:
          "אם מצאת עבודה, אפשר להתכונן ליום הראשון ולבדוק מסמכים, שכר ופנסיה.",
      },
    ],
  },
  {
    id: "end-employment",
    label: "לקראת סיום העסקה או אחריו",
    sensitive: true,
    direct: [
      {
        guideId: "end-employment",
        reason: "מה כדאי לבדוק בסיום העבודה: מסמכים, תשלומים וזכויות.",
      },
    ],
    adjacent: [
      {
        guideId: "unemployment-benefits",
        reason:
          "אם אתם ללא עבודה, אפשר לבדוק תנאי זכאות לדמי אבטלה ואיך מגישים תביעה.",
      },
      {
        guideId: "job-search",
        reason:
          "אם מחפשים עבודה חדשה, אפשר להיעזר במדריך להכנה לראיונות ולבדיקת הצעות.",
      },
    ],
  },
  {
    id: "divorce",
    label: "לקראת פרידה או גירושין",
    sensitive: true,
    direct: [
      {
        guideId: "divorce",
        reason:
          "לקראת פרידה או גירושין: איסוף מסמכים, יישוב סכסוך, הסכם והסדרים הנוגעים לילדים.",
      },
    ],
    adjacent: [
      {
        guideId: "write-will",
        reason:
          "אם הפרידה משנה את מה שתרצו לקבוע בצוואה, אפשר לבדוק איך מכינים או מעדכנים אותה.",
      },
      {
        guideId: "lasting-power-of-attorney",
        reason:
          "אם תרצו למנות או להחליף מיופה כוח, אפשר לקרוא איך מסדירים זאת מראש.",
      },
      {
        guideId: "change-name",
        reason:
          "אם בוחרים לשנות את שם המשפחה אחרי הפרידה, כאן מוסבר איך מעדכנים את השם והמסמכים.",
      },
    ],
  },
  {
    id: "bereavement",
    label: "אחרי פטירה של אדם קרוב",
    sensitive: true,
    direct: [
      {
        guideId: "death-of-relative",
        reason: "מה עושים עכשיו: מסמכים, זכויות, ירושה וסידורים מעשיים.",
      },
    ],
    adjacent: [
      {
        guideId: "write-will",
        reason:
          "אם בהמשך תרצו להכין או לעדכן צוואה משלכם, כאן אפשר להבין מה כדאי לכלול.",
      },
      {
        guideId: "lasting-power-of-attorney",
        reason:
          "אם תרצו להיערך למצב שבו לא תוכלו לקבל החלטות בעצמכם, אפשר לקרוא על מינוי מיופה כוח מראש.",
      },
      {
        guideId: "end-of-life-planning",
        reason:
          "אם תרצו לתכנן מראש עבורכם או עבור אדם קרוב, המדריך מרכז עניינים רפואיים ומעשיים שאפשר להסדיר.",
      },
    ],
  },
  {
    id: "elder-care",
    label: "אני עוזר/ת להורה מבוגר שצריך תמיכה",
    context: true,
    sensitive: true,
    direct: [
      {
        guideId: "elder-care",
        reason: "אפשר לבדוק אפשרויות לעזרה בבית, גמלת סיעוד ותמיכה למשפחה.",
      },
    ],
    adjacent: [
      {
        guideId: "lasting-power-of-attorney",
        reason:
          "אם ההורה רוצה להיערך מראש למצב שבו לא יוכל לקבל החלטות, אפשר לקרוא על ייפוי כוח מתמשך.",
      },
    ],
  },
  {
    id: "vehicle",
    label: "רכב",
    direct: [
      {
        guideId: "get-drivers-license",
        reason: "לקראת הוצאת רישיון: מהבקשה הראשונה ועד מבחן הנהיגה.",
      },
      {
        guideId: "buy-new-car",
        reason: "לפני שקונים רכב חדש: מה לבדוק בהזמנה, במימון וביום המסירה.",
      },
      {
        guideId: "buy-used-car",
        reason:
          "לפני שקונים רכב יד שנייה: מה לבדוק ברכב ובמסמכים לפני העברת בעלות.",
      },
      {
        guideId: "car-insurance",
        reason: "כדי לבחור ביטוח רכב: מה להשוות בהצעות, בכיסוי ובהחרגות.",
      },
      {
        guideId: "car-periodic-service",
        reason: "מה להכין לטיפול או לטסט, ומה עושים אם מתגלים ליקויים.",
      },
      {
        guideId: "sell-car",
        reason: "לקראת מכירה: איך להכין את הרכב, לקבל תשלום ולהעביר בעלות.",
      },
    ],
  },
  { id: "other", label: "שלב אחר", direct: [] },
];

const sensitiveGuideIds = new Set([
  "after-car-accident",
  "before-surgery",
  "death-of-relative",
  "divorce",
  "elder-care",
  "end-employment",
  "end-of-life-planning",
  "guardianship",
  "lasting-power-of-attorney",
  "medical-committee",
  "maternity-leave",
  "pregnancy",
  "prenup-agreement",
  "unemployment-benefits",
  "write-will",
  "childbirth",
]);

export type PathItem = {
  guide: PathGuide;
  group: "direct" | "adjacent";
  reasons: readonly string[];
};

type PathAnswers = {
  stages: readonly string[];
  excluded: readonly RefinementId[];
  childAges?: readonly ChildAgeBand[];
};

export function buildPersonalPath(
  guides: readonly PathGuide[],
  answers: PathAnswers,
) {
  const catalog = new Map(guides.map((guide) => [guide.id, guide]));
  const stages = lifeStages.filter(({ id }) => answers.stages.includes(id));
  const items = new Map<string, PathItem>();
  const matched = new Set<string>();
  const add = (guide: PathGuide, group: PathItem["group"], reason: string) => {
    const previous = items.get(guide.id);
    if (!previous) items.set(guide.id, { guide, group, reasons: [reason] });
    else if (!previous.reasons.includes(reason)) {
      items.set(guide.id, {
        ...previous,
        reasons: [...previous.reasons, reason],
      });
    }
  };
  const ages = answers.childAges ?? [];
  const ageMatches = (match: Match) =>
    ages.length === 0
      ? !match.onlyWithChildAge
      : !match.childAges || match.childAges.some((age) => ages.includes(age));
  for (const stage of stages) {
    for (const match of stage.direct) {
      if (!ageMatches(match)) continue;
      const { guideId, reason } = match;
      const guide = catalog.get(guideId);
      if (
        !guide ||
        (sensitiveGuideIds.has(guideId) &&
          !stage.sensitive &&
          !(stage.id === "birth" && guideId === "childbirth"))
      )
        continue;
      matched.add(stage.id);
      add(guide, "direct", reason);
    }
  }
  const relevantRefinements = new Set<RefinementId>();
  for (const stage of stages) {
    for (const match of stage.adjacent ?? []) {
      if (!ageMatches(match)) continue;
      const { guideId, reason, unless, explicitSensitiveMatch } = match;
      const guide = catalog.get(guideId);
      if (
        !guide ||
        (sensitiveGuideIds.has(guideId) &&
          !stage.sensitive &&
          !explicitSensitiveMatch)
      )
        continue;
      if (unless) {
        if (items.get(guideId)?.group !== "direct")
          relevantRefinements.add(unless);
        if (answers.excluded.includes(unless)) continue;
      }
      matched.add(stage.id);
      add(guide, "adjacent", reason);
    }
  }
  return {
    items: [...items.values()],
    unmatched: stages.filter(({ id }) => !matched.has(id)),
    refinements: [...relevantRefinements].map((id) => ({
      id,
      label: refinements[id],
    })),
  };
}
