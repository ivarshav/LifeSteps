"use client";

import { Check, ChevronDown } from "lucide-react";
import { useState, type ReactNode } from "react";

import { TaskFeedbackControls } from "./FeedbackControls";
import { useStepProgress } from "./ProgressContext";

export function TaskInteraction({
  badges,
  children,
  domIdPrefix,
  hasDetails,
  number,
  taskId,
  title,
}: {
  badges: ReactNode;
  children: ReactNode;
  domIdPrefix?: string;
  hasDetails: boolean;
  number: number;
  taskId: string;
  title: string;
}) {
  const [detailsOpen, setDetailsOpen] = useState(false);
  const { completed, toggle } = useStepProgress();
  const isDone = completed.has(taskId);
  const titleId = domIdPrefix
    ? `${domIdPrefix}-task-${taskId}`
    : `task-${taskId}`;
  const detailsId = `${titleId}-details`;

  return (
    <article
      className="task-row border-block-start first:border-block-start-0 relative border-[var(--gray-100)] bg-[var(--surface)]"
      data-task-id={taskId}
    >
      <div className="grid min-h-16 grid-cols-[2rem_minmax(0,1fr)] items-start gap-x-3 p-3 pe-12 sm:p-4 sm:pe-14 xl:grid-cols-[2rem_minmax(0,1fr)_auto] xl:items-center">
        <span
          aria-hidden="true"
          className={`mt-0.5 grid size-8 place-items-center rounded-full text-sm font-semibold ${
            isDone
              ? "bg-[var(--accent-action)] text-[var(--accent-on-action)]"
              : "bg-[var(--gray-100)] text-[var(--gray-600)]"
          }`}
        >
          {isDone ? <Check className="animate-checkbox-in" size={16} /> : number.toLocaleString("he-IL")}
        </span>
        <div className="min-w-0 pt-1">
          <span
            className="task-title block scroll-mt-[calc(var(--hdr-h)+1rem)] font-semibold text-[var(--gray-800)] transition-colors"
            id={titleId}
          >
            {title}
          </span>
          {badges ? <div className="mt-0.5 empty:hidden">{badges}</div> : null}
        </div>
        <button
          aria-checked={isDone}
          aria-labelledby={titleId}
          className="col-start-2 flex min-h-11 w-fit items-center py-1.5 xl:col-start-3 xl:row-start-1"
          onClick={() => toggle(taskId)}
          role="checkbox"
          type="button"
        >
          <span aria-hidden="true" className={`rounded-full px-3 py-1 text-xs font-bold transition-colors ${isDone ? "text-[var(--gray-600)] hover:bg-[var(--gray-100)]" : "bg-[var(--brand-50)] text-[var(--brand-700)] hover:bg-[var(--brand-100)]"}`}>
            {isDone ? "בטל סימון" : "סמן כבוצע"}
          </span>
        </button>
      </div>
      {hasDetails ? (
        <details
          className="group"
          onToggle={(event) => setDetailsOpen(event.currentTarget.open)}
        >
          <summary
            aria-controls={detailsId}
            aria-expanded={detailsOpen}
            aria-label={`פרטים נוספים על ${title}`}
            className="absolute end-2 top-2 z-10 grid size-11 cursor-pointer list-none place-items-center rounded-lg text-[var(--gray-500)] hover:bg-[var(--gray-100)] [&::-webkit-details-marker]:hidden"
          >
            <ChevronDown
              aria-hidden
              className="transition-transform duration-200 group-open:rotate-180"
              size={18}
            />
          </summary>
          <div
            className="animate-fade-in space-y-4 px-4 ps-[3.5rem] pb-5 text-[.9375rem] text-[var(--gray-600)]"
            id={detailsId}
          >
            {children}
            <TaskFeedbackControls taskId={taskId} />
          </div>
        </details>
      ) : (
        <div className="px-4 ps-[3.5rem] pb-3">
          <TaskFeedbackControls taskId={taskId} />
        </div>
      )}
    </article>
  );
}
