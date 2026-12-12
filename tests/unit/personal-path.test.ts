import { describe, expect, it } from "vitest";

import { getAllCategories, getPublishedSteps } from "@/lib/content";
import { buildPersonalPath, type PathAnswers } from "@/lib/personal-path";

const defaults: PathAnswers = {
  goal: "",
  interest: "",
  married: false,
  completed: [],
};
function build(answers: Partial<PathAnswers> = {}) {
  return buildPersonalPath(getPublishedSteps(), getAllCategories(), {
    ...defaults,
    ...answers,
  });
}

describe("personal path", () => {
  it("does not guess when all questions are skipped", () => {
    expect(build()).toEqual([]);
    expect(build({ married: true })).toEqual([]);
  });

  it("keeps sensitive guides explicit-only for every category and follow-up", () => {
    for (const { id: interest } of getAllCategories()) {
      for (const goal of ["", ...getPublishedSteps().map(({ id }) => id)]) {
        const items = build({ goal, interest, married: true });
        for (const sensitive of [
          "divorce",
          "death-of-relative",
          "before-surgery",
          "medical-committee",
          "end-employment",
          "pregnancy",
        ]) {
          expect(items.some(({ guide }) => guide.id === sensitive)).toBe(
            goal === sensitive,
          );
        }
        expect(items.some(({ guide }) => guide.id === "getting-married")).toBe(
          goal === "getting-married",
        );
      }
    }
    expect(build({ goal: "divorce" })[0]?.group).toBe("now");
  });

  it("puts the direct goal first, keeps follow-ups distinct, and flags finished items", () => {
    const items = build({
      goal: "buy-apartment",
      interest: "housing",
      completed: ["get-mortgage"],
    });
    expect(items[0]).toMatchObject({
      guide: { id: "buy-apartment" },
      group: "now",
    });
    expect(
      items.find(({ guide }) => guide.id === "get-mortgage"),
    ).toMatchObject({ group: "completed" });
    expect(items.find(({ guide }) => guide.id === "moving-home")).toMatchObject(
      { group: "later", reason: expect.stringContaining("קניית דירה") },
    );
    expect(new Set(items.map(({ guide }) => guide.id)).size).toBe(items.length);
  });
});
