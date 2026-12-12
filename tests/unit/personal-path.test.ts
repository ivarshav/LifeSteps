import { describe, expect, it } from "vitest";

import { getPublishedSteps } from "@/lib/content";
import {
  buildPersonalPath,
  lifeStages,
  type RefinementId,
} from "@/lib/personal-path";

const guides = getPublishedSteps();
function build(stages: string[], excluded: RefinementId[] = []) {
  return buildPersonalPath(guides, { stages, excluded });
}
const ids = ({ items }: ReturnType<typeof build>) =>
  items.map(({ guide }) => guide.id);

describe("personal path", () => {
  it("does not infer a stage from a skip, marital status, or an arbitrary guide ID", () => {
    expect(build([])).toEqual({ items: [], unmatched: [], refinements: [] });
    expect(ids(build(["married", "write-will", "before-surgery"]))).toEqual([]);
  });

  it("covers all four example stages from the published catalog", () => {
    expect(ids(build(["wedding", "birth", "enlistment", "retire"]))).toEqual([
      "getting-married",
      "childbirth",
      "idf-enlistment",
      "retirement",
      "child-savings-benefits",
      "get-drivers-license",
    ]);
    expect(build(["retire"]).refinements).toEqual([]);
  });

  it("offers the explicitly requested adjacent suggestions as conditional options", () => {
    const path = build(["discharge", "enlistment"]);
    expect(
      path.items
        .filter(({ group }) => group === "adjacent")
        .map(({ guide }) => guide.id),
    ).toEqual(["get-drivers-license", "academic-studies", "rent-apartment"]);
    expect(path.refinements.map(({ id }) => id)).toEqual([
      "licensed",
      "studies",
      "rent",
    ]);
    expect(
      ids(build(["discharge", "enlistment"], ["licensed", "studies", "rent"])),
    ).toEqual(["idf-enlistment", "idf-discharge"]);
  });

  it("keeps sensitive guides off ordinary routes and includes them on explicit selection only", () => {
    const ordinary = lifeStages
      .filter(({ sensitive }) => !sensitive)
      .map(({ id }) => id);
    for (const id of ordinary)
      expect(ids(build([id]))).not.toContain("divorce");
    expect(ids(build(ordinary))).not.toContain("death-of-relative");
    expect(ids(build(["divorce", "bereavement"]))).toEqual([
      "divorce",
      "death-of-relative",
    ]);
  });

  it("deduplicates a direct match and does not offer to hide it as an adjacent match", () => {
    const path = build(["discharge", "study", "move"], ["studies"]);
    expect(
      path.items.filter(({ guide }) => guide.id === "academic-studies"),
    ).toEqual([expect.objectContaining({ group: "direct" })]);
    expect(
      path.items.filter(({ guide }) => guide.id === "rent-apartment"),
    ).toHaveLength(1);
    expect(path.refinements.map(({ id }) => id)).toEqual(["rent"]);
  });

  it("reports unmatched choices and never creates links to unavailable guides", () => {
    expect(build(["other"]).unmatched.map(({ id }) => id)).toEqual(["other"]);
    const sparse = buildPersonalPath([], {
      stages: ["discharge", "retire"],
      excluded: [],
    });
    expect(sparse.unmatched.map(({ id }) => id)).toEqual([
      "discharge",
      "retire",
    ]);
    expect(sparse.items).toEqual([]);
    expect(sparse.refinements).toEqual([]);
  });
});
