import { countTasks, getFeaturedSteps } from "@/lib/content";

import { actionTagline, popularActionIcon } from "./popular-actions-data";

/**
 * Task-first picker: the eight featured actions from the approved mockup,
 * with real task counts and summaries from the content catalog.
 */
export function PopularActions() {
  const steps = getFeaturedSteps();

  return (
    <div
      className="grid w-full scroll-mt-[calc(var(--hdr-h)+16px)] grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4"
      id="popular"
    >
      {steps.map((step, index) => {
        const Icon = popularActionIcon(step.id);
        const featured = index === 0;
        return (
          <a
            className={`relative flex flex-col items-center gap-2 rounded-[var(--radius-lg)] border bg-[var(--surface)] px-2 pt-5 pb-4 sm:px-4 text-center no-underline shadow-[var(--shadow-sm)] transition-[box-shadow,transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-[var(--brand-200)] hover:no-underline hover:shadow-[var(--shadow-md)] ${
              featured ? "border-[var(--brand-500)]" : "border-[var(--gray-200)]"
            }`}
            href={`/steps/${step.id}`}
            key={step.id}
          >
            {featured ? (
              <span className="absolute -top-3 end-4 rounded-[var(--radius-pill)] ui-button-primary bg-[var(--brand-500)] px-2.5 py-0.5 text-xs font-bold shadow-[var(--shadow-sm)]">
                מדריך נבחר
              </span>
            ) : null}
            <span
              aria-hidden="true"
              className="grid size-11 place-items-center rounded-[var(--radius-md)] bg-[var(--brand-50)] text-[var(--brand-500)]"
            >
              <Icon size={22} />
            </span>
            <span className="text-base font-bold text-[var(--gray-900)]">
              {step.shortTitle ?? step.title}
            </span>
            <span className="line-clamp-2 text-xs leading-[1.55] text-[var(--gray-500)]">
              {countTasks(step).toLocaleString("he-IL")} משימות ·{" "}
              {actionTagline(step)}
            </span>
          </a>
        );
      })}
    </div>
  );
}
