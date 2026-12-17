import { describe, expect, it } from "vitest";

import { getPublishedSteps } from "@/lib/content";
import {
  buildPersonalPath,
  isPersonalPathTitle,
  lifeStages,
  nextPersonalPathTitle,
  normalizePathSearch,
  PERSONAL_PATH_TITLE,
  type RefinementId,
  type ChildAgeBand,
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

  it("adds all renovation and car guides only for their explicit selections", () => {
    const renovation = [
      "home-renovation",
      "replace-water-heater-solar",
      "install-water-filter-home",
    ];
    const vehicle = [
      "get-drivers-license",
      "buy-new-car",
      "buy-used-car",
      "car-insurance",
      "car-periodic-service",
      "sell-car",
    ];
    const both = build(["renovation", "vehicle"]);
    expect(both.items.map(({ guide, group }) => [guide.id, group])).toEqual(
      [
        ...["home-renovation", ...vehicle].map((id) => [id, "direct"]),
        ...renovation.slice(1).map((id) => [id, "adjacent"]),
      ],
    );
    expect(both.unmatched).toEqual([]);
    expect(both.refinements).toEqual([]);
    expect(ids(build(["renovation"]))).toEqual(renovation);
    expect(ids(build(["vehicle"]))).toEqual(vehicle);
    expect(ids(build(["move"]))).not.toContain("home-renovation");
    expect(ids(build(["move"]))).not.toContain("buy-new-car");
    expect(ids(build(["vehicle"]))).not.toContain("after-car-accident");
  });

  it("maps apartment purchase to all eight published guides and merges the overlapping renovation recommendation", () => {
    const purchase = build(["purchase"]);
    expect(purchase.items.map(({ guide, group }) => [guide.id, group])).toEqual([
      ["buy-apartment", "direct"],
      ["buy-from-developer", "direct"],
      ["get-mortgage", "direct"],
      ["moving-home", "adjacent"],
      ["sell-apartment", "adjacent"],
      ["home-renovation", "adjacent"],
      ["investment-property", "adjacent"],
      ["check-plumbing-inspection", "adjacent"],
    ]);
    expect(purchase.unmatched).toEqual([]);
    expect(purchase.refinements).toEqual([]);
    const combined = build(["purchase", "renovation"]);
    expect(combined.items).toHaveLength(10);
    const shared = combined.items.filter(({ guide }) => guide.id === "home-renovation");
    expect(shared).toHaveLength(1);
    expect(shared[0]).toMatchObject({ group: "direct" });
    expect(shared[0]?.reasons).toHaveLength(2);
    expect(ids(build(["move", "renovation"]))).not.toContain("check-plumbing-inspection");
  });

  it("covers all four example stages from the published catalog", () => {
    expect(ids(build(["wedding", "birth", "enlistment", "retire"]))).toEqual(
      expect.arrayContaining([
        "getting-married",
        "childbirth",
        "idf-enlistment",
        "retirement",
        "child-savings-benefits",
        "get-drivers-license",
      ]),
    );
    expect(build(["retire"]).refinements).toEqual([]);
  });

  it("offers the explicitly requested adjacent suggestions as conditional options", () => {
    const path = build(["discharge", "enlistment"]);
    expect(
      path.items
        .filter(({ group }) => group === "adjacent")
        .map(({ guide }) => guide.id),
    ).toEqual(
      expect.arrayContaining([
        "get-drivers-license",
        "academic-studies",
        "rent-apartment",
        "job-search",
      ]),
    );
    expect(path.refinements.map(({ id }) => id)).toEqual([
      "licensed",
      "studies",
      "rent",
    ]);
    expect(
      ids(build(["discharge", "enlistment"], ["licensed", "studies", "rent"])),
    ).toEqual([
      "idf-enlistment",
      "idf-discharge",
      "open-bank-account",
      "job-search",
    ]);
  });

  it("keeps sensitive guides off ordinary routes and includes them on explicit selection only", () => {
    const ordinary = lifeStages
      .filter(({ sensitive }) => !sensitive)
      .map(({ id }) => id);
    for (const id of ordinary)
      expect(ids(build([id]))).not.toContain("divorce");
    const sensitive = [
      "death-of-relative",
      "write-will",
      "lasting-power-of-attorney",
      "end-of-life-planning",
    ];
    for (const id of sensitive) {
      expect(ids(build(ordinary))).not.toContain(id);
    }
    expect(
      build(["bereavement"]).items.map(({ guide, group }) => [guide.id, group]),
    ).toEqual([
      ["death-of-relative", "direct"],
      ...sensitive.slice(1).map((id) => [id, "adjacent"]),
    ]);
  });

  it("offers optional guides only under their explicitly mapped wedding or separation stage", () => {
    const adjacentIds = (stage: string) =>
      build([stage])
        .items.filter(({ group }) => group === "adjacent")
        .map(({ guide }) => guide.id);
    expect(adjacentIds("divorce")).toEqual([
      "write-will",
      "lasting-power-of-attorney",
      "change-name",
    ]);
    expect(adjacentIds("wedding")).toEqual([
      "prenup-agreement",
      "change-name",
      "open-bank-account",
    ]);
    expect(
      ids(
        build(
          lifeStages.filter(({ id }) => id !== "wedding").map(({ id }) => id),
        ),
      ),
    ).not.toContain("prenup-agreement");
    expect(ids(build(["divorce"]))).not.toContain("end-of-life-planning");
  });

  it("maps children and end of employment without inferring either from another stage", () => {
    expect(ids(build(["children"]))).toEqual([
      "register-child-school",
      "child-savings-benefits",
      "leisure-activities",
      "bar-bat-mitzvah",
    ]);
    expect(ids(build(["birth"]))).not.toContain("bar-bat-mitzvah");
    expect(ids(build(["end-employment"]))).toEqual([
      "end-employment",
      "unemployment-benefits",
      "job-search",
    ]);
    expect(ids(build(["career", "work"]))).not.toContain(
      "unemployment-benefits",
    );
  });

  it("adds relocation and care guides only for their explicit choices", () => {
    expect(ids(build(["relocation"]))).toEqual([
      "relocation",
      "passport",
      "tax-refund",
    ]);
    expect(ids(build(["elder-care"]))).toEqual([
      "elder-care",
      "lasting-power-of-attorney",
    ]);
    expect(ids(build(["children", "retire", "move"]))).not.toContain(
      "elder-care",
    );
    expect(ids(build(["move"]))).not.toContain("relocation");
  });

  it("uses child age bands only with explicit parenting context and combines multiple bands", () => {
    const forAge = (childAges: ChildAgeBand[], stages = ["children"]) =>
      buildPersonalPath(guides, { stages, excluded: [], childAges });
    expect(ids(forAge(["preschool"]))).toEqual([
      "register-child-school",
      "child-savings-benefits",
      "leisure-activities",
    ]);
    const teen = forAge(["teen"]);
    expect(
      teen.items.find(({ guide }) => guide.id === "child-savings-benefits")
        ?.group,
    ).toBe("adjacent");
    expect(teen.items[0]?.reasons[0]).toContain("אם גיל 18 מתקרב");
    expect(ids(teen)).toEqual([
      "child-savings-benefits",
      "leisure-activities",
      "bar-bat-mitzvah",
    ]);
    const registration = (childAges: ChildAgeBand[]) =>
      forAge(childAges).items.find(
        ({ guide }) => guide.id === "register-child-school",
      );
    expect(registration(["primary"])).toMatchObject({ group: "adjacent" });
    expect(registration(["primary"])?.reasons[0]).toContain(
      "אם מתקרבים לרישום לכיתה א׳",
    );
    expect(registration(["preschool", "primary"])).toMatchObject({
      group: "direct",
    });
    expect(registration(["preschool", "primary"])?.reasons).toHaveLength(2);
    expect(registration([])).toMatchObject({ group: "adjacent" });
    expect(ids(forAge(["primary", "teen"]))).toEqual([
      "register-child-school",
      "child-savings-benefits",
      "leisure-activities",
      "bar-bat-mitzvah",
    ]);
    expect(ids(forAge(["teen"], []))).toEqual([]);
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

  it("offers several available guides for standard stages, with career options separated from next steps", () => {
    for (const id of [
      "wedding",
      "birth",
      "enlistment",
      "retire",
      "study",
      "move",
      "work",
    ]) {
      expect(
        build([id]).items.filter(({ group }) => group === "adjacent"),
      ).toHaveLength(id === "wedding" ? 3 : 2);
    }
    expect(
      build(["career"]).items.map(({ guide, group }) => [guide.id, group]),
    ).toEqual([
      ["job-search", "direct"],
      ["career-development", "direct"],
      ["start-new-job", "adjacent"],
    ]);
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

  it("keeps distinct reasons for each matching stage on one guide", () => {
    const path = build(["wedding", "divorce", "bereavement", "elder-care"]);
    const nameChange = path.items.filter(
      ({ guide }) => guide.id === "change-name",
    );
    expect(nameChange).toHaveLength(1);
    expect(nameChange[0]?.reasons).toEqual([
      expect.stringContaining("אחרי החתונה"),
      expect.stringContaining("אחרי הפרידה"),
    ]);
    const power = path.items.filter(
      ({ guide }) => guide.id === "lasting-power-of-attorney",
    );
    expect(power).toHaveLength(1);
    expect(power[0]?.reasons).toEqual(
      expect.arrayContaining([
        expect.stringContaining("בעצמכם"),
        expect.stringContaining("אם ההורה רוצה"),
      ]),
    );
  });

  it("normalizes both common spellings of divorce for manual guide search", () => {
    expect(normalizePathSearch("גירושים")).toBe(normalizePathSearch("גירושין"));
    expect(normalizePathSearch("גֵירוּשִׁין")).toBe(
      normalizePathSearch("גירושין"),
    );
  });

  it("names saved personal paths without reusing an existing title", () => {
    expect(nextPersonalPathTitle([])).toBe(PERSONAL_PATH_TITLE);
    expect(nextPersonalPathTitle(["רשימה אחרת", undefined])).toBe(
      PERSONAL_PATH_TITLE,
    );
    expect(nextPersonalPathTitle([PERSONAL_PATH_TITLE])).toBe(
      `${PERSONAL_PATH_TITLE} 2`,
    );
    expect(
      nextPersonalPathTitle([PERSONAL_PATH_TITLE, `${PERSONAL_PATH_TITLE} 2`]),
    ).toBe(`${PERSONAL_PATH_TITLE} 3`);
    expect(
      nextPersonalPathTitle([PERSONAL_PATH_TITLE], `${PERSONAL_PATH_TITLE} 2`),
    ).toBe(`${PERSONAL_PATH_TITLE} 2`);
  });

  it("recognizes only personal-path titles", () => {
    expect(isPersonalPathTitle(PERSONAL_PATH_TITLE)).toBe(true);
    expect(isPersonalPathTitle(`${PERSONAL_PATH_TITLE} 12`)).toBe(true);
    expect(isPersonalPathTitle("רשימת צעדים")).toBe(false);
    expect(isPersonalPathTitle(undefined)).toBe(false);
    expect(isPersonalPathTitle(`${PERSONAL_PATH_TITLE}ים`)).toBe(false);
  });
});
