export type PathGuide = { id: string; title: string; nid: number };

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

type Match = { guideId: string; reason: string; unless?: RefinementId };
type Stage = {
  id: string;
  label: string;
  sensitive?: boolean;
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
        guideId: "change-name",
        reason:
          "אם בוחרים לשנות שם משפחה אחרי החתונה, כך מעדכנים מסמכים וחשבונות.",
      },
      {
        guideId: "open-bank-account",
        reason: "אם שוקלים לפתוח חשבון משותף, אפשר לבדוק מה להשוות לפני פתיחה.",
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
    id: "divorce",
    label: "לקראת פרידה או גירושין",
    sensitive: true,
    direct: [
      { guideId: "divorce", reason: "מופיע רק כי בחרת במפורש באפשרות הזאת." },
    ],
  },
  {
    id: "bereavement",
    label: "אחרי פטירה של אדם קרוב",
    sensitive: true,
    direct: [
      {
        guideId: "death-of-relative",
        reason: "מופיע רק כי בחרת במפורש באפשרות הזאת.",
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
  reason: string;
};

type PathAnswers = {
  stages: readonly string[];
  excluded: readonly RefinementId[];
};

export function buildPersonalPath(
  guides: readonly PathGuide[],
  answers: PathAnswers,
) {
  const catalog = new Map(guides.map((guide) => [guide.id, guide]));
  const stages = lifeStages.filter(({ id }) => answers.stages.includes(id));
  const items = new Map<string, PathItem>();
  const unmatched: Stage[] = [];
  for (const stage of stages) {
    let hasDirect = false;
    for (const { guideId, reason } of stage.direct) {
      const guide = catalog.get(guideId);
      if (
        !guide ||
        (sensitiveGuideIds.has(guideId) &&
          !stage.sensitive &&
          !(stage.id === "birth" && guideId === "childbirth"))
      )
        continue;
      hasDirect = true;
      if (!items.has(guideId))
        items.set(guideId, { guide, group: "direct", reason });
    }
    if (!hasDirect) unmatched.push(stage);
  }
  const relevantRefinements = new Set<RefinementId>();
  for (const stage of stages) {
    for (const { guideId, reason, unless } of stage.adjacent ?? []) {
      const guide = catalog.get(guideId);
      if (
        !guide ||
        sensitiveGuideIds.has(guideId) ||
        items.get(guideId)?.group === "direct"
      )
        continue;
      if (unless) relevantRefinements.add(unless);
      if (items.has(guideId) || (unless && answers.excluded.includes(unless)))
        continue;
      items.set(guideId, { guide, group: "adjacent", reason });
    }
  }
  return {
    items: [...items.values()],
    unmatched,
    refinements: [...relevantRefinements].map((id) => ({
      id,
      label: refinements[id],
    })),
  };
}
