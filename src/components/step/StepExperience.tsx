import { ArrowLeft, Lightbulb } from "lucide-react";

import { Accordion } from "@/components/ui/Accordion";
import { Card } from "@/components/ui/Card";
import { formatEstimatedCost } from "@/lib/money";
import type { Step } from "@/lib/schema";

import { Disclaimer } from "./Disclaimer";
import { DocumentsCard } from "./DocumentsCard";
import { StepFeedback } from "./FeedbackControls";
import { Faq } from "./Faq";
import { PopularActionsCard } from "./PopularActionsCard";
import { ProgressProvider } from "./ProgressContext";
import { RelatedSteps } from "./RelatedSteps";
import { SectionBlock } from "./SectionBlock";
import { Sources } from "./Sources";
import { StepHero } from "./StepHero";
import { Toc } from "./Toc";

export function StepExperience({
  categoryTitle,
  relatedSteps,
  reviewedLabel,
  step,
}: {
  categoryTitle: string;
  relatedSteps: Step[];
  reviewedLabel: string;
  step: Step;
}) {
  const taskIds = step.sections.flatMap((section) =>
    section.tasks.map((task) => task.id),
  );
  const taskOffsets: number[] = [];
  {
    let running = 0;
    for (const section of step.sections) {
      taskOffsets.push(running);
      running += section.tasks.length;
    }
  }
  const sidebar = (
    <div className="space-y-4">
      <PopularActionsCard currentStepId={step.id} />
      <div className="flex items-start gap-2 rounded-[var(--radius-md)] border border-[color-mix(in_srgb,var(--accent-500)_30%,transparent)] bg-[var(--accent-50)] px-4 py-3 text-sm leading-[1.55] text-[var(--accent-action)]">
        <Lightbulb aria-hidden className="mt-0.5 shrink-0" size={16} />
        <div>
          <strong>ההתקדמות נשמרת אצלך בדפדפן בלבד</strong>, בלי הרשמה ובלי מסד נתונים.
        </div>
      </div>
      <Card className="p-5">
        <Toc sections={step.sections} />
      </Card>
      <DocumentsCard documents={step.requiredDocuments ?? []} />
      <RelatedSteps steps={relatedSteps} />
    </div>
  );

  return (
    <ProgressProvider stepId={step.id} taskIds={taskIds}>
      <div className="grid items-start gap-5 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-7 xl:grid-cols-[276px_minmax(0,1fr)]">
        <div className="min-w-0 lg:col-start-2 lg:row-start-1">
          <StepHero
            categoryTitle={categoryTitle}
            estimatedDuration={step.estimatedDuration}
            reviewedLabel={reviewedLabel}
            summary={step.summary}
            title={step.title}
          />
          <div className="mb-3 lg:hidden">
            <Accordion title="תוכן עניינים, מסמכים ומדריכים נוספים">
              {sidebar}
            </Accordion>
          </div>
          {step.sections.map((section, index) => (
            <SectionBlock
              index={index}
              key={section.id}
              section={section}
              taskOffset={taskOffsets[index]}
            />
          ))}
          <section className="my-8 flex flex-col items-start justify-between gap-4 rounded-[var(--radius-lg)] bg-[#111a2e] p-6 sm:flex-row sm:items-center sm:p-7">
            <div>
              <h2 className="text-lg font-bold text-white">
                רוצה לשתף את הרשימה?
              </h2>
              <p className="mt-1 text-sm text-white/70">
                שתפו קישור למדריך. הסימונים שלכם לא ייכללו בקישור.
              </p>
            </div>
            <a
              className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-[var(--radius-md)] bg-[#37ca8b] px-5 py-3 text-sm font-bold whitespace-nowrap text-[#111a2e] no-underline transition-[filter] hover:brightness-110 hover:no-underline"
              href={`/share/?step=${step.id}`}
            >
              שיתוף הרשימה <ArrowLeft aria-hidden size={15} />
            </a>
          </section>
          {step.estimatedCost || step.difficulty ? (
            <dl className="mb-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-[var(--gray-600)]">
              {step.estimatedCost ? <div><dt className="font-bold">עלות משוערת</dt><dd>{formatEstimatedCost(step.estimatedCost)}</dd></div> : null}
              {step.difficulty ? <div><dt className="font-bold">רמת מורכבות</dt><dd>{step.difficulty} מתוך 3</dd></div> : null}
            </dl>
          ) : null}
          <Faq items={step.faq ?? []} />
          <Disclaimer>{step.disclaimer}</Disclaimer>
          <Sources sources={step.sources} />
          <StepFeedback stepId={step.id} stepTitle={step.title} />
        </div>
        <aside aria-label="מדריכים ותוכן עניינים" className="hidden lg:col-start-1 lg:row-start-1 lg:block">
          {sidebar}
        </aside>
      </div>
    </ProgressProvider>
  );
}
