"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import {
  buildPersonalPath,
  lifeStages,
  type PathGuide,
  type RefinementId,
} from "@/lib/personal-path";
import { saveList } from "@/lib/saved-lists";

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

export function PersonalPath({ guides }: { guides: readonly PathGuide[] }) {
  const [step, setStep] = useState<"events" | "refine" | "results">("events");
  const [stages, setStages] = useState<string[]>([]);
  const [excluded, setExcluded] = useState<RefinementId[]>([]);
  const [picked, setPicked] = useState<number[]>([]);
  const [query, setQuery] = useState("");
  const [saveStatus, setSaveStatus] = useState<"saved" | "error" | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const path = buildPersonalPath(guides, { stages, excluded });

  const suggested = new Set(path.items.map(({ guide }) => guide.nid));
  const words = query
    .trim()
    .toLocaleLowerCase("he")
    .split(/\s+/)
    .filter(Boolean);
  const found = words.length
    ? guides.filter(
        (guide) =>
          !suggested.has(guide.nid) &&
          words.every((word) =>
            guide.title.toLocaleLowerCase("he").includes(word),
          ),
      )
    : [];
  const manualPicks = picked.flatMap((nid) => {
    const guide = guides.find((item) => item.nid === nid);
    return guide && !suggested.has(nid) ? [guide] : [];
  });

  useEffect(() => {
    if (moved.current) heading.current?.focus();
  }, [step]);

  function move(next: typeof step) {
    moved.current = true;
    setStep(next);
  }

  function showResults(resetAnswers: "all" | "exclusions" | null = null) {
    const results =
      resetAnswers === "all"
        ? []
        : resetAnswers === "exclusions"
          ? buildPersonalPath(guides, { stages, excluded: [] }).items
          : path.items;
    if (resetAnswers === "all") setStages([]);
    if (resetAnswers) setExcluded([]);
    setPicked(
      results
        .filter(({ group }) => group === "direct")
        .map(({ guide }) => guide.nid),
    );
    setQuery("");
    setSaveStatus(null);
    move("results");
  }

  function pick(nid: number) {
    setPicked((previous) => toggle(previous, nid));
    setSaveStatus(null);
  }

  function createList() {
    if (!picked.length) return;
    const ordered = [
      ...path.items.map(({ guide }) => guide.nid),
      ...manualPicks.map(({ nid }) => nid),
    ];
    const saved = saveList({
      v: 1,
      t: "המסלול האישי שלי",
      s: ordered.filter((nid) => picked.includes(nid)).map((nid) => [nid, []]),
    });
    setSaveStatus(saved ? "saved" : "error");
  }

  function changeStage(id: string) {
    const next = toggle(stages, id);
    const relevant = new Set(
      buildPersonalPath(guides, { stages: next, excluded: [] }).refinements.map(
        (item) => item.id,
      ),
    );
    setStages(next);
    setExcluded((previous) => previous.filter((id) => relevant.has(id)));
  }

  function reset() {
    setStages([]);
    setExcluded([]);
    move("events");
  }

  function renderStages(sensitive: boolean) {
    return lifeStages
      .filter((event) => Boolean(event.sensitive) === sensitive)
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
        <h2
          className="scroll-mt-[calc(var(--hdr-h)+1rem)] text-xl font-bold text-[var(--gray-900)]"
          ref={heading}
          tabIndex={-1}
        >
          {
            {
              events: "מה קורה בחיים שלך עכשיו או בקרוב?",
              refine: "מה לא צריך להציע לך?",
              results: "המסלול שלך",
            }[step]
          }
        </h2>
        {step === "events" && (
          <>
            <fieldset className="mt-2">
              <legend className="mb-3 text-sm text-[var(--gray-700)]">
                אפשר לבחור כמה שלבים, או לדלג.
              </legend>
              <div className="grid gap-2 sm:grid-cols-2">
                {renderStages(false)}
              </div>
            </fieldset>
            <details
              className="mt-3"
              open={
                lifeStages.some(
                  ({ id, sensitive }) => sensitive && stages.includes(id),
                ) || undefined
              }
            >
              <summary className="w-fit cursor-pointer py-2 text-sm font-semibold text-[var(--gray-700)]">
                מצבי חיים אישיים נוספים (לא חובה)
              </summary>
              <div className="mt-1 grid gap-2 sm:grid-cols-2">
                {renderStages(true)}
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
                  onChange={() => setExcluded(toggle(excluded, id))}
                />
              ))}
            </div>
          </fieldset>
        )}
        {step === "results" && (
          <>
            {stages.length === 0 && (
              <p className="mt-2">
                לא נבחר שלב חיים. אפשר לחפש מדריכים ולהרכיב רשימה בעצמך.
              </p>
            )}
            {path.items.length > 0 && (
              <p className="mt-2 text-sm text-[var(--gray-700)]">
                אלה הצעות לקריאה לפי מה שבחרת. אין כאן דרישות, מועדים או קביעה
                של זכאות. אפשר לבחור מה ייכנס לרשימה שלך.
              </p>
            )}
            {path.unmatched.length > 0 && (
              <div className="mt-3 rounded-lg border border-[var(--gray-200)] bg-[var(--bg)] px-3 py-2 text-sm">
                אין כרגע מדריך ישיר למסלול עבור:{" "}
                {path.unmatched.map(({ label }) => label).join(", ")}. אפשר
                לבחור מדריכים בחיפוש למטה במקום לקבל הצעות לא קשורות.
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
                    {entries.map(({ guide, reason }) => (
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
                        <p className="mt-1 text-sm text-[var(--gray-700)]">
                          {reason}
                        </p>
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
                onChange={(event) => setQuery(event.currentTarget.value)}
                className="mt-1 min-h-11 w-full rounded-lg border border-[var(--gray-300)] bg-[var(--surface)] px-3"
              />
              {words.length > 0 &&
                (found.length ? (
                  <ul className="mt-2 grid gap-1">
                    {found.slice(0, 8).map((guide) => (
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
                  aria-label="מדריכים שבחרת בחיפוש"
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
              <div className="mt-2 flex flex-wrap gap-2">
                <Button
                  onClick={createList}
                  disabled={picked.length === 0 || saveStatus === "saved"}
                  className="min-h-11"
                >
                  יצירת מסלול אישי
                </Button>
                {saveStatus === "saved" && (
                  <Button asChild variant="secondary" className="min-h-11">
                    <Link prefetch={false} href="/saved/">
                      לרשימות ששמרתי
                    </Link>
                  </Button>
                )}
              </div>
              {saveStatus === "saved" && (
                <p
                  role="status"
                  className="mt-2 text-sm font-semibold text-[var(--accent-700)]"
                >
                  המסלול נשמר ברשימות שלך.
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
              <Button
                className="min-h-11"
                variant="secondary"
                onClick={() => move("events")}
              >
                עריכת תשובות
              </Button>
              <Button className="min-h-11" variant="ghost" onClick={reset}>
                ניקוי תשובות והתחלה מחדש
              </Button>
            </>
          )}
        </div>
      </Card>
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
