import type { DB } from "./types";

export type CatMonth = {
  assigned: number;
  activity: number;
  available: number;
};

export type MonthView = {
  perCat: Map<string, CatMonth>;
  perGroup: Map<string, { assigned: number; available: number; activity: number }>;
  readyToAssign: number;
  totalSpending: number;
};

const EMPTY: CatMonth = { assigned: 0, activity: 0, available: 0 };

/**
 * YNAB-style rollover: available(cat, m) = Σ assigned ≤ m + Σ activity ≤ m.
 * Ready to Assign = Σ uncategorized transactions dated ≤ end of m − Σ assignments ≤ m.
 */
export function computeMonth(db: DB, month: string): MonthView {
  const txMonth = (date: string) => date.slice(0, 7) + "-01";
  const perCat = new Map<string, CatMonth>();
  const get = (id: string) => {
    let c = perCat.get(id);
    if (!c) {
      c = { assigned: 0, activity: 0, available: 0 };
      perCat.set(id, c);
    }
    return c;
  };

  let assignedCum = 0;
  for (const a of db.assignments) {
    if (a.month > month) continue;
    assignedCum += a.amount;
    const c = get(a.category_id);
    c.available += a.amount;
    if (a.month === month) c.assigned += a.amount;
  }

  let rtaInflow = 0;
  let totalSpending = 0;
  for (const t of db.transactions) {
    const tm = txMonth(t.date);
    if (tm > month) continue;
    if (t.category_id === null) {
      rtaInflow += t.amount;
      continue;
    }
    const c = get(t.category_id);
    c.available += t.amount;
    if (tm === month) {
      c.activity += t.amount;
      if (t.amount < 0) totalSpending += -t.amount;
    }
  }

  const perGroup = new Map<
    string,
    { assigned: number; available: number; activity: number }
  >();
  for (const cat of db.categories) {
    const cm = perCat.get(cat.id) ?? EMPTY;
    let g = perGroup.get(cat.group_id);
    if (!g) {
      g = { assigned: 0, available: 0, activity: 0 };
      perGroup.set(cat.group_id, g);
    }
    g.assigned += cm.assigned;
    g.available += cm.available;
    g.activity += cm.activity;
  }

  return {
    perCat,
    perGroup,
    readyToAssign: rtaInflow - assignedCum,
    totalSpending,
  };
}

export function catMonth(view: MonthView, catId: string): CatMonth {
  return view.perCat.get(catId) ?? EMPTY;
}

/** Pill status for the Available amount. */
export type AvailStatus = "green" | "gray" | "yellow" | "red";
export function availStatus(cm: CatMonth): AvailStatus {
  if (cm.available > 0) return "green";
  if (cm.available < 0) return "red";
  // zero: gray when money moved through it, yellow when nothing assigned yet
  if (cm.assigned > 0 || cm.activity !== 0) return "gray";
  return "yellow";
}

export function accountBalance(db: DB, accountId: string): number {
  let sum = 0;
  for (const t of db.transactions) if (t.account_id === accountId) sum += t.amount;
  return sum;
}
