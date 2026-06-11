"use client";

import { motion, useReducedMotion } from "motion/react";
import { useStore } from "@/lib/store";
import { catMonth } from "@/lib/budget";
import { fmt } from "@/lib/format";
import { CountUp } from "@/components/CountUp";
import { MonthNav } from "@/components/MonthNav";

export default function ReflectPage() {
  const { db, view } = useStore();
  const reduced = useReducedMotion();

  if (!db || !view) {
    return (
      <main className="px-4 pt-[max(env(safe-area-inset-top),12px)]">
        <h1 className="pb-4 pt-14 text-[34px] font-extrabold tracking-tight">Reflect</h1>
        {[...Array(5)].map((_, i) => (
          <div key={i} className="mb-2 h-[56px] animate-pulse rounded-xl bg-surface" />
        ))}
      </main>
    );
  }

  // categories with spending this month, sorted desc
  const spent = db.categories
    .map((c) => ({ cat: c, spent: -catMonth(view, c.id).activity }))
    .filter((x) => x.spent > 0)
    .sort((a, b) => b.spent - a.spent);
  const maxSpent = spent[0]?.spent ?? 1;

  const groupSpent = db.groups
    .map((g) => ({
      group: g,
      spent: -(view.perGroup.get(g.id)?.activity ?? 0),
    }))
    .filter((x) => x.spent > 0);

  return (
    <main className="px-4 pb-44 pt-[max(env(safe-area-inset-top),12px)]">
      <div className="py-1">
        <MonthNav />
      </div>
      <h1 className="pb-2 pt-1 text-[34px] font-extrabold tracking-tight">Reflect</h1>

      <section className="mb-4 rounded-2xl bg-surface px-5 py-5 text-center">
        <p className="text-[14px] font-medium text-muted">Total Spending</p>
        <CountUp cents={view.totalSpending} className="text-[40px] font-bold" />
        {/* stacked composition bar */}
        {view.totalSpending > 0 && (
          <div className="mt-4 flex h-4 w-full gap-[3px] overflow-hidden rounded-full">
            {spent.slice(0, 6).map(({ cat, spent: s }, i) => (
              <motion.div
                key={cat.id}
                className={["bg-accent", "bg-green", "bg-yellow", "bg-red", "bg-surface-3", "bg-muted"][i]}
                initial={reduced ? false : { flexGrow: 0 }}
                animate={{ flexGrow: s }}
                transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: i * 0.05 }}
                style={{ flexBasis: 4 }}
              />
            ))}
          </div>
        )}
      </section>

      {/* Totals per group */}
      <section className="mb-4 rounded-2xl bg-surface px-5 py-4">
        <h2 className="pb-2 text-[19px] font-bold">By group</h2>
        {groupSpent.length === 0 ? (
          <p className="py-3 text-center text-[15px] text-muted">No spending this month.</p>
        ) : (
          <div className="divide-y divide-divider">
            {groupSpent.map(({ group, spent: s }) => (
              <div key={group.id} className="flex items-center justify-between py-3">
                <span className="text-[16px]">{group.name}</span>
                <CountUp cents={s} className="text-[16px] font-semibold" />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Per-category breakdown with animated bars */}
      <section className="rounded-2xl bg-surface px-5 py-4">
        <h2 className="pb-3 text-[19px] font-bold">Categories</h2>
        {spent.length === 0 ? (
          <p className="py-3 text-center text-[15px] text-muted">No spending this month.</p>
        ) : (
          <div className="flex flex-col gap-4">
            {spent.map(({ cat, spent: s }, i) => (
              <div key={cat.id}>
                <div className="flex items-baseline justify-between pb-1.5">
                  <span className="min-w-0 truncate pr-3 text-[16px]">{cat.name}</span>
                  <span className="shrink-0 text-[15px] font-semibold tabular-nums">{fmt(s)}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-surface-3">
                  <motion.div
                    className="h-full rounded-full bg-accent"
                    initial={reduced ? { width: `${(s / maxSpent) * 100}%` } : { width: 0 }}
                    animate={{ width: `${(s / maxSpent) * 100}%` }}
                    transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.1 + i * 0.04 }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
