import type { EstimatedCost, Money } from "./schema";

export function formatMoney(money: Money): string {
  const number = new Intl.NumberFormat("he-IL");
  const range =
    money.min === money.max
      ? number.format(money.min)
      : `${number.format(money.min)}–${number.format(money.max)}`;
  return `${range} ₪`;
}

export function formatEstimatedCost(cost: EstimatedCost): string {
  return typeof cost === "string" ? cost : formatMoney(cost);
}
