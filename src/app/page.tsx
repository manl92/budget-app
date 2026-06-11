"use client";

import Link from "next/link";
import { useStore } from "@/lib/store";
import { accountBalance } from "@/lib/budget";
import { fmt, dateLabel, monthLabel } from "@/lib/format";
import { CountUp } from "@/components/CountUp";
import { MonthNav } from "@/components/MonthNav";

export default function HomePage() {
  const { db, view, month } = useStore();

  if (!db || !view) {
    return (
      <main className="px-4 pt-[max(env(safe-area-inset-top),12px)]">
        <h1 className="pb-4 pt-14 text-[34px] font-extrabold tracking-tight">Home</h1>
        {[...Array(4)].map((_, i) => (
          <div key={i} className="mb-3 h-[110px] animate-pulse rounded-2xl bg-surface" />
        ))}
      </main>
    );
  }

  const openAccounts = db.accounts.filter((a) => !a.is_closed);
  const totalBalance = openAccounts.reduce(
    (sum, a) => sum + accountBalance(db, a.id),
    0
  );
  const recent = db.transactions.slice(0, 4);
  const catName = (id: string | null) =>
    id === null ? "Ready to Assign" : db.categories.find((c) => c.id === id)?.name ?? "";

  return (
    <main className="px-4 pb-44 pt-[max(env(safe-area-inset-top),12px)]">
      <div className="py-1">
        <MonthNav />
      </div>
      <h1 className="pb-4 pt-1 text-[34px] font-extrabold tracking-tight">Home</h1>

      {/* Ready to Assign */}
      <Link
        href="/plan"
        className="mb-3 flex items-center justify-between rounded-2xl bg-green px-5 py-4"
      >
        <CountUp cents={view.readyToAssign} className="text-[26px] font-bold text-green-ink" />
        <span className="flex items-center gap-1 text-[17px] font-semibold text-green-ink">
          Ready to Assign
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
            <path d="m9 5 7 7-7 7" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </Link>

      {/* Month summary per group */}
      <section className="mb-3 rounded-2xl bg-surface px-5 py-4">
        <div className="flex items-baseline justify-between pb-3">
          <h2 className="text-[19px] font-bold">{monthLabel(month)} summary</h2>
          <span className="text-[13px] text-muted">Assigned · Available</span>
        </div>
        <div className="divide-y divide-divider">
          {db.groups.map((g) => {
            const t = view.perGroup.get(g.id) ?? { assigned: 0, available: 0, activity: 0 };
            return (
              <div key={g.id} className="grid grid-cols-[1fr_auto_auto] gap-x-4 py-3">
                <span className="truncate text-[16px]">{g.name}</span>
                <CountUp cents={t.assigned} className="text-[15px] font-medium text-muted" />
                <CountUp
                  cents={t.available}
                  className={`min-w-[84px] text-right text-[15px] font-bold ${
                    t.available > 0 ? "text-green" : t.available < 0 ? "text-red" : "text-muted"
                  }`}
                />
              </div>
            );
          })}
        </div>
        <div className="flex items-center justify-between border-t border-divider pt-3">
          <span className="text-[16px] font-bold">Spent this month</span>
          <CountUp cents={view.totalSpending} className="text-[16px] font-bold" />
        </div>
      </section>

      {/* Accounts */}
      <Link href="/accounts" className="mb-3 block rounded-2xl bg-surface px-5 py-4">
        <div className="flex items-baseline justify-between pb-2">
          <h2 className="text-[19px] font-bold">Accounts</h2>
          <CountUp
            cents={totalBalance}
            className={`text-[17px] font-bold ${totalBalance >= 0 ? "text-green" : "text-red"}`}
          />
        </div>
        <div className="divide-y divide-divider">
          {openAccounts.map((a) => (
            <div key={a.id} className="flex items-center justify-between py-2.5">
              <span className="text-[16px]">{a.name}</span>
              <span className="text-[15px] font-medium tabular-nums text-muted">
                {fmt(accountBalance(db, a.id))}
              </span>
            </div>
          ))}
        </div>
      </Link>

      {/* Recent activity */}
      <section className="rounded-2xl bg-surface px-5 py-4">
        <div className="flex items-baseline justify-between pb-2">
          <h2 className="text-[19px] font-bold">Recent</h2>
          <Link href="/spending" className="text-[15px] font-medium text-accent">
            View all spending
          </Link>
        </div>
        {recent.length === 0 ? (
          <p className="py-4 text-center text-[15px] text-muted">
            No transactions yet this month.
          </p>
        ) : (
          <div className="divide-y divide-divider">
            {recent.map((t) => (
              <div key={t.id} className="grid grid-cols-[1fr_auto] gap-x-3 py-2.5">
                <div className="min-w-0">
                  <p className="truncate text-[16px]">{t.payee ?? catName(t.category_id)}</p>
                  <p className="text-[13px] text-muted">{dateLabel(t.date)}</p>
                </div>
                <span
                  className={`self-center text-[15px] font-semibold tabular-nums ${
                    t.amount > 0 ? "text-green" : ""
                  }`}
                >
                  {fmt(t.amount)}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
