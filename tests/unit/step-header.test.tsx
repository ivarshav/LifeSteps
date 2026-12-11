import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { StepHeader } from "@/components/step/StepHeader";
import type { Step } from "@/lib/schema";

const step: Step = {
  id: "demo-guide",
  nid: 1,
  categoryId: "demo",
  title: "מדריך לדוגמה",
  summary: "תקציר המדריך",
  emoji: "📘",
  keywords: [],
  sections: [],
  sources: [],
  lastReviewed: "2026-09-07",
};

afterEach(cleanup);

function dates() {
  return screen
    .getAllByRole("time")
    .map((date) => date.getAttribute("datetime"));
}

describe("guide freshness dates", () => {
  it("displays the data update date without overwriting the review date", () => {
    render(<StepHeader step={{ ...step, lastDataUpdated: "2026-12-11" }} />);
    expect(dates()).toEqual(["2026-12-11", "2026-09-07"]);
    expect(screen.getByText(/עדכון נתונים אחרון/)).toBeTruthy();
    expect(screen.getByText(/נבדק לאחרונה/)).toBeTruthy();
    expect(
      screen
        .getByRole("link", { name: "מקורות ואסמכתאות" })
        .getAttribute("href"),
    ).toBe("#sources");
  });

  it("does not claim a data update when only the review date is known", () => {
    render(<StepHeader step={step} />);
    expect(dates()).toEqual(["2026-09-07"]);
    expect(screen.queryByText(/עדכון נתונים אחרון/)).toBeNull();
  });
});
