import type { Step } from "./schema";

export type PathGuide = Pick<Step, "id" | "title" | "categoryId">;
export type PathAnswers = {
  goal: string;
  interest: string;
  married: boolean;
  completed: readonly string[];
};

export type PathItem = {
  guide: PathGuide;
  group: "now" | "later" | "completed";
  reason: string;
};

// These links are reviewed for this feature. Don't use the generic catalog's
// audience, category membership or related links as implicit recommendations.
// An unlisted guide is explicit-only by default, including all sensitive topics.
const followUps = new Map<string, readonly string[]>([
  [
    "buy-apartment",
    ["get-mortgage", "check-plumbing-inspection", "moving-home"],
  ],
  ["buy-from-developer", ["get-mortgage", "moving-home"]],
  ["rent-apartment", ["moving-home"]],
  ["buy-new-car", ["car-insurance", "car-periodic-service"]],
  ["buy-used-car", ["car-insurance", "car-periodic-service"]],
  ["job-search", ["start-new-job"]],
  ["start-new-job", ["pension-transfer", "study-fund"]],
  ["passport", ["travel-abroad"]],
  ["travel-abroad", ["passport"]],
  ["childbirth", ["child-savings-benefits", "register-child-school"]],
]);

const interestPicks = new Map<string, readonly string[]>([
  ["vehicle", ["car-insurance", "car-periodic-service"]],
  ["housing", ["rent-apartment", "buy-apartment"]],
  ["family", ["getting-married", "child-savings-benefits"]],
  ["career", ["career-development", "study-fund", "tax-refund"]],
  ["health", ["switch-health-fund", "health-insurance"]],
  ["legal", ["change-name"]],
  ["army-edu", ["academic-studies"]],
  ["travel", ["passport", "travel-abroad"]],
  ["retirement", ["retirement"]],
]);

// A second gate protects opt-in topics even if someone later adds one to a list.
const explicitOnly = new Set([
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

export function buildPersonalPath(
  guides: readonly PathGuide[],
  categories: readonly { id: string; title: string }[],
  answers: PathAnswers,
): PathItem[] {
  const catalog = new Map(guides.map((guide) => [guide.id, guide]));
  const result = new Map<string, PathItem>();
  function add(id: string, group: "now" | "later", reason: string) {
    const guide = catalog.get(id);
    if (!guide || result.has(id)) return;
    if (
      group === "later" &&
      (explicitOnly.has(id) || (answers.married && id === "getting-married"))
    )
      return;
    result.set(
      id,
      answers.completed.includes(id)
        ? { guide, group: "completed", reason: "סומן שכבר טיפלת בנושא הזה." }
        : { guide, group, reason },
    );
  }

  const goal = catalog.get(answers.goal);
  if (goal) {
    add(goal.id, "now", "זה הנושא שבחרת לטפל בו עכשיו.");
    for (const id of followUps.get(goal.id) ?? []) {
      add(id, "later", `מדריך קשור לנושא שבחרת: ${goal.title}.`);
    }
  }
  const interest = categories.find(({ id }) => id === answers.interest);
  if (interest) {
    for (const id of interestPicks.get(interest.id) ?? []) {
      add(id, "later", `לעיון לפי התחום שבחרת: ${interest.title}.`);
    }
  }
  return [...result.values()];
}
