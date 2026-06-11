"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Sheet } from "./Sheet";
import { Numpad } from "./Numpad";
import { useCalc } from "@/lib/useCalc";
import { useStore } from "@/lib/store";
import { fmt, dateLabel, todayISO } from "@/lib/format";
import { availStatus, catMonth } from "@/lib/budget";

const PILL: Record<string, string> = {
  green: "bg-green text-green-ink",
  yellow: "bg-yellow text-yellow-ink",
  red: "bg-red text-ink",
  gray: "bg-surface-3 text-muted",
};

function FieldRow({
  icon,
  label,
  value,
  onClick,
  chevron = true,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  value?: string | null;
  onClick?: () => void;
  chevron?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="relative flex w-full items-center gap-4 px-5 py-4 text-left"
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface-3 text-muted">
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        {value ? (
          <>
            <span className="block text-[13px] text-muted">{label}</span>
            <span className="block truncate text-[17px] text-ink">{value}</span>
          </>
        ) : (
          <span className="block text-[17px] text-muted">{label}</span>
        )}
      </span>
      {chevron && (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="shrink-0 text-muted" aria-hidden>
          <path d="m9 5 7 7-7 7" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
      {children}
    </button>
  );
}

export function AddTransactionSheet({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { db, view, month, addTransaction } = useStore();
  const calc = useCalc();
  const [spending, setSpending] = useState(true);
  const [payee, setPayee] = useState("");
  const [memo, setMemo] = useState("");
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [accountId, setAccountId] = useState<string | null>(null);
  const [date, setDate] = useState(todayISO());
  const [picker, setPicker] = useState<"category" | "account" | null>(null);

  const openAccounts = useMemo(
    () => db?.accounts.filter((a) => !a.is_closed) ?? [],
    [db]
  );
  const account =
    openAccounts.find((a) => a.id === accountId) ?? openAccounts[0] ?? null;
  const category = db?.categories.find((c) => c.id === categoryId) ?? null;

  const close = () => {
    onClose();
    setPicker(null);
    calc.reset();
    setPayee("");
    setMemo("");
    setCategoryId(null);
    setDate(todayISO());
    setSpending(true);
  };

  const save = (cents: number) => {
    if (cents <= 0 || !account) return;
    addTransaction({
      account_id: account.id,
      category_id: categoryId, // null = Ready to Assign inflow
      payee: payee.trim() || null,
      memo: memo.trim() || null,
      amount: spending ? -cents : cents,
      date,
      cleared: false,
    });
    close();
  };

  const amountColor =
    calc.cents === 0 ? "text-ink" : spending ? "text-red" : "text-green";

  return (
    <Sheet open={open} onClose={close} full>
      <div className="flex h-full flex-col">
        {/* Curved lighter header zone with the big amount */}
        <div className="relative bg-surface-3/70 pb-10 pt-4 [border-radius:0_0_50%_50%/0_0_36px_36px]">
          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className="ml-4 flex h-11 w-11 items-center justify-center rounded-full border border-divider text-ink"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
          <div className="mt-1 flex flex-col items-center">
            {calc.op && calc.acc !== null && (
              <span className="text-[14px] text-muted tabular-nums">
                {fmt(calc.acc)} {calc.op}
              </span>
            )}
            <div className={`flex items-baseline text-[52px] font-bold tabular-nums ${amountColor}`}>
              {spending && calc.cents > 0 && <span>−</span>}
              <span>{fmt(calc.cents)}</span>
              <motion.span
                aria-hidden
                className="ml-1 inline-block h-[44px] w-[2.5px] self-center rounded bg-ink"
                animate={{ opacity: [1, 1, 0, 0] }}
                transition={{ duration: 1, repeat: Infinity, times: [0, 0.5, 0.5, 1] }}
              />
            </div>
          </div>
        </div>

        {/* Spending / Inflow toggle straddling the curve */}
        <div className="z-10 -mt-6 flex justify-center">
          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            onClick={() => setSpending((s) => !s)}
            className="flex items-center gap-2.5 rounded-2xl bg-surface-3 px-5 py-3 text-[19px] font-medium text-ink shadow-[0_6px_18px_rgba(0,0,0,0.4)]"
          >
            <span
              className={`flex h-6 w-6 items-center justify-center rounded-md border-2 text-[15px] font-bold ${
                spending ? "border-ink/70" : "border-green text-green"
              }`}
            >
              {spending ? "−" : "+"}
            </span>
            {spending ? "Spending" : "Inflow"}
            <svg width="14" height="18" viewBox="0 0 24 30" fill="none" className="text-muted" aria-hidden>
              <path d="m5 11 7-7 7 7M5 19l7 7 7-7" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </motion.button>
        </div>

        {/* Fields */}
        <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4 pt-5">
          <div className="divide-y divide-divider rounded-2xl bg-surface">
            <FieldRow
              icon={
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <path d="M4 9h13l-3-3M20 15H7l3 3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              }
              label={payee ? "" : "Payee"}
              chevron={false}
            >
              <input
                value={payee}
                onChange={(e) => setPayee(e.target.value)}
                aria-label="Payee"
                className="absolute inset-y-0 left-[72px] right-5 bg-transparent text-[17px] text-ink outline-none placeholder:text-muted"
              />
            </FieldRow>
            <FieldRow
              icon={
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <rect x="4" y="5" width="16" height="14" rx="2" stroke="currentColor" strokeWidth="1.8" />
                  <path d="M9 19v-4a3 3 0 0 1 6 0v4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
              }
              label="Category"
              value={
                !spending && categoryId === null && view
                  ? "Ready to Assign"
                  : category?.name ?? null
              }
              onClick={() => setPicker("category")}
            />
            <FieldRow
              icon={
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <rect x="2.5" y="6.5" width="19" height="11" rx="2" stroke="currentColor" strokeWidth="1.8" />
                  <circle cx="12" cy="12" r="2.6" stroke="currentColor" strokeWidth="1.8" />
                </svg>
              }
              label="Account"
              value={account?.name ?? null}
              onClick={() => setPicker("account")}
            />
            <FieldRow
              icon={
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <rect x="4" y="5" width="16" height="15" rx="2" stroke="currentColor" strokeWidth="1.8" />
                  <path d="M4 9.5h16M8.5 3v4M15.5 3v4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
              }
              label="Date"
              value={dateLabel(date)}
              chevron={false}
            >
              <input
                type="date"
                value={date}
                onChange={(e) => e.target.value && setDate(e.target.value)}
                aria-label="Date"
                className="absolute inset-0 opacity-0"
              />
            </FieldRow>
          </div>

          <div className="mt-4 divide-y divide-divider rounded-2xl bg-surface">
            <FieldRow
              icon={
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <path d="M4 8h16v11H4zM9 8l1.5-3h3L15 8" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
                  <circle cx="12" cy="13" r="3" stroke="currentColor" strokeWidth="1.8" />
                </svg>
              }
              label={memo ? "" : "Memo"}
              chevron={false}
            >
              <input
                value={memo}
                onChange={(e) => setMemo(e.target.value)}
                aria-label="Memo"
                className="absolute inset-y-0 left-[72px] right-5 bg-transparent text-[17px] text-ink outline-none placeholder:text-muted"
              />
            </FieldRow>
          </div>
        </div>

        {/* Numpad */}
        <div className="border-t border-divider bg-surface-2 pb-[max(env(safe-area-inset-bottom),8px)]">
          <Numpad
            onKey={(k) => {
              const final = calc.onKey(k);
              if (final !== null) save(final);
            }}
          />
        </div>
      </div>

      {/* Category picker */}
      <AnimatePresence>
        {picker === "category" && db && view && (
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 32, stiffness: 340 }}
            className="absolute inset-0 z-20 flex flex-col bg-surface-2"
          >
            <PickerHeader title="Choose Category" onBack={() => setPicker(null)} />
            <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-8">
              {!spending && (
                <button
                  type="button"
                  onClick={() => {
                    setCategoryId(null);
                    setPicker(null);
                  }}
                  className="mb-3 flex w-full items-center justify-between rounded-2xl bg-green px-5 py-4 text-[17px] font-semibold text-green-ink"
                >
                  Ready to Assign
                  <span className="tabular-nums">{fmt(view.readyToAssign)}</span>
                </button>
              )}
              {db.groups.map((g) => (
                <div key={g.id} className="mb-3">
                  <p className="px-2 pb-1.5 pt-2 text-[14px] font-bold text-muted">
                    {g.name}
                  </p>
                  <div className="divide-y divide-divider rounded-2xl bg-surface">
                    {db.categories
                      .filter((c) => c.group_id === g.id)
                      .map((c) => {
                        const cm = catMonth(view, c.id);
                        return (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => {
                              setCategoryId(c.id);
                              setPicker(null);
                            }}
                            className="flex w-full items-center justify-between gap-3 px-5 py-3.5 text-left"
                          >
                            <span className="min-w-0 truncate text-[17px] text-ink">
                              {c.name}
                            </span>
                            <span
                              className={`shrink-0 rounded-full px-3 py-1 text-[14px] font-bold tabular-nums ${PILL[availStatus(cm)]}`}
                            >
                              {fmt(cm.available)}
                            </span>
                          </button>
                        );
                      })}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {picker === "account" && (
          <motion.div
            key="accpicker"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 32, stiffness: 340 }}
            className="absolute inset-0 z-20 flex flex-col bg-surface-2"
          >
            <PickerHeader title="Choose Account" onBack={() => setPicker(null)} />
            <div className="min-h-0 flex-1 overflow-y-auto px-4">
              <div className="divide-y divide-divider rounded-2xl bg-surface">
                {openAccounts.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => {
                      setAccountId(a.id);
                      setPicker(null);
                    }}
                    className="flex w-full items-center justify-between px-5 py-4 text-left text-[17px] text-ink"
                  >
                    {a.name}
                    {a.id === account?.id && (
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" className="text-accent" aria-hidden>
                        <path d="m4.5 12.5 5 5 10-11" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Sheet>
  );
}

function PickerHeader({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <div className="flex items-center gap-3 px-4 py-4">
      <button
        type="button"
        onClick={onBack}
        aria-label="Back"
        className="flex h-10 w-10 items-center justify-center rounded-full border border-divider text-ink"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
          <path d="M15 5l-7 7 7 7" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <h2 className="text-[19px] font-bold">{title}</h2>
    </div>
  );
}
