import {
  Baby,
  Briefcase,
  Car,
  GraduationCap,
  Heart,
  Landmark,
  ListChecks,
  Package,
  Send,
  type LucideIcon,
} from "lucide-react";

import type { Step } from "@/lib/schema";

/** Icons for the popular action cards, keyed by step id. */
export const POPULAR_ACTION_ICONS: Record<string, LucideIcon> = {
  "get-drivers-license": Car,
  "moving-home": Package,
  "getting-married": Heart,
  "travel-abroad": Send,
  "start-new-job": Briefcase,
  pregnancy: Baby,
  "idf-discharge": GraduationCap,
  "child-savings-benefits": Landmark,
};

export function popularActionIcon(stepId: string): LucideIcon {
  return POPULAR_ACTION_ICONS[stepId] ?? ListChecks;
}

/** Short scope hint for a card: the summary's first clause. */
export function actionTagline(step: Step): string {
  const firstClause = step.summary.split(/[:—]/)[0]?.trim() ?? "";
  return firstClause || step.summary;
}
