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
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const path = buildPersonalPath(guides, { stages, excluded });

  useEffect(() => {
    if (moved.current) heading.current?.focus();
  }, [step]);

  function move(next: typeof step) {
    moved.current = true;
    setStep(next);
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
                לא נבחר שלב חיים. אפשר לערוך את הבחירה או לחפש בכל המדריכים.
              </p>
            )}
            {path.items.length > 0 && (
              <p className="mt-2 text-sm text-[var(--gray-700)]">
                אלה הצעות לקריאה לפי מה שבחרת. אין כאן דרישות, מועדים או קביעה
                של זכאות.
              </p>
            )}
            {path.unmatched.length > 0 && (
              <div className="mt-3 rounded-lg border border-[var(--gray-200)] bg-[var(--bg)] px-3 py-2 text-sm">
                אין כרגע מדריך ישיר למסלול עבור:{" "}
                {path.unmatched.map(({ label }) => label).join(", ")}. אפשר לחפש
                בכל המדריכים.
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
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })}
          </>
        )}
        <div className="mt-5 flex flex-wrap gap-2">
          {step === "events" && (
            <>
              <Button
                className="min-h-11"
                onClick={() =>
                  move(path.refinements.length ? "refine" : "results")
                }
              >
                {path.refinements.length ? "המשך" : "הצגת המסלול"}
              </Button>
              <Button
                className="min-h-11"
                variant="secondary"
                onClick={() => {
                  setStages([]);
                  setExcluded([]);
                  move("results");
                }}
              >
                דילוג על השאלה
              </Button>
            </>
          )}
          {step === "refine" && (
            <>
              <Button className="min-h-11" onClick={() => move("results")}>
                הצגת המסלול
              </Button>
              <Button
                className="min-h-11"
                variant="secondary"
                onClick={() => {
                  setExcluded([]);
                  move("results");
                }}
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
