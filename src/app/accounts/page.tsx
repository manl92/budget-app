"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useStore } from "@/lib/store";
import { accountBalance } from "@/lib/budget";
import { fmt } from "@/lib/format";
import { CountUp } from "@/components/CountUp";
import { Sheet } from "@/components/Sheet";
import { Numpad } from "@/components/Numpad";
import { useCalc } from "@/lib/useCalc";

export default function AccountsPage() {
  const { db, addAccount } = useStore();
  const [noticeDismissed, setNoticeDismissed] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [name, setName] = useState("");
  const calc = useCalc();

  if (!db) {
    return (
      <main className="px-4 pt-[max(env(safe-area-inset-top),12px)]">
        <h1 className="pb-4 pt-14 text-[34px] font-extrabold tracking-tight">Accounts</h1>
        {[...Array(3)].map((_, i) => (
          <div key={i} className="mb-3 h-[72px] animate-pulse rounded-2xl bg-surface" />
        ))}
      </main>
    );
  }

  const open = db.accounts.filter((a) => !a.is_closed);
  const closed = db.accounts.filter((a) => a.is_closed);
  const cashTotal = open.reduce((s, a) => s + accountBalance(db, a.id), 0);

  const closeAdd = () => {
    setAddOpen(false);
    setName("");
    calc.reset();
  };

  return (
    <main className="px-4 pb-44 pt-[max(env(safe-area-inset-top),12px)]">
      <div className="flex justify-end py-1">
        <div className="flex items-center rounded-full bg-surface-2 px-1.5 py-1">
          <button
            type="button"
            aria-label="Add account"
            onClick={() => setAddOpen(true)}
            className="flex h-9 w-10 items-center justify-center rounded-full text-ink active:bg-surface-3"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
          <button
            type="button"
            aria-label="More options"
            className="flex h-9 w-10 items-center justify-center rounded-full text-ink active:bg-surface-3"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
              <circle cx="5" cy="12" r="1.7" fill="currentColor" />
              <circle cx="12" cy="12" r="1.7" fill="currentColor" />
              <circle cx="19" cy="12" r="1.7" fill="currentColor" />
            </svg>
          </button>
        </div>
      </div>

      <h1 className="pb-4 pt-1 text-[34px] font-extrabold tracking-tight">Accounts</h1>

      <AnimatePresence initial={false}>
        {!noticeDismissed && (
          <motion.div
            exit={{ height: 0, opacity: 0, marginBottom: 0 }}
            transition={{ duration: 0.25, ease: [0.32, 0.72, 0, 1] }}
            className="relative mb-5 overflow-hidden rounded-2xl bg-accent/15 px-6 py-5 text-center"
          >
            <button
              type="button"
              aria-label="Dismiss notice"
              onClick={() => setNoticeDismissed(true)}
              className="absolute right-4 top-4 text-accent"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
                <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
              </svg>
            </button>
            <h2 className="text-[21px] font-bold">Notifications</h2>
            <p className="mt-1 text-[16px] text-ink/85">
              Budget will notify you when you have new transactions or overspending.
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cash group */}
      <div className="mb-2 flex items-center justify-between px-1 py-2">
        <span className="flex items-center gap-2.5 text-[19px] font-bold">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" className="text-muted" aria-hidden>
            <path d="m5 9 7 7 7-7" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Cash
        </span>
        <CountUp cents={cashTotal} className="text-[17px] font-semibold" />
      </div>
      <div className="mb-6 divide-y divide-divider overflow-hidden rounded-2xl bg-surface">
        {open.map((a) => {
          const bal = accountBalance(db, a.id);
          return (
            <div key={a.id} className="flex items-center gap-3.5 px-4 py-3.5">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-green-ink text-green">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <rect x="2.5" y="6.5" width="19" height="11" rx="2" stroke="currentColor" strokeWidth="1.8" />
                  <circle cx="12" cy="12" r="2.6" stroke="currentColor" strokeWidth="1.8" />
                </svg>
              </span>
              <span className="min-w-0 flex-1 truncate text-[17px]">{a.name}</span>
              <CountUp
                cents={bal}
                className={`text-[17px] font-bold ${bal >= 0 ? "text-green" : "text-red"}`}
              />
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="text-muted" aria-hidden>
                <path d="m9 5 7 7-7 7" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          );
        })}
      </div>

      {closed.length > 0 && (
        <>
          <div className="mb-2 flex items-center px-1 py-2">
            <span className="flex items-center gap-2.5 text-[19px] font-bold">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" className="text-muted" aria-hidden>
                <path d="m5 9 7 7 7-7" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Closed
            </span>
          </div>
          <div className="mb-6 flex items-center justify-between rounded-2xl bg-surface px-5 py-4">
            <span className="text-[17px]">
              {closed.length} closed account{closed.length > 1 ? "s" : ""}
            </span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="text-muted" aria-hidden>
              <path d="m9 5 7 7-7 7" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </>
      )}

      <button
        type="button"
        onClick={() => setAddOpen(true)}
        className="mb-3 flex w-full items-center justify-center gap-2.5 rounded-full bg-surface-2 py-4 text-[19px] font-semibold text-accent"
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
          <path d="M12 8.5v7M8.5 12h7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
        Add Account
      </button>
      <button
        type="button"
        className="flex w-full items-center justify-center gap-2.5 rounded-full bg-surface-2 py-4 text-[19px] font-semibold text-accent"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
          <path d="m12 3.5 8.5 4.5H3.5L12 3.5Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M5 8v8.5M9.7 8v8.5M14.3 8v8.5M19 8v8.5M3.5 16.5h17M2.5 19.5h19"
            stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
        Manage Bank Connections
      </button>

      {/* Add account sheet */}
      <Sheet open={addOpen} onClose={closeAdd}>
        <div className="pb-[max(env(safe-area-inset-bottom),8px)]">
          <div className="mx-auto mt-2.5 h-1.5 w-12 rounded-full bg-surface-3" />
          <div className="px-6 pt-5">
            <h2 className="text-center text-[19px] font-bold">Add Account</h2>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Account name"
              aria-label="Account name"
              className="mt-4 w-full rounded-xl bg-surface px-4 py-3.5 text-[17px] text-ink outline-none placeholder:text-muted"
            />
            <p className="mt-4 text-center text-[14px] text-muted">Starting balance</p>
            <p className="text-center text-[40px] font-bold tabular-nums">{fmt(calc.cents)}</p>
          </div>
          <Numpad
            calculator={false}
            onKey={(k) => {
              const final = calc.onKey(k);
              if (final !== null && name.trim()) {
                addAccount(name.trim(), final);
                closeAdd();
              }
            }}
          />
        </div>
      </Sheet>
    </main>
  );
}
