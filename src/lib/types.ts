export type CurrencyCode = "USD" | "GBP" | "EUR" | "NGN";

export type TransferRail = "ACH" | "Faster Payments" | "SEPA Instant" | "NIP";

export type TransactionCategory =
  | "Groceries"
  | "Housing"
  | "Dining"
  | "Transit"
  | "Salary"
  | "Travel"
  | "Utilities"
  | "Transfer"
  | "Pocket";

export type TransactionDirection = "credit" | "debit";

export type CardFinish = "pine-metal" | "mineral-silver" | "eucalyptus-stone";

export interface Pocket {
  id: string;
  name: string;
  currency: CurrencyCode;
  balanceMinor: number;
  targetMinor: number;
  autoRule: string;
  colorToken: "accent" | "secondary" | "positive" | "warning";
}

export interface AccountCard {
  id: string;
  label: string;
  kind: "physical" | "virtual";
  finish: CardFinish;
  lastFour: string;
  expiry: string;
  currency: CurrencyCode;
  frozen: boolean;
  onlinePayments: boolean;
  contactless: boolean;
  international: boolean;
  monthlyLimitMinor: number;
  spentThisMonthMinor: number;
}

export interface TransactionRecord {
  id: string;
  reference: string;
  merchant: string;
  category: TransactionCategory;
  direction: TransactionDirection;
  currency: CurrencyCode;
  amountMinor: number;
  dateIso: string;
  status: "Settled" | "Pending";
  rail: string;
  note: string;
  accountEnding: string;
}

export interface MonthlyCashflowPoint {
  month: string;
  incomeMinor: number;
  spendMinor: number;
}

export interface AccountApplication {
  id: string;
  reference: string;
  accountType: "personal" | "joint";
  fullName: string;
  email: string;
  country: string;
  primaryCurrency: CurrencyCode;
  cardFinish: CardFinish;
  createdAtIso: string;
}

export interface LedgerState {
  accountHolder: string;
  planName: "Standard" | "Plus" | "Metal";
  balancesMinor: Record<CurrencyCode, number>;
  accountDetails: Record<CurrencyCode, { label: string; routingOrSort: string; accountNumber: string }>;
  pockets: Pocket[];
  cards: AccountCard[];
  transactions: TransactionRecord[];
  cashflowByCurrency: Record<CurrencyCode, MonthlyCashflowPoint[]>;
  applications: AccountApplication[];
  nextSeq: number;
}

export interface FxQuoteResult {
  from: CurrencyCode;
  to: CurrencyCode;
  amountMinor: number;
  rateDisplay: string;
  rateScaled: number;
  feeMinor: number;
  feeRateBps: number;
  convertedNetMinor: number;
  recipientReceivesMinor: number;
  typicalBankMarkupMinor: number;
  estimatedSavingsMinor: number;
  settlementLabel: string;
}
