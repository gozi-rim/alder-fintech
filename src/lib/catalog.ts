import type { CardFinish } from "./types";

export interface CardFinishSpec {
  id: CardFinish;
  name: string;
  ctaLabel: string;
  tier: string;
  material: string;
  weight: string;
  fee: string;
  summary: string;
  delivery: string;
  imageAccent: string;
}

export const CARD_FINISHES: CardFinishSpec[] = [
  {
    id: "pine-metal",
    name: "Anodized Pine Metal",
    ctaLabel: "Order Pine Metal",
    tier: "Metal plan",
    material: "Brushed aluminum-steel core",
    weight: "17 g",
    fee: "$16 / month",
    summary:
      "Machined with a subtle horizontal grain and laser-etched double chevron. Ships blank on the front so card numbers stay inside the app.",
    delivery: "Express courier in 2 to 4 business days",
    imageAccent: "oklch(0.315 0.068 178)",
  },
  {
    id: "mineral-silver",
    name: "Mineral Mist Silver",
    ctaLabel: "Order Mineral Silver",
    tier: "Plus plan",
    material: "Bead-blasted stainless alloy",
    weight: "15 g",
    fee: "$8 / month",
    summary:
      "Satin silver finish matched to everyday stainless hardware. Includes a dedicated virtual card for online subscriptions and one-time checkouts.",
    delivery: "Standard tracked mail in 4 to 6 business days",
    imageAccent: "oklch(0.76 0.01 215)",
  },
  {
    id: "eucalyptus-stone",
    name: "Eucalyptus Stone Standard",
    ctaLabel: "Order Eucalyptus card",
    tier: "Standard plan",
    material: "85% recycled speckled polymer",
    weight: "5 g",
    fee: "$0 / month",
    summary:
      "Lightweight matte card with natural mineral fleck and full contactless support. Virtual card activates inside your workspace in under 10 seconds.",
    delivery: "Standard mail in 5 to 8 business days",
    imageAccent: "oklch(0.62 0.04 162)",
  },
];

export interface AccountPlanRow {
  label: string;
  standard: string;
  plus: string;
  metal: string;
}

export const PLAN_HEADERS = [
  { id: "standard", name: "Standard", price: "$0 / mo", note: "Everyday multi-currency account" },
  { id: "plus", name: "Plus", price: "$8 / mo", note: "Higher limits and extra Pockets" },
  { id: "metal", name: "Metal", price: "$16 / mo", note: "Anodized card and travel allowance" },
] as const;

export const PLAN_ROWS: AccountPlanRow[] = [
  {
    label: "USD, GBP, EUR, NGN accounts",
    standard: "Included",
    plus: "Included",
    metal: "Included",
  },
  {
    label: "Mid-market FX conversion fee",
    standard: "0.35%",
    plus: "0.20%",
    metal: "0.00% weekdays",
  },
  {
    label: "Local rails (ACH, FPS, SEPA, NIP)",
    standard: "Free",
    plus: "Free",
    metal: "Free",
  },
  {
    label: "Active Savings Pockets",
    standard: "Up to 5",
    plus: "Up to 15",
    metal: "Unlimited",
  },
  {
    label: "Fee-free ATM withdrawals",
    standard: "$250 / mo",
    plus: "$600 / mo",
    metal: "$1,200 / mo",
  },
  {
    label: "Reserve Pocket annual yield",
    standard: "2.40% APY",
    plus: "3.60% APY",
    metal: "4.10% APY",
  },
  {
    label: "Physical card included",
    standard: "Eucalyptus Stone",
    plus: "Mineral Mist Silver",
    metal: "Anodized Pine Metal",
  },
];

export const SAFEGUARDING_ITEMS = [
  {
    title: "Segregated client balances",
    detail: "Customer funds sit in ring-fenced safeguarding accounts separate from operating capital.",
  },
  {
    title: "Passkeys and TLS encryption",
    detail: "Sign in with device passkeys and review every outbound payment with step-up confirmation.",
  },
  {
    title: "Instant card controls",
    detail: "Freeze a misplaced card, block online checkouts, or lower monthly limits in one tap.",
  },
  {
    title: "Zero unarranged overdrafts",
    detail: "Transactions decline politely before taking an account below zero, with no surprise penalty fees.",
  },
] as const;
