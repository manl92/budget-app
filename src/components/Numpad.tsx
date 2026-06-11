"use client";

import { motion } from "motion/react";

export type NumpadKey =
  | "0" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9"
  | "×" | "÷" | "+" | "-" | "=" | "back" | "done";

const ROWS: { key: NumpadKey; label: React.ReactNode; op?: boolean }[][] = [
  [
    { key: "7", label: "7" },
    { key: "8", label: "8" },
    { key: "9", label: "9" },
    { key: "×", label: "×", op: true },
    { key: "÷", label: "÷", op: true },
  ],
  [
    { key: "4", label: "4" },
    { key: "5", label: "5" },
    { key: "6", label: "6" },
    { key: "+", label: "+", op: true },
    { key: "-", label: "−", op: true },
  ],
  [
    { key: "1", label: "1" },
    { key: "2", label: "2" },
    { key: "3", label: "3" },
    { key: "=", label: "=", op: true },
  ],
  [
    { key: "0", label: "0" },
    {
      key: "back",
      label: (
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden>
          <path
            d="M8.4 5h11.1a1.5 1.5 0 0 1 1.5 1.5v11a1.5 1.5 0 0 1-1.5 1.5H8.4a1.5 1.5 0 0 1-1.15-.54L3 12l4.25-6.46A1.5 1.5 0 0 1 8.4 5Z"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path d="m11.5 9.5 5 5m0-5-5 5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      ),
      op: true,
    },
    { key: "done", label: "done" },
  ],
];

/** Calculator numpad matching the YNAB add-transaction sheet. */
export function Numpad({
  onKey,
  calculator = true,
}: {
  onKey: (k: NumpadKey) => void;
  calculator?: boolean;
}) {
  return (
    <div className="grid grid-cols-5 gap-y-1 px-4 pb-2 pt-3 select-none">
      {ROWS.flat()
        .filter((k) => calculator || !["×", "÷", "+", "-", "="].includes(k.key))
        .map((k) => (
          <motion.button
            key={k.key}
            type="button"
            aria-label={k.key === "back" ? "Delete digit" : k.key === "done" ? "Done" : String(k.key)}
            whileTap={{ scale: 0.88 }}
            transition={{ type: "spring", damping: 18, stiffness: 500 }}
            onClick={() => onKey(k.key)}
            className={[
              "flex h-[58px] items-center justify-center text-[26px] font-medium",
              k.key === "=" ? "col-start-4 col-span-2" : "",
              k.key === "0" ? "col-start-2" : "",
              k.key === "done"
                ? "col-start-4 col-span-2 mx-1 my-1 h-[50px] self-center rounded-full bg-accent text-[19px] font-semibold text-bg"
                : k.op
                  ? "text-accent"
                  : "text-ink",
            ].join(" ")}
          >
            {k.label}
          </motion.button>
        ))}
    </div>
  );
}
