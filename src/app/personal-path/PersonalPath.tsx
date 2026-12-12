"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import {
  buildPersonalPath,
  type PathAnswers,
  type PathGuide,
} from "@/lib/personal-path";

const emptyAnswers: PathAnswers = {
  goal: "",
  interest: "",
  married: false,
  completed: [],
};
const selectClasses =
  "mt-2 min-h-11 w-full rounded-lg border border-[var(--gray-300)] bg-[var(--surface)] px-3 py-2 text-[var(--gray-900)]";
const groups = [
  ["now", "עכשיו"],
  ["later", "לעיון בהמשך"],
  ["completed", "כבר טופל"],
] as const;

export function PersonalPath({
  categories,
  guides,
}: {
  categories: readonly { id: string; title: string }[];
  guides: readonly PathGuide[];
}) {
  const [stage, setStage] = useState(0);
  const [answers, setAnswers] = useState(emptyAnswers);
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const items = buildPersonalPath(guides, categories, answers);

  useEffect(() => {
    if (moved.current) heading.current?.focus();
  }, [stage]);

  function move(next: number) {
    moved.current = true;
    setStage(next);
  }

  function reset() {
    setAnswers(emptyAnswers);
    move(0);
  }

  function skip() {
    setAnswers((previous) => ({
      ...previous,
      ...(stage === 0
        ? { goal: "" }
        : stage === 1
          ? { interest: "", married: false }
          : { completed: [] }),
    }));
    move(stage + 1);
  }

  return (
    <>
      <noscript>
        כדי לבנות מסלול אישי צריך להפעיל JavaScript. החיפוש והקטגוריות זמינים גם
        בלי למלא את השאלון.
      </noscript>
      <Card className="p-4 sm:p-7">
        <div className="mb-4">
          {stage < 3 && (
            <p className="mb-1 text-sm font-semibold text-[var(--brand-700)]">
              שאלה {stage + 1} מתוך 3
            </p>
          )}
          <h2
            className="scroll-mt-[calc(var(--hdr-h)+1rem)] text-xl font-bold text-[var(--gray-900)]"
            ref={heading}
            tabIndex={-1}
          >
            {
              [
                "מה הביא אותך לכאן?",
                "מה עוד רלוונטי כרגע?",
                "במה כבר טיפלת?",
                "המסלול שלך",
              ][stage]
            }
          </h2>
        </div>
        {stage === 0 && (
          <div>
            <label className="font-semibold" htmlFor="path-goal">
              נושא לטיפול עכשיו
            </label>
            <select
              className={selectClasses}
              id="path-goal"
              value={answers.goal}
              onChange={(event) =>
                setAnswers({ ...answers, goal: event.target.value })
              }
            >
              <option value="">בחירת מדריך לפי נושא (לא חובה)</option>
              {categories.map((category) => (
                <optgroup key={category.id} label={category.title}>
                  {guides
                    .filter((guide) => guide.categoryId === category.id)
                    .map((guide) => (
                      <option key={guide.id} value={guide.id}>
                        {guide.title}
                      </option>
                    ))}
                </optgroup>
              ))}
            </select>
            <p className="mt-2 text-sm text-[var(--gray-600)]">
              המדריך שייבחר יופיע בראש המסלול.
            </p>
          </div>
        )}
        {stage === 1 && (
          <div>
            <label className="font-semibold" htmlFor="path-interest">
              תחום נוסף לעיון
            </label>
            <select
              className={selectClasses}
              id="path-interest"
              value={answers.interest}
              onChange={(event) =>
                setAnswers({ ...answers, interest: event.target.value })
              }
            >
              <option value="">בלי תחום נוסף</option>
              {categories.map(({ id, title }) => (
                <option key={id} value={id}>
                  {title}
                </option>
              ))}
            </select>
            {answers.interest === "family" && (
              <label className="mt-3 flex min-h-11 items-center gap-2">
                <input
                  type="checkbox"
                  className="size-5 shrink-0 accent-[var(--brand-600)]"
                  checked={answers.married}
                  onChange={(event) =>
                    setAnswers({ ...answers, married: event.target.checked })
                  }
                />
                כבר התחתנתי, אין צורך להציע מדריך לנישואין
              </label>
            )}
          </div>
        )}
        {stage === 2 &&
          (items.length ? (
            <fieldset>
              <legend className="mb-2 text-sm text-[var(--gray-700)]">
                אפשר לסמן מדריכים שלא צריך להציע שוב.
              </legend>
              {items.map(({ guide }) => (
                <label
                  className="flex min-h-11 items-center gap-2 border-b border-[var(--gray-200)] py-2"
                  key={guide.id}
                >
                  <input
                    type="checkbox"
                    className="size-5 shrink-0 accent-[var(--brand-600)]"
                    checked={answers.completed.includes(guide.id)}
                    onChange={(event) =>
                      setAnswers({
                        ...answers,
                        completed: event.target.checked
                          ? [...answers.completed, guide.id]
                          : answers.completed.filter((id) => id !== guide.id),
                      })
                    }
                  />
                  {guide.title}
                </label>
              ))}
            </fieldset>
          ) : (
            <p>עדיין לא נבחר נושא או תחום שאפשר להציע עבורו מדריכים.</p>
          ))}
        {stage === 3 &&
          (items.length ? (
            <>
              <p className="text-sm text-[var(--gray-600)]">
                זה סדר לעיון לפי הבחירות שלך, לא קביעה של מה דחוף. מועדים ותנאים
                מופיעים במדריכים.
              </p>
              {groups.map(([group, label]) => {
                const entries = items.filter((item) => item.group === group);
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
          ) : (
            <p>לא נבחרו נושאים למסלול. אפשר להתחיל שוב או לחפש בכל המדריכים.</p>
          ))}
        <div className="mt-5 flex flex-wrap gap-2">
          {stage < 3 ? (
            <>
              <Button className="min-h-11" onClick={() => move(stage + 1)}>
                {stage === 2 ? "הצגת המסלול" : "המשך"}
              </Button>
              <Button className="min-h-11" variant="secondary" onClick={skip}>
                דילוג על השאלה
              </Button>
            </>
          ) : (
            <Button className="min-h-11" variant="secondary" onClick={reset}>
              ניקוי תשובות והתחלה מחדש
            </Button>
          )}
          {stage > 0 && (
            <Button
              className="min-h-11"
              variant="ghost"
              onClick={() => move(stage - 1)}
            >
              {stage === 3 ? "עריכת תשובות" : "חזרה"}
            </Button>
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
