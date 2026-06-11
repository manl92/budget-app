"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useStore } from "@/lib/store";
import { availStatus, catMonth } from "@/lib/budget";
import { fmt } from "@/lib/format";
import { CountUp } from "@/components/CountUp";
import { MonthNav } from "@/components/MonthNav";
import { AssignSheet } from "@/components/AssignSheet";
import type { Category } from "@/lib/types";

const PILL: Record<string, string> = {
  green: "bg-green text-green-ink",
  yellow: "bg-yellow text-yellow-ink",
  red: "bg-red text-ink",
  gray: "bg-surface-3 text-muted",
};

const BAR: Record<string, string> = {
  green: "bg-green",
  yellow: "bg-yellow",
  red: "bg-red",
  gray: "bg-surface-3",
};

export default function PlanPage() {
  const { db, view } = useStore();
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const [assignCat, setAssignCat] = useState<Category | null>(null);
  const reduced = useReducedMotion();

  if (!db || !view) return <PlanSkeleton />;

  const toggle = (id: string) =>
    setCollapsed((s) => {
      const next = new Set(s);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <main className="px-4 pb-44 pt-[max(env(safe-area-inset-top),12px)]">
      {/* Header */}
      <div className="mb-4 grid grid-cols-[auto_1fr_auto] items-center gap-2">
        <div className="flex items-center rounded-full bg-surface-2 px-1.5 py-1">
          <Link
            href="/plan/edit"
            aria-label="Edit plan"
            className="flex h-9 w-9 items-center justify-center rounded-full text-ink active:bg-surface-3"
          >
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path d="M14.5 5.5 18 9m-9.5 9.5L4 20l1.5-4.5L16 5a1.9 1.9 0 0 1 2.7 0l.3.3a1.9 1.9 0 0 1 0 2.7L8.5 18.5Z"
                stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Link>
          <button
            type="button"
            aria-label="Filter"
            className="flex h-9 w-9 items-center justify-center rounded-full text-ink active:bg-surface-3"
          >
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path d="M4 7h16M7 12h10m-7 5h4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        </div>
        <MonthNav />
        <button
          type="button"
          aria-label="More options"
          className="flex h-11 w-11 items-center justify-center rounded-full bg-surface-2 text-ink"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
            <circle cx="5" cy="12" r="1.7" fill="currentColor" />
            <circle cx="12" cy="12" r="1.7" fill="currentColor" />
            <circle cx="19" cy="12" r="1.7" fill="currentColor" />
          </svg>
        </button>
      </div>

      {/* Ready to Assign banner */}
      <div className="mb-5 flex items-center justify-between rounded-2xl bg-green px-5 py-4">
        <CountUp cents={view.readyToAssign} className="text-[26px] font-bold text-green-ink" />
        <span className="flex items-center gap-1 text-[17px] font-semibold text-green-ink">
          Ready to Assign
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
            <path d="m9 5 7 7-7 7" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </div>

      {/* Groups */}
      {db.groups.map((g) => {
        const cats = db.categories.filter((c) => c.group_id === g.id && !c.hidden);
        const totals = view.perGroup.get(g.id) ?? { assigned: 0, available: 0, activity: 0 };
        const isCollapsed = collapsed.has(g.id);
        return (
          <section key={g.id} className="mb-1.5">
            <button
              type="button"
              onClick={() => toggle(g.id)}
              aria-expanded={!isCollapsed}
              className="grid w-full grid-cols-[1fr_auto_auto] items-end gap-x-4 px-1 py-3 text-left"
            >
              <span className="flex items-center gap-2.5 self-center">
                <motion.svg
                  width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden
                  className="text-muted"
                  animate={{ rotate: isCollapsed ? -90 : 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <path d="m5 9 7 7 7-7" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
                </motion.svg>
                <span className="text-[18px] font-bold">{g.name}</span>
              </span>
              <span className="text-right">
                <span className="block text-[13px] text-muted">Assigned</span>
                <CountUp cents={totals.assigned} className="block text-[15px] font-semibold" />
              </span>
              <span className="min-w-[88px] text-right">
                <span className="block text-[13px] text-muted">Available</span>
                <CountUp cents={totals.available} className="block text-[15px] font-semibold" />
              </span>
            </button>

            <AnimatePresence initial={false}>
              {!isCollapsed && (
                <motion.div
                  initial={reduced ? false : { height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={reduced ? undefined : { height: 0, opacity: 0 }}
                  transition={{ duration: 0.3, ease: [0.32, 0.72, 0, 1] }}
                  className="overflow-hidden"
                >
                  <div className="divide-y divide-divider overflow-hidden rounded-xl bg-surface">
                    {cats.map((c, i) => {
                      const cm = catMonth(view, c.id);
                      const status = availStatus(cm);
                      const pct =
                        cm.assigned > 0
                          ? Math.max(0, Math.min(1, cm.available / cm.assigned)) * 100
                          : 0;
                      return (
                        <div key={c.id} className="relative">
                          <button
                            type="button"
                            onClick={() => setAssignCat(c)}
                            className="grid w-full grid-cols-[1fr_auto_auto] items-center gap-x-4 px-4 py-[15px] text-left active:bg-surface-2"
                          >
                            <span className="truncate text-[17px]">{c.name}</span>
                            <span className="text-[16px] font-medium tabular-nums">
                              {fmt(cm.assigned)}
                            </span>
                            <span
                              className={`min-w-[88px] rounded-full px-3 py-1 text-center text-[14px] font-bold tabular-nums ${PILL[status]}`}
                            >
                              {fmt(cm.available)}
                            </span>
                          </button>
                          {cm.assigned > 0 && (
                            <div className="absolute inset-x-4 bottom-[5px] h-[3px] overflow-hidden rounded-full bg-surface-3">
                              <motion.div
                                className={`h-full rounded-full ${BAR[status]}`}
                                initial={reduced ? { width: `${pct}%` } : { width: 0 }}
                                animate={{ width: `${pct}%` }}
                                transition={{
                                  duration: 0.8,
                                  ease: [0.16, 1, 0.3, 1],
                                  delay: reduced ? 0 : 0.1 + i * 0.04,
                                }}
                              />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </section>
        );
      })}

      <AssignSheet category={assignCat} onClose={() => setAssignCat(null)} />
    </main>
  );
}

function PlanSkeleton() {
  return (
    <main className="px-4 pt-[max(env(safe-area-inset-top),12px)]">
      <div className="mb-4 flex justify-center py-2">
        <div className="h-8 w-32 animate-pulse rounded-full bg-surface-2" />
      </div>
      <div className="mb-5 h-[60px] animate-pulse rounded-2xl bg-surface-2" />
      {[...Array(7)].map((_, i) => (
        <div key={i} className="mb-1.5 h-[56px] animate-pulse rounded-xl bg-surface" />
      ))}
    </main>
  );
}
