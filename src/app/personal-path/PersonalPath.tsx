"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import {
  buildPersonalPath,
  childAgeBands,
  type ChildAgeBand,
  isPersonalPathTitle,
  lifeStages,
  nextPersonalPathTitle,
  normalizePathSearch,
  type PathGuide,
  type RefinementId,
} from "@/lib/personal-path";
import {
  getSavedLists,
  removeSavedList,
  saveList,
  updateSavedList,
  type SavedList,
} from "@/lib/saved-lists";
import type { ShareSelection } from "@/lib/share";

function isPersonalPath(list: SavedList) {
  return list.kind === "personal-path" || isPersonalPathTitle(list.selection.t);
}

const groups = [
  ["direct", "מדריכים לשלב שבחרת"],
  ["adjacent", "מה עוד יכול להתאים"],
] as const;

function toggle<T>(items: readonly T[], item: T) {
  return items.includes(item)
    ? items.filter((value) => value !== item)
    : [...items, item];
}

function Choice({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <label
      className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border px-3 py-2 text-[var(--gray-900)] hover:border-[var(--brand-300)] ${checked ? "border-[var(--brand-500)] bg-[var(--brand-50)]" : "border-[var(--gray-200)] bg-[var(--surface)]"}`}
    >
      <input
        type="checkbox"
        className="size-5 shrink-0 accent-[var(--brand-600)]"
        checked={checked}
        onChange={onChange}
      />
      {label}
    </label>
  );
}

type CatalogGuide = PathGuide & { categoryId: string };
type CatalogCategory = { id: string; title: string };

type Draft = {
  step: "events" | "refine" | "results";
  stages: string[];
  excluded: RefinementId[];
  choices: Record<number, boolean>;
  query: string;
  category: string | null;
  childAges: ChildAgeBand[];
  pathName: string;
  editingId: string | null;
};

// Keep this tab's draft through client-side navigation, not document reloads.
// Only createList writes an explicitly saved list to browser storage.
let tabDraft: Draft | undefined;
const emptyDraft: Draft = {
  step: "events",
  stages: [],
  excluded: [],
  choices: {},
  query: "",
  category: null,
  childAges: [],
  pathName: "",
  editingId: null,
};

export function PersonalPath({
  guides,
  categories,
}: {
  guides: readonly CatalogGuide[];
  categories: readonly CatalogCategory[];
}) {
  const [draft, setDraft] = useState(() => tabDraft ?? emptyDraft);
  const {
    step,
    stages,
    excluded,
    choices,
    query,
    category,
    childAges,
    pathName,
    editingId,
  } = draft;
  function updateDraft(patch: Partial<Draft>) {
    setDraft((previous) => ({ ...previous, ...patch }));
  }
  const [saveStatus, setSaveStatus] = useState<
    "saved" | "updated" | "error" | null
  >(null);
  const [savedPaths, setSavedPaths] = useState<SavedList[]>([]);
  const [pathsError, setPathsError] = useState("");
  const [pendingDelete, setPendingDelete] = useState<SavedList | null>(null);
  const savedHeading = useRef<HTMLHeadingElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const path = buildPersonalPath(guides, { stages, excluded, childAges });

  const suggested = new Set(path.items.map(({ guide }) => guide.nid));
  const defaults = new Set(
    path.items.flatMap(({ guide, group }) =>
      group === "direct" ? [guide.nid] : [],
    ),
  );
  const picked = guides
    .filter(({ nid }) => choices[nid] ?? defaults.has(nid))
    .map(({ nid }) => nid);
  const words = normalizePathSearch(query).trim().split(/\s+/).filter(Boolean);
  const otherSelected = stages.includes("other");
  const manualCatalog = guides.filter((guide) => !suggested.has(guide.nid));
  const browseCategories = categories.filter(({ id }) =>
    manualCatalog.some((guide) => guide.categoryId === id),
  );
  const found =
    words.length || category
      ? manualCatalog.filter(
          (guide) =>
            (!category || guide.categoryId === category) &&
            words.every((word) =>
              normalizePathSearch(guide.title).includes(word),
            ),
        )
      : [];
  const manualPicks = picked.flatMap((nid) => {
    const guide = guides.find((item) => item.nid === nid);
    return guide && !suggested.has(nid) ? [guide] : [];
  });

  useEffect(() => {
    tabDraft = draft;
  }, [draft]);

  useEffect(() => {
    if (moved.current) heading.current?.focus();
    moved.current = false;
  }, [step, editingId]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSavedPaths(getSavedLists().filter(isPersonalPath));
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  function refreshPaths() {
    setSavedPaths(getSavedLists().filter(isPersonalPath));
  }

  function move(next: Draft["step"], patch: Partial<Draft> = {}) {
    moved.current = true;
    updateDraft({ ...patch, step: next });
  }

  function showResults(resetAnswers: "all" | "exclusions" | null = null) {
    const patch: Partial<Draft> = { query: "", category: null };
    if (resetAnswers === "all")
      Object.assign(patch, { stages: [], childAges: [] });
    if (resetAnswers) patch.excluded = [];
    setSaveStatus(null);
    move("results", patch);
  }

  function pick(nid: number) {
    setDraft((previous) => ({
      ...previous,
      choices: {
        ...previous.choices,
        [nid]: !(previous.choices[nid] ?? defaults.has(nid)),
      },
    }));
    setSaveStatus(null);
  }

  function createList() {
    if (!picked.length) return;
    const ordered = [
      ...path.items.map(({ guide }) => guide.nid),
      ...manualPicks.map(({ nid }) => nid),
    ];
    const lists = getSavedLists();
    const editing = lists.find((list) => list.id === editingId);
    const existingSteps = new Map(editing?.selection.s);
    const selection: ShareSelection = {
      ...editing?.selection,
      v: 1,
      t:
        pathName.trim() ||
        nextPersonalPathTitle(
          lists
            .filter((list) => list.id !== editingId)
            .map((list) => list.selection.t),
        ),
      s: ordered
        .filter((nid) => picked.includes(nid))
        .map((nid) => [nid, existingSteps.get(nid) ?? []]),
    };
    const saved = editingId
      ? updateSavedList(editingId, selection, "personal-path")
      : saveList(selection, "personal-path");
    setSaveStatus(saved ? (editingId ? "updated" : "saved") : "error");
    if (saved) {
      refreshPaths();
      if (!editingId) {
        reset();
        setSaveStatus("saved");
      }
    }
  }

  function editPath(list: SavedList) {
    setSaveStatus(null);
    move("results", {
      ...emptyDraft,
      pathName: list.selection.t ?? "",
      choices: Object.fromEntries(list.selection.s.map(([nid]) => [nid, true])),
      editingId: list.id,
    });
  }

  function deletePath(id: string) {
    if (!removeSavedList(id)) {
      setPathsError(
        "לא הצלחנו למחוק את המסלול. כדאי לבדוק שאחסון הדפדפן זמין ולנסות שוב.",
      );
      return;
    }
    setPathsError("");
    if (editingId === id) reset();
    refreshPaths();
    requestAnimationFrame(() =>
      (savedHeading.current ?? heading.current)?.focus(),
    );
  }

  function changeStage(id: string) {
    const next = toggle(stages, id);
    updateDraft({
      stages: next,
      childAges: id === "children" && !next.includes(id) ? [] : childAges,
    });
  }

  function reset() {
    setSaveStatus(null);
    setDraft(emptyDraft);
    if (step === "events") heading.current?.focus();
    else moved.current = true;
  }

  function renderStages(group: "ordinary" | "context" | "sensitive") {
    return lifeStages
      .filter(
        ({ context, sensitive }) =>
          (context ? "context" : sensitive ? "sensitive" : "ordinary") ===
          group,
      )
      .map(({ id, label }) => (
        <Choice
          key={id}
          label={label}
          checked={stages.includes(id)}
          onChange={() => changeStage(id)}
        />
      ));
  }

  return (
    <>
      <noscript>
        כדי לבנות מסלול אישי צריך להפעיל JavaScript. אפשר לחפש במדריכים גם בלי
        שאלון.
      </noscript>
      <Card className="p-4 sm:p-7">
        {savedPaths.length > 0 && (
          <section aria-labelledby="saved-paths" className="mb-6">
            <h2
              id="saved-paths"
              ref={savedHeading}
              tabIndex={-1}
              className="text-xl font-bold text-[var(--gray-900)]"
            >
              המסלולים האישיים ששמרת
            </h2>
            <p className="mt-1 text-sm text-[var(--gray-600)]">
              נשמרו רק בדפדפן הזה.
            </p>
            {pathsError && (
              <p role="alert" className="mt-2 text-sm text-[var(--danger-500)]">
                {pathsError}
              </p>
            )}
            <ul className="mt-3 grid gap-2">
              {savedPaths.map((list) => (
                <li
                  key={list.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--gray-200)] bg-[var(--bg)] px-4 py-3"
                >
                  <div>
                    <Link
                      prefetch={false}
                      href={`/s#${list.payload}`}
                      className="font-semibold [overflow-wrap:anywhere] underline"
                      dir="auto"
                    >
                      {list.selection.t}
                    </Link>
                    <p className="mt-1 text-sm text-[var(--gray-600)]">
                      {list.selection.s.length} מדריכים · נשמר{" "}
                      {new Intl.DateTimeFormat("he-IL", {
                        dateStyle: "medium",
                      }).format(new Date(list.savedAt))}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => editPath(list)}
                      aria-label={`עריכת ${list.selection.t}`}
                    >
                      עריכה
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setPendingDelete(list)}
                      aria-label={`מחיקת ${list.selection.t}`}
                    >
                      מחיקה
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}
        <h2
          className="scroll-mt-[calc(var(--hdr-h)+1rem)] text-xl font-bold text-[var(--gray-900)]"
          ref={heading}
          tabIndex={-1}
        >
          {
            {
              events: savedPaths.length
                ? "יצירת מסלול נוסף"
                : "מה קורה בחיים שלך עכשיו או בקרוב?",
              refine: "מה לא צריך להציע לך?",
              results: editingId ? "עריכת המסלול" : "המסלול שלך",
            }[step]
          }
        </h2>
        {step === "events" && (
          <>
            {saveStatus === "saved" && (
              <div className="my-3 flex flex-wrap items-center gap-3 rounded-lg border border-[var(--gray-200)] p-3">
                <p
                  role="status"
                  className="text-sm font-semibold text-[var(--accent-700)]"
                >
                  המסלול נשמר ומופיע למעלה.
                </p>
                <Link
                  prefetch={false}
                  href="/saved/"
                  className="text-sm underline"
                >
                  לרשימות ששמרתי
                </Link>
              </div>
            )}
            <fieldset className="mt-2">
              <legend className="mb-3 text-sm text-[var(--gray-700)]">
                {savedPaths.length > 0 && "מה קורה בחיים שלך עכשיו או בקרוב? "}
                אפשר לבחור כמה שלבים, או לדלג.
              </legend>
              <div className="grid gap-2 sm:grid-cols-2">
                {renderStages("ordinary")}
              </div>
            </fieldset>
            <fieldset className="mt-4">
              <legend className="mb-2 text-sm font-semibold text-[var(--gray-700)]">
                מה עוד רלוונטי למשפחה שלך? (לא חובה)
              </legend>
              <div className="grid gap-2 sm:grid-cols-2">
                {renderStages("context")}
              </div>
            </fieldset>
            {stages.includes("children") && (
              <fieldset className="mt-3 rounded-lg border border-[var(--gray-200)] p-3">
                <legend className="px-1 text-sm font-semibold text-[var(--gray-700)]">
                  אילו קבוצות גיל רלוונטיות? (לא חובה)
                </legend>
                <p className="mb-2 text-sm text-[var(--gray-700)]">
                  אפשר לבחור כמה.
                </p>
                <div className="grid gap-2 sm:grid-cols-3">
                  {childAgeBands.map(({ id, label }) => (
                    <Choice
                      key={id}
                      label={label}
                      checked={childAges.includes(id)}
                      onChange={() =>
                        updateDraft({ childAges: toggle(childAges, id) })
                      }
                    />
                  ))}
                </div>
              </fieldset>
            )}
            <details
              className="mt-3"
              open={
                lifeStages.some(
                  ({ id, sensitive, context }) =>
                    sensitive && !context && stages.includes(id),
                ) || undefined
              }
            >
              <summary className="w-fit cursor-pointer py-2 text-sm font-semibold text-[var(--gray-700)]">
                מצבי חיים אישיים נוספים (לא חובה)
              </summary>
              <div className="mt-1 grid gap-2 sm:grid-cols-2">
                {renderStages("sensitive")}
              </div>
            </details>
          </>
        )}
        {step === "refine" && (
          <fieldset className="mt-2">
            <legend className="mb-3 text-sm text-[var(--gray-700)]">
              לפי השלבים שבחרת, יש כמה דברים שאולי כבר לא רלוונטיים.
            </legend>
            <div className="grid gap-2">
              {path.refinements.map(({ id, label }) => (
                <Choice
                  key={id}
                  label={label}
                  checked={excluded.includes(id)}
                  onChange={() =>
                    updateDraft({ excluded: toggle(excluded, id) })
                  }
                />
              ))}
            </div>
          </fieldset>
        )}
        {step === "results" && (
          <>
            {stages.length === 0 && !editingId && (
              <p className="mt-2">
                לא נבחר שלב חיים. אפשר לחפש מדריכים ולהרכיב רשימה בעצמך.
              </p>
            )}
            {editingId && (
              <p className="mt-2">
                עריכת המסלול ששמרת: אפשר להוסיף או להסיר מדריכים ואז לשמור.
              </p>
            )}
            {path.items.length > 0 && (
              <p className="mt-2 text-sm text-[var(--gray-700)]">
                אלה הצעות לקריאה לפי מה שבחרת. אין כאן דרישות, מועדים או קביעה
                של זכאות. אפשר לבחור מה ייכנס לרשימה שלך.
              </p>
            )}
            {path.unmatched.length > 0 && manualPicks.length === 0 && (
              <div className="mt-3 rounded-lg border border-[var(--gray-200)] bg-[var(--bg)] px-3 py-2 text-sm">
                {otherSelected
                  ? "אפשר לעיין בקטגוריות או לחפש מדריכים ולהוסיף את מה שמתאים לך."
                  : `אין כרגע מדריך ישיר עבור: ${path.unmatched.map(({ label }) => label).join(", ")}. אפשר לבחור מדריכים בחיפוש למטה במקום לקבל הצעות לא קשורות.`}
              </div>
            )}
            {path.unmatched.length > 0 && manualPicks.length > 0 && (
              <div
                aria-live="polite"
                className="mt-3 rounded-lg border border-[var(--accent-500)] bg-[var(--accent-50)] px-3 py-2 text-sm"
              >
                המדריכים שבחרת ייכנסו למסלול האישי שלך. אפשר להוסיף או להסיר
                אותם למטה.
              </div>
            )}
            {groups.map(([group, label]) => {
              const entries = path.items.filter((item) => item.group === group);
              if (!entries.length) return null;
              return (
                <section
                  aria-labelledby={`path-${group}`}
                  key={group}
                  className="mt-5"
                >
                  <h3
                    id={`path-${group}`}
                    className="text-lg font-bold text-[var(--gray-900)]"
                  >
                    {label}
                  </h3>
                  <ul className="mt-2 grid gap-2">
                    {entries.map(({ guide, reasons }) => (
                      <li
                        key={guide.id}
                        className="rounded-lg border border-[var(--gray-200)] bg-[var(--bg)] px-4 py-3"
                      >
                        <Link
                          prefetch={false}
                          href={`/steps/${guide.id}/`}
                          className="font-semibold underline"
                        >
                          {guide.title}
                        </Link>
                        {reasons.map((reason) => (
                          <p
                            key={reason}
                            className="mt-1 text-sm text-[var(--gray-700)]"
                          >
                            {reason}
                          </p>
                        ))}
                        <label className="mt-2 flex min-h-11 w-fit cursor-pointer items-center gap-2 text-sm">
                          <input
                            type="checkbox"
                            checked={picked.includes(guide.nid)}
                            onChange={() => pick(guide.nid)}
                            aria-label={`לכלול ברשימה: ${guide.title}`}
                            className="size-5 accent-[var(--brand-600)]"
                          />
                          לכלול ברשימה
                        </label>
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })}
            <section
              aria-labelledby="path-manual"
              className="mt-5 border-t border-[var(--gray-200)] pt-4"
            >
              <h3
                id="path-manual"
                className="text-lg font-bold text-[var(--gray-900)]"
              >
                {path.items.length
                  ? "הוספת מדריכים לרשימה"
                  : "בחירת מדריכים לרשימה"}
              </h3>
              {otherSelected && browseCategories.length > 0 && (
                <fieldset className="mt-3">
                  <legend className="mb-2 text-sm font-semibold text-[var(--gray-700)]">
                    עיון לפי קטגוריה
                  </legend>
                  <div className="flex flex-wrap gap-2">
                    {browseCategories.map(({ id, title }) => (
                      <Button
                        key={id}
                        size="sm"
                        className="min-h-11"
                        variant={category === id ? "primary" : "secondary"}
                        aria-pressed={category === id}
                        onClick={() => {
                          updateDraft({
                            category: category === id ? null : id,
                            query: "",
                          });
                        }}
                      >
                        {title}
                      </Button>
                    ))}
                  </div>
                </fieldset>
              )}
              <label
                htmlFor="path-guide-search"
                className="mt-2 block text-sm text-[var(--gray-700)]"
              >
                חיפוש מדריך להוספה
              </label>
              <input
                id="path-guide-search"
                type="search"
                value={query}
                onChange={(event) => {
                  updateDraft({
                    query: event.currentTarget.value,
                    category: null,
                  });
                }}
                className="mt-1 min-h-11 w-full rounded-lg border border-[var(--gray-300)] bg-[var(--surface)] px-3"
              />
              {(words.length > 0 || category) &&
                (found.length ? (
                  <ul className="mt-2 grid gap-1">
                    {(category ? found : found.slice(0, 8)).map((guide) => (
                      <li key={guide.id}>
                        <Choice
                          label={`לכלול ברשימה: ${guide.title}`}
                          checked={picked.includes(guide.nid)}
                          onChange={() => pick(guide.nid)}
                        />
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2 text-sm text-[var(--gray-700)]">
                    לא נמצאו מדריכים נוספים בשם הזה. אפשר לנסות מילה אחרת או
                    לעיין בקטגוריות.
                  </p>
                ))}
              {manualPicks.length > 0 && (
                <ul
                  aria-label={editingId ? "מדריכים במסלול" : "מדריכים שבחרת"}
                  className="mt-3 grid gap-1"
                >
                  {manualPicks.map((guide) => (
                    <li
                      key={guide.id}
                      className="flex flex-wrap items-center justify-between gap-2 text-sm"
                    >
                      <span>{guide.title}</span>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => pick(guide.nid)}
                        aria-label={`הסרת ${guide.title} מהרשימה`}
                      >
                        הסרה
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </section>
            <div className="mt-5 border-t border-[var(--gray-200)] pt-4">
              <p className="text-sm text-[var(--gray-700)]">
                נבחרו {picked.length} מדריכים. הרשימה נשמרת רק בדפדפן הזה.
              </p>
              <label
                htmlFor="personal-path-name"
                className="mt-3 block text-sm font-semibold text-[var(--gray-900)]"
              >
                שם המסלול (לא חובה)
              </label>
              <input
                id="personal-path-name"
                type="text"
                maxLength={60}
                dir="auto"
                value={pathName}
                aria-describedby="personal-path-name-hint"
                onChange={(event) => {
                  updateDraft({ pathName: event.currentTarget.value });
                  setSaveStatus(null);
                }}
                className="mt-1 min-h-11 w-full rounded-lg border border-[var(--gray-300)] bg-[var(--surface)] px-3"
              />
              <p
                id="personal-path-name-hint"
                className="mt-1 text-sm text-[var(--gray-600)]"
              >
                אם לא בוחרים שם, המסלול יקבל שם אוטומטי.
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                <Button
                  onClick={createList}
                  disabled={
                    picked.length === 0 ||
                    saveStatus === "saved" ||
                    saveStatus === "updated"
                  }
                  className="min-h-11"
                >
                  {editingId ? "שמירת המסלול" : "יצירת מסלול אישי"}
                </Button>
                {(saveStatus === "saved" || saveStatus === "updated") && (
                  <Button asChild variant="secondary" className="min-h-11">
                    <Link prefetch={false} href="/saved/">
                      לרשימות ששמרתי
                    </Link>
                  </Button>
                )}
              </div>
              {saveStatus === "updated" && (
                <p
                  role="status"
                  className="mt-2 text-sm font-semibold text-[var(--accent-700)]"
                >
                  המסלול עודכן.
                </p>
              )}
              {saveStatus === "error" && (
                <p
                  role="alert"
                  className="mt-2 text-sm text-[var(--danger-500)]"
                >
                  לא הצלחנו לשמור את המסלול. כדאי לבדוק שאחסון הדפדפן זמין
                  ולנסות שוב.
                </p>
              )}
            </div>
          </>
        )}
        <div className="mt-5 flex flex-wrap gap-2">
          {step === "events" && (
            <>
              <Button
                className="min-h-11"
                onClick={() =>
                  path.refinements.length ? move("refine") : showResults()
                }
              >
                {path.refinements.length ? "המשך" : "הצגת המסלול"}
              </Button>
              <Button
                className="min-h-11"
                variant="secondary"
                onClick={() => showResults("all")}
              >
                דילוג על השאלה
              </Button>
            </>
          )}
          {step === "refine" && (
            <>
              <Button className="min-h-11" onClick={() => showResults()}>
                הצגת המסלול
              </Button>
              <Button
                className="min-h-11"
                variant="secondary"
                onClick={() => showResults("exclusions")}
              >
                דילוג על השאלה
              </Button>
              <Button
                className="min-h-11"
                variant="ghost"
                onClick={() => move("events")}
              >
                חזרה
              </Button>
            </>
          )}
          {step === "results" && (
            <>
              {!editingId && (
                <Button
                  className="min-h-11"
                  variant="secondary"
                  onClick={() => move("events")}
                >
                  עריכת תשובות
                </Button>
              )}
              <Button className="min-h-11" variant="ghost" onClick={reset}>
                {editingId
                  ? saveStatus === "updated"
                    ? "סיום עריכה"
                    : "ביטול עריכה"
                  : "ניקוי תשובות והתחלה מחדש"}
              </Button>
            </>
          )}
        </div>
      </Card>
      <ConfirmDialog
        open={pendingDelete !== null}
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) deletePath(pendingDelete.id);
          setPendingDelete(null);
        }}
        title="למחוק את המסלול?"
        description="המסלול יוסר גם מהרשימות ששמרת בדפדפן הזה."
        confirmLabel="מחיקת מסלול"
        destructive
      />
      <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm">
        <Link prefetch={false} href="/search/" className="underline">
          חיפוש בכל המדריכים
        </Link>
        <Link prefetch={false} href="/#categories" className="underline">
          עיון בכל הקטגוריות
        </Link>
      </div>
    </>
  );
}
