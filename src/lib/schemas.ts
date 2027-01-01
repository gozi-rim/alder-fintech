import { z } from "zod";

export const currencySchema = z.enum(["USD", "GBP", "EUR", "NGN"]);
export const railSchema = z.enum(["ACH", "Faster Payments", "SEPA Instant", "NIP"]);
export const cardFinishSchema = z.enum(["pine-metal", "mineral-silver", "eucalyptus-stone"]);

export const createTransferSchema = z.strictObject({
  fromCurrency: currencySchema,
  recipientName: z
    .string()
    .trim()
    .min(2, "Enter the recipient's full name.")
    .max(80, "Recipient name is too long."),
  recipientAccount: z
    .string()
    .trim()
    .min(4, "Enter a valid account, IBAN, or routing number.")
    .max(42, "Account identifier is too long."),
  rail: railSchema,
  amountMinor: z
    .number()
    .int("Amount must be in whole minor units.")
    .positive("Enter an amount greater than zero.")
    .max(500_000_000_00, "Amount exceeds the demo single-transfer ceiling."),
  note: z.string().trim().max(120, "Keep the reference note under 120 characters.").default(""),
});

export const createPocketSchema = z.strictObject({
  name: z
    .string()
    .trim()
    .min(2, "Give this Pocket a short name.")
    .max(40, "Pocket name should stay under 40 characters."),
  currency: currencySchema,
  targetMinor: z
    .number()
    .int()
    .positive("Target must be greater than zero.")
    .max(500_000_000_00, "Target exceeds the supported limit."),
  initialDepositMinor: z
    .number()
    .int()
    .min(0, "Opening deposit cannot be negative.")
    .max(500_000_000_00, "Deposit exceeds the supported limit."),
  autoRule: z.string().trim().max(60).default("Manual deposits"),
});

export const movePocketFundsSchema = z.strictObject({
  direction: z.enum(["deposit", "withdraw"]),
  amountMinor: z
    .number()
    .int()
    .positive("Enter an amount greater than zero.")
    .max(500_000_000_00, "Amount exceeds the supported limit."),
});

export const updateCardSchema = z.strictObject({
  frozen: z.boolean().optional(),
  onlinePayments: z.boolean().optional(),
  contactless: z.boolean().optional(),
  international: z.boolean().optional(),
  monthlyLimitMinor: z
    .number()
    .int()
    .min(10000, "Monthly limit cannot fall below 100.00.")
    .max(500_000_000_00, "Monthly limit exceeds the supported ceiling.")
    .optional(),
});

export const fxQuoteQuerySchema = z.strictObject({
  from: currencySchema,
  to: currencySchema,
  amountMinor: z
    .number()
    .int()
    .positive("Enter an amount greater than zero.")
    .max(500_000_000_00, "Quote amount is outside supported demo limits."),
});

export const accountApplicationSchema = z.strictObject({
  accountType: z.enum(["personal", "joint"]),
  fullName: z
    .string()
    .trim()
    .min(2, "Enter your full legal name.")
    .max(80, "Name is too long."),
  email: z.email("Enter a valid email address."),
  country: z
    .string()
    .trim()
    .min(2, "Select your country of residence.")
    .max(60),
  primaryCurrency: currencySchema,
  cardFinish: cardFinishSchema,
});
