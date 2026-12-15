"use client";

import { RotateCcw } from "lucide-react";
import { useState } from "react";

import { ConfirmDialog, Pill, ProgressBar } from "@/components/ui";

import { useStepProgress } from "./ProgressContext";

type StepHeroProps = {
  categoryTitle: string;
  estimatedDuration?: string;
  reviewedLabel: string;
  summary: string;
  title: string;
};

/**
 * Checklist-first hero from the approved mockup: what the step is, how many
 * tasks it has and the visitor's live progress, in one gradient card.
 */
export function StepHero({
  categoryTitle,
  estimatedDuration,
  reviewedLabel,
  summary,
  title,
}: StepHeroProps) {
  const [confirming, setConfirming] = useState(false);
  const { done, reset, total } = useStepProgress();
  const pct = total === 0 ? 0 : Math.round((done / total) * 100);

  return (
    <header className="mb-4 rounded-[1.35rem] bg-[linear-gradient(110deg,#7043d8,#424ae1)] p-5 text-white shadow-[var(--shadow-sm)] sm:p-7">
      <p className="text-sm text-white">
        {categoryTitle} · {total.toLocaleString("he-IL")} משימות
        {estimatedDuration ? ` · ${estimatedDuration}` : ""}
      </p>
      <h1 className="mt-2 text-balance text-3xl leading-[1.25] font-bold sm:text-4xl">
        {title}
      </h1>
      <p className="mt-3 max-w-[72ch] text-[.95rem] leading-[1.6] text-white">
        {summary}
      </p>
      <div className="mt-6">
        <div className="[&_[role=progressbar]]:bg-white/25">
          <ProgressBar
            label={`הושלמו ${done} מתוך ${total} משימות`}
            value={pct}
          />
        </div>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-0">
          <strong aria-live="polite" className="text-sm font-semibold">
            השלמת {done.toLocaleString("he-IL")} מתוך{" "}
            {total.toLocaleString("he-IL")} משימות · ההתקדמות נשמרת אצלך
            בדפדפן
          </strong>
          <div className="flex flex-wrap items-center gap-2">
            <Pill className="bg-white/15 text-white">{pct}%</Pill>
            <button
              className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-sm)] border border-transparent bg-transparent px-3 py-1.5 text-[.8125rem] font-semibold text-white transition-colors hover:bg-white/10 hover:text-white"
              onClick={() => setConfirming(true)}
              type="button"
            >
              <RotateCcw aria-hidden size={16} />
              אפס התקדמות
            </button>
          </div>
        </div>
      </div>
      <p className="mt-5 text-xs text-white">
        עודכן לאחרונה: {reviewedLabel} ·{" "}
        <a className="text-white underline underline-offset-2" href="#sources">
          מקורות ואסמכתאות
        </a>
      </p>
      <ConfirmDialog
        confirmLabel="כן, אפס הכל"
        description="כל הסימונים בצעד הזה יימחקו. לא ניתן לשחזר אותם."
        destructive
        onCancel={() => setConfirming(false)}
        onConfirm={() => {
          reset();
          setConfirming(false);
        }}
        open={confirming}
        title="לאפס את ההתקדמות בצעד הזה?"
      />
    </header>
  );
}
