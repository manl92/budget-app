"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useStore } from "@/lib/store";
import { monthLabel } from "@/lib/format";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Header month selector with YNAB-style inline picker overlay. */
export function MonthNav() {
  const { month, setMonth } = useStore();
  const [open, setOpen] = useState(false);
  const [year, setYear] = useState(() => Number(month.slice(0, 4)));
  const selMonth = Number(month.slice(5, 7));
  const selYear = Number(month.slice(0, 4));

  return (
    <div className="relative flex justify-center">
      <button
        type="button"
        onClick={() => {
          setYear(selYear);
          setOpen((o) => !o);
        }}
        aria-expanded={open}
        className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[22px] font-bold text-ink"
      >
        {monthLabel(month)}
        <motion.svg
          width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.2 }}
        >
          <path d="m5 9 7 7 7-7" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </motion.svg>
      </button>

      <AnimatePresence>
        {open && (
          <>
            <div
              className="fixed inset-0"
              style={{ zIndex: "var(--z-popover)" }}
              onClick={() => setOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.96 }}
              transition={{ duration: 0.18, ease: [0.32, 0.72, 0, 1] }}
              className="absolute top-12 w-[300px] rounded-2xl border border-divider bg-surface-2 p-4 shadow-[0_16px_40px_rgba(0,0,0,0.55)]"
              style={{ zIndex: "var(--z-popover)" }}
            >
              <div className="mb-3 flex items-center justify-between px-1">
                <button
                  type="button"
                  aria-label="Previous year"
                  onClick={() => setYear((y) => y - 1)}
                  className="flex h-9 w-9 items-center justify-center rounded-full text-muted active:bg-surface-3"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
                    <path d="M15 5l-7 7 7 7" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
                <span className="text-[17px] font-bold">{year}</span>
                <button
                  type="button"
                  aria-label="Next year"
                  onClick={() => setYear((y) => y + 1)}
                  className="flex h-9 w-9 items-center justify-center rounded-full text-muted active:bg-surface-3"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
                    <path d="m9 5 7 7-7 7" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {MONTHS.map((m, i) => {
                  const selected = year === selYear && i + 1 === selMonth;
                  return (
                    <button
                      key={m}
                      type="button"
                      onClick={() => {
                        setMonth(`${year}-${String(i + 1).padStart(2, "0")}-01`);
                        setOpen(false);
                      }}
                      className={`rounded-full py-2.5 text-[15px] font-medium transition-colors ${
                        selected ? "bg-accent text-bg" : "text-ink active:bg-surface-3"
                      }`}
                    >
                      {m}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
