import { promises as fs } from "node:fs";
import path from "node:path";
import type { CurrencyCode, LedgerState } from "./types";

const LEDGER_FILE = process.env.VERCEL
  ? path.join("/tmp", "alder-ledger.json")
  : path.join(process.cwd(), "data", "ledger.json");

export function getSeedLedger(): LedgerState {
  return {
    accountHolder: "Tunde Adeyemi",
    planName: "Plus",
    balancesMinor: {
      USD: 482050,
      GBP: 124000,
      EUR: 91540,
      NGN: 145000000,
    },
    accountDetails: {
      USD: {
        label: "US checking account",
        routingOrSort: "0260-7315-0",
        accountNumber: "8310 4429 1902",
      },
      GBP: {
        label: "UK sort code account",
        routingOrSort: "04-14-50",
        accountNumber: "2841 9036",
      },
      EUR: {
        label: "Eurozone IBAN",
        routingOrSort: "ALDRDE2B",
        accountNumber: "DE89 5001 0517 4829 1034",
      },
      NGN: {
        label: "Nigeria NUBAN account",
        routingOrSort: "NIP · 090512",
        accountNumber: "7042 1185 90",
      },
    },
    pockets: [
      {
        id: "pkt-housing",
        name: "Housing Reserve",
        currency: "USD",
        balanceMinor: 245000,
        targetMinor: 320000,
        autoRule: "Auto-move $450 every Friday",
        colorToken: "accent",
      },
      {
        id: "pkt-lisbon",
        name: "Lisbon Autumn Trip",
        currency: "EUR",
        balanceMinor: 64000,
        targetMinor: 120000,
        autoRule: "Card round-ups enabled",
        colorToken: "secondary",
      },
      {
        id: "pkt-emergency",
        name: "Emergency Buffer",
        currency: "GBP",
        balanceMinor: 82000,
        targetMinor: 150000,
        autoRule: "10% of inbound GBP deposits",
        colorToken: "positive",
      },
      {
        id: "pkt-tax",
        name: "Quarterly Tax",
        currency: "NGN",
        balanceMinor: 52000000,
        targetMinor: 80000000,
        autoRule: "Set aside on invoice receipt",
        colorToken: "warning",
      },
    ],
    cards: [
      {
        id: "card-pine-4821",
        label: "Anodized Pine Metal",
        kind: "physical",
        finish: "pine-metal",
        lastFour: "4821",
        expiry: "09/30",
        currency: "USD",
        frozen: false,
        onlinePayments: true,
        contactless: true,
        international: true,
        monthlyLimitMinor: 500000,
        spentThisMonthMinor: 184260,
      },
      {
        id: "card-virtual-9044",
        label: "Virtual Everyday",
        kind: "virtual",
        finish: "mineral-silver",
        lastFour: "9044",
        expiry: "04/29",
        currency: "GBP",
        frozen: false,
        onlinePayments: true,
        contactless: false,
        international: true,
        monthlyLimitMinor: 200000,
        spentThisMonthMinor: 61840,
      },
    ],
    transactions: [
      {
        id: "tx-1018",
        reference: "ALD-2026-4819",
        merchant: "Soraia Bakery & Coffee",
        category: "Dining",
        direction: "debit",
        currency: "USD",
        amountMinor: 1480,
        dateIso: "2026-12-29T08:42:00Z",
        status: "Settled",
        rail: "Contactless · 4821",
        note: "Morning espresso and sourdough loaf",
        accountEnding: "4821",
      },
      {
        id: "tx-1017",
        reference: "ALD-2026-4814",
        merchant: "Northbridge Design Payroll",
        category: "Salary",
        direction: "credit",
        currency: "USD",
        amountMinor: 385000,
        dateIso: "2026-12-28T13:05:00Z",
        status: "Settled",
        rail: "ACH Direct Deposit",
        note: "December retainer settlement",
        accountEnding: "1902",
      },
      {
        id: "tx-1016",
        reference: "ALD-2026-4808",
        merchant: "Marlow Wholefoods",
        category: "Groceries",
        direction: "debit",
        currency: "USD",
        amountMinor: 8640,
        dateIso: "2026-12-27T17:20:00Z",
        status: "Settled",
        rail: "Contactless · 4821",
        note: "Weekly pantry shop",
        accountEnding: "4821",
      },
      {
        id: "tx-1015",
        reference: "ALD-2026-4801",
        merchant: "City Metro Pass",
        category: "Transit",
        direction: "debit",
        currency: "USD",
        amountMinor: 4200,
        dateIso: "2026-12-26T07:55:00Z",
        status: "Settled",
        rail: "Apple Pay · 4821",
        note: "Monthly commuter reload",
        accountEnding: "4821",
      },
      {
        id: "tx-1014",
        reference: "ALD-2026-4795",
        merchant: "Greenfield Residences",
        category: "Housing",
        direction: "debit",
        currency: "USD",
        amountMinor: 165000,
        dateIso: "2026-12-24T09:00:00Z",
        status: "Settled",
        rail: "ACH Recurring",
        note: "January apartment lease",
        accountEnding: "1902",
      },
      {
        id: "tx-1013",
        reference: "ALD-2026-4788",
        merchant: "Thames Valley Rail",
        category: "Transit",
        direction: "debit",
        currency: "GBP",
        amountMinor: 3850,
        dateIso: "2026-12-28T11:10:00Z",
        status: "Settled",
        rail: "Virtual · 9044",
        note: "Paddington to Oxford return ticket",
        accountEnding: "9044",
      },
      {
        id: "tx-1012",
        reference: "ALD-2026-4781",
        merchant: "Camden Roasters",
        category: "Dining",
        direction: "debit",
        currency: "GBP",
        amountMinor: 2490,
        dateIso: "2026-12-26T10:25:00Z",
        status: "Settled",
        rail: "Contactless · 4821",
        note: "Two bags of filter beans",
        accountEnding: "4821",
      },
      {
        id: "tx-1011",
        reference: "ALD-2026-4774",
        merchant: "Kestrel Publishing Ltd",
        category: "Salary",
        direction: "credit",
        currency: "GBP",
        amountMinor: 112000,
        dateIso: "2026-12-22T14:30:00Z",
        status: "Settled",
        rail: "Faster Payments",
        note: "Editorial consulting milestone",
        accountEnding: "9036",
      },
      {
        id: "tx-1010",
        reference: "ALD-2026-4769",
        merchant: "Waitrose Marylebone",
        category: "Groceries",
        direction: "debit",
        currency: "GBP",
        amountMinor: 6180,
        dateIso: "2026-12-21T18:14:00Z",
        status: "Settled",
        rail: "Virtual · 9044",
        note: "Household groceries",
        accountEnding: "9044",
      },
      {
        id: "tx-1009",
        reference: "ALD-2026-4762",
        merchant: "TAP Air Portugal",
        category: "Travel",
        direction: "debit",
        currency: "EUR",
        amountMinor: 28400,
        dateIso: "2026-12-27T15:40:00Z",
        status: "Settled",
        rail: "SEPA Instant",
        note: "Return flight booking LIS",
        accountEnding: "1034",
      },
      {
        id: "tx-1008",
        reference: "ALD-2026-4755",
        merchant: "Mercato Centrale",
        category: "Groceries",
        direction: "debit",
        currency: "EUR",
        amountMinor: 5340,
        dateIso: "2026-12-23T12:18:00Z",
        status: "Settled",
        rail: "Contactless · 4821",
        note: "Olive oil and produce",
        accountEnding: "4821",
      },
      {
        id: "tx-1007",
        reference: "ALD-2026-4749",
        merchant: "Brera Studio Advisory",
        category: "Salary",
        direction: "credit",
        currency: "EUR",
        amountMinor: 95000,
        dateIso: "2026-12-20T09:12:00Z",
        status: "Settled",
        rail: "SEPA Instant",
        note: "Product workshop invoice #14",
        accountEnding: "1034",
      },
      {
        id: "tx-1006",
        reference: "ALD-2026-4741",
        merchant: "Ikeja Electric Prepaid",
        category: "Utilities",
        direction: "debit",
        currency: "NGN",
        amountMinor: 4500000,
        dateIso: "2026-12-29T07:20:00Z",
        status: "Settled",
        rail: "NIP",
        note: "Home meter top-up",
        accountEnding: "8590",
      },
      {
        id: "tx-1005",
        reference: "ALD-2026-4736",
        merchant: "Adaeze Okafor",
        category: "Transfer",
        direction: "debit",
        currency: "NGN",
        amountMinor: 12000000,
        dateIso: "2026-12-27T16:48:00Z",
        status: "Settled",
        rail: "NIP",
        note: "Family household contribution",
        accountEnding: "8590",
      },
      {
        id: "tx-1004",
        reference: "ALD-2026-4729",
        merchant: "Eko Market Fresh",
        category: "Groceries",
        direction: "debit",
        currency: "NGN",
        amountMinor: 6850000,
        dateIso: "2026-12-25T13:22:00Z",
        status: "Settled",
        rail: "Contactless · 4821",
        note: "Weekend market provisions",
        accountEnding: "4821",
      },
      {
        id: "tx-1003",
        reference: "ALD-2026-4721",
        merchant: "Lekki Fiber Broadband",
        category: "Utilities",
        direction: "debit",
        currency: "NGN",
        amountMinor: 3200000,
        dateIso: "2026-12-22T08:05:00Z",
        status: "Settled",
        rail: "NIP",
        note: "Monthly fiber plan renewal",
        accountEnding: "8590",
      },
      {
        id: "tx-1002",
        reference: "ALD-2026-4714",
        merchant: "Lagos Studio Collective",
        category: "Salary",
        direction: "credit",
        currency: "NGN",
        amountMinor: 125000000,
        dateIso: "2026-12-19T11:30:00Z",
        status: "Settled",
        rail: "NIP",
        note: "Q4 advisory payout",
        accountEnding: "8590",
      },
      {
        id: "tx-1001",
        reference: "ALD-2026-4708",
        merchant: "Housing Reserve Pocket",
        category: "Pocket",
        direction: "debit",
        currency: "USD",
        amountMinor: 45000,
        dateIso: "2026-12-18T10:00:00Z",
        status: "Settled",
        rail: "Internal Pocket",
        note: "Scheduled Friday transfer",
        accountEnding: "1902",
      },
    ],
    cashflowByCurrency: {
      USD: [
        { month: "Jul", incomeMinor: 420000, spendMinor: 278000 },
        { month: "Aug", incomeMinor: 395000, spendMinor: 254000 },
        { month: "Sep", incomeMinor: 448000, spendMinor: 291000 },
        { month: "Oct", incomeMinor: 412000, spendMinor: 263000 },
        { month: "Nov", incomeMinor: 465000, spendMinor: 308000 },
        { month: "Dec", incomeMinor: 385000, spendMinor: 224320 },
      ],
      GBP: [
        { month: "Jul", incomeMinor: 118000, spendMinor: 74000 },
        { month: "Aug", incomeMinor: 105000, spendMinor: 68200 },
        { month: "Sep", incomeMinor: 134000, spendMinor: 81000 },
        { month: "Oct", incomeMinor: 109000, spendMinor: 72500 },
        { month: "Nov", incomeMinor: 142000, spendMinor: 86000 },
        { month: "Dec", incomeMinor: 112000, spendMinor: 61840 },
      ],
      EUR: [
        { month: "Jul", incomeMinor: 82000, spendMinor: 49500 },
        { month: "Aug", incomeMinor: 91000, spendMinor: 62000 },
        { month: "Sep", incomeMinor: 78000, spendMinor: 44000 },
        { month: "Oct", incomeMinor: 104000, spendMinor: 58000 },
        { month: "Nov", incomeMinor: 88000, spendMinor: 51200 },
        { month: "Dec", incomeMinor: 95000, spendMinor: 33740 },
      ],
      NGN: [
        { month: "Jul", incomeMinor: 98000000, spendMinor: 48500000 },
        { month: "Aug", incomeMinor: 112000000, spendMinor: 54000000 },
        { month: "Sep", incomeMinor: 94000000, spendMinor: 46000000 },
        { month: "Oct", incomeMinor: 118000000, spendMinor: 62000000 },
        { month: "Nov", incomeMinor: 108000000, spendMinor: 51500000 },
        { month: "Dec", incomeMinor: 125000000, spendMinor: 26550000 },
      ],
    },
    applications: [],
    nextSeq: 4820,
  };
}

