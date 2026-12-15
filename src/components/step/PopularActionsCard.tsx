import {
  actionTagline,
  popularActionIcon,
} from "@/components/home/popular-actions-data";
import { Card } from "@/components/ui/Card";
import { getFeaturedSteps } from "@/lib/content";

/**
 * Sidebar list of the popular actions, highlighting the step being viewed.
 */
export function PopularActionsCard({ currentStepId }: { currentStepId: string }) {
  const steps = getFeaturedSteps();

  return (
    <Card className="p-5">
      <h2 className="mb-2 text-base font-semibold text-[var(--gray-900)]">
        פעולות לבחירה
      </h2>
      <ul className="m-0 list-none space-y-0.5 p-0">
        {steps.map((step) => {
          const Icon = popularActionIcon(step.id);
          const current = step.id === currentStepId;
          return (
            <li key={step.id}>
              <a
                aria-current={current ? "page" : undefined}
                className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm no-underline hover:no-underline ${
                  current
                    ? "bg-[var(--brand-50)] font-semibold text-[var(--brand-700)] ring-1 ring-inset ring-[var(--brand-200)]"
                    : "text-[var(--gray-600)] hover:bg-[var(--gray-100)]"
                }`}
                href={`/steps/${step.id}`}
                title={actionTagline(step)}
              >
                <Icon aria-hidden className="shrink-0" size={16} />
                <span>{step.shortTitle ?? step.title}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
