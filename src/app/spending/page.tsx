"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useStore } from "@/lib/store";
import { dateLabel, fmt } from "@/lib/format";
import type { Transaction } from "@/lib/types";

export default function SpendingPage() {
  const { db, deleteTransaction, toggleCleared } = useStore();
  const [unclearedOnly, setUnclearedOnly] = useState(false);

  const groups = useMemo(() => {
    if (!db) return [];
    const txs = db.transactions.filter((t) => !unclearedOnly || !t.cleared);
    const byDate = new Map<string, Transaction[]>();
    for (const t of txs) {
      const list = byDate.get(t.date) ?? [];
      list.push(t);
      byDate.set(t.date, list);
    }
    return [...byDate.entries()].sort((a, b) => (a[0] < b[0] ? 1 : -1));
  }, [db, unclearedOnly]);

  if (!db) return <ListSkeleton title="Spending" />;

  const unclearedCount = db.transactions.filter((t) => !t.cleared).length;
  const catName = (id: string | null) =>
    id === null ? null : db.categories.find((c) => c.id === id)?.name ?? null;
  const accName = (id: string) => db.accounts.find((a) => a.id === id)?.name ?? "";

  return (
    <main className="px-4 pb-44 pt-[max(env(safe-area-inset-top),12px)]">
      <div className="flex justify-end gap-2 py-1">
        <button type="button" className="rounded-full bg-surface-2 px-5 py-2.5 text-[16px] text-ink">
          Select
        </button>
        <button type="button" aria-label="Search" className="flex h-11 w-11 items-center justify-center rounded-full bg-surface-2 text-ink">
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden>
            <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="2" />
            <path d="m16 16 4.5 4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>
        <button type="button" aria-label="More options" className="flex h-11 w-11 items-center justify-center rounded-full bg-surface-2 text-ink">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
            <circle cx="5" cy="12" r="1.7" fill="currentColor" />
            <circle cx="12" cy="12" r="1.7" fill="currentColor" />
            <circle cx="19" cy="12" r="1.7" fill="currentColor" />
          </svg>
        </button>
      </div>

      <h1 className="pb-4 pt-1 text-[34px] font-extrabold tracking-tight">Spending</h1>

      {unclearedCount > 0 && (
        <button
          type="button"
          onClick={() => setUnclearedOnly((v) => !v)}
          className="mb-5 flex w-full items-center justify-between rounded-2xl bg-surface-2 px-4 py-3.5 text-[17px]"
        >
          <span className="flex items-center gap-2">
            {unclearedOnly ? "Showing uncleared · Show all" : "Show"}
            {!unclearedOnly && (
              <>
                <span className="rounded-md bg-surface-3 px-2 py-0.5 font-bold tabular-nums">
                  {unclearedCount}
                </span>
                uncleared transactions
              </>
            )}
          </span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="text-muted" aria-hidden>
            <path d="m9 5 7 7-7 7" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      )}

      {groups.length === 0 && (
        <div className="rounded-2xl bg-surface px-5 py-10 text-center text-muted">
          <p className="text-[17px] font-semibold text-ink">No transactions yet</p>
          <p className="mt-1 text-[15px]">
            Tap “+ Transaction” to record your first expense.
          </p>
        </div>
      )}

      {groups.map(([date, txs]) => (
        <section key={date} className="mb-4">
          <h2 className="px-1 pb-2 text-[19px] font-bold">{dateLabel(date)}</h2>
          <div className="divide-y divide-divider overflow-hidden rounded-xl bg-surface">
            <AnimatePresence initial={false}>
              {txs.map((t) => (
                <TxRow
                  key={t.id}
                  tx={t}
                  category={catName(t.category_id)}
                  account={accName(t.account_id)}
                  onDelete={() => deleteTransaction(t.id)}
                  onToggleCleared={() => toggleCleared(t.id)}
                />
              ))}
            </AnimatePresence>
          </div>
        </section>
      ))}
    </main>
  );
}

function TxRow({
  tx,
  category,
  account,
  onDelete,
  onToggleCleared,
}: {
  tx: Transaction;
  category: string | null;
  account: string;
  onDelete: () => void;
  onToggleCleared: () => void;
}) {
  const reduced = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [dragging, setDragging] = useState(false);

  return (
    <motion.div
      layout
      exit={{ height: 0, opacity: 0 }}
      transition={{ duration: 0.25, ease: [0.32, 0.72, 0, 1] }}
      className="relative overflow-hidden"
    >
      {/* delete action revealed behind the row */}
      <div
        className={`absolute inset-y-0 right-0 flex w-[88px] items-stretch transition-opacity duration-150 ${
          open || dragging ? "opacity-100" : "opacity-0"
        }`}
      >
        <button
          type="button"
          onClick={onDelete}
          className="flex flex-1 flex-col items-center justify-center gap-1 bg-red text-[13px] font-semibold text-ink"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
            <path d="M5 7h14m-9-3h4M8 7l.7 12.2A2 2 0 0 0 10.7 21h2.6a2 2 0 0 0 2-1.8L16 7m-6 4v6m4-6v6"
              stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Delete
        </button>
      </div>
      <motion.div
        drag={reduced ? false : "x"}
        dragConstraints={{ left: -88, right: 0 }}
        dragElastic={{ left: 0.1, right: 0 }}
        animate={{ x: open ? -88 : 0 }}
        transition={{ type: "spring", damping: 30, stiffness: 400 }}
        onDragStart={() => setDragging(true)}
        onDragEnd={(_, info) => {
          setDragging(false);
          setOpen(info.offset.x < -44 || info.velocity.x < -500);
        }}
        onClick={() => {
          if (open) setOpen(false);
          else onToggleCleared();
        }}
        className="relative grid grid-cols-[1fr_auto] gap-x-3 bg-surface px-4 py-3.5"
      >
        <div className="min-w-0">
          <p className={`truncate text-[17px] font-semibold ${tx.payee ? "" : "text-ink/90"}`}>
            {tx.payee ?? "No Payee Set"}
          </p>
          {category && (
            <span className="mt-1 inline-block max-w-full truncate rounded-lg bg-surface-3 px-2.5 py-1 text-[14px] text-ink/90">
              {category}
            </span>
          )}
          {tx.memo && <p className="mt-1 truncate text-[15px] text-muted">{tx.memo}</p>}
        </div>
        <div className="flex flex-col items-end gap-1">
          <span className="flex items-center gap-1.5 text-[17px] font-semibold tabular-nums">
            <span className={tx.amount > 0 ? "text-green" : ""}>{fmt(tx.amount)}</span>
            <svg
              width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden
              className={tx.cleared ? "text-green" : "text-muted"}
            >
              <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.7" />
              <path d="M15.5 10.2a3.4 3.4 0 1 0 0 3.6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            </svg>
          </span>
          <span className="text-[15px] text-muted">{account}</span>
        </div>
      </motion.div>
    </motion.div>
  );
}

function ListSkeleton({ title }: { title: string }) {
  return (
    <main className="px-4 pt-[max(env(safe-area-inset-top),12px)]">
      <h1 className="pb-4 pt-14 text-[34px] font-extrabold tracking-tight">{title}</h1>
      {[...Array(6)].map((_, i) => (
        <div key={i} className="mb-2 h-[72px] animate-pulse rounded-xl bg-surface" />
      ))}
    </main>
  );
}