let writeQueue: Promise<void> = Promise.resolve();
let memoryLedger: LedgerState | null = null;

function cloneLedger(state: LedgerState): LedgerState {
  return JSON.parse(JSON.stringify(state)) as LedgerState;
}

async function ensureLedgerFile(): Promise<LedgerState> {
  try {
    const raw = await fs.readFile(LEDGER_FILE, "utf-8");
    const parsed = JSON.parse(raw) as LedgerState;
    memoryLedger = cloneLedger(parsed);
    return parsed;
  } catch {
    if (memoryLedger) {
      return cloneLedger(memoryLedger);
    }
    const seed = getSeedLedger();
    memoryLedger = cloneLedger(seed);
    try {
      await fs.mkdir(path.dirname(LEDGER_FILE), { recursive: true });
      await fs.writeFile(LEDGER_FILE, JSON.stringify(seed, null, 2), "utf-8");
    } catch {
      // Serverless read-only fallback: keep seeded state in memory
    }
    return seed;
  }
}

export async function readLedger(): Promise<LedgerState> {
  await writeQueue;
  return ensureLedgerFile();
}

export async function mutateLedger<T>(
  mutator: (draft: LedgerState) => T | Promise<T>
): Promise<{ state: LedgerState; result: T }> {
  let outState!: LedgerState;
  let outResult!: T;

  const task = writeQueue.then(async () => {
    const current = await ensureLedgerFile();
    const result = await mutator(current);
    memoryLedger = cloneLedger(current);
    try {
      await fs.mkdir(path.dirname(LEDGER_FILE), { recursive: true });
      await fs.writeFile(LEDGER_FILE, JSON.stringify(current, null, 2), "utf-8");
    } catch {
      // Serverless read-only fallback: retain mutated state in memory
    }
    outState = current;
    outResult = result;
  });

  writeQueue = task.catch(() => {});
  await task;
  return { state: outState, result: outResult };
}

export function getMonthlySpendSummary(state: LedgerState, currency: CurrencyCode) {
  const series = state.cashflowByCurrency[currency];
  const latest = series[series.length - 1];
  return latest ?? { month: "Dec", incomeMinor: 0, spendMinor: 0 };
}

export function getIsoNow(): string {
  return new Date().toISOString();
}
