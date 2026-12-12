export type PathGuide = { id: string; title: string };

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
  { id: "other", label: "שלב אחר שלא מופיע כאן", direct: [] },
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
