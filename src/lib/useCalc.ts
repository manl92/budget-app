"use client";

import { useCallback, useState } from "react";
import type { NumpadKey } from "@/components/Numpad";

type Op = "+" | "-" | "×" | "÷";

function evaluate(acc: number, op: Op, cur: number): number {
  switch (op) {
    case "+": return acc + cur;
    case "-": return acc - cur;
    case "×": return Math.round((acc * cur) / 100);
    case "÷": return cur === 0 ? acc : Math.round((acc / cur) * 100);
  }
}

/** YNAB-style amount entry: digits shift cents in from the right, with calculator ops. */
export function useCalc(initial = 0) {
  const [cents, setCents] = useState(initial);
  const [acc, setAcc] = useState<number | null>(null);
  const [op, setOp] = useState<Op | null>(null);

  const reset = useCallback((v = 0) => {
    setCents(v);
    setAcc(null);
    setOp(null);
  }, []);

  /** Returns the final value when `done` is pressed, otherwise null. */
  const onKey = useCallback(
    (k: NumpadKey): number | null => {
      if (k >= "0" && k <= "9") {
        setCents((c) => Math.min(c * 10 + Number(k), 99999999999));
        return null;
      }
      if (k === "back") {
        setCents((c) => Math.floor(c / 10));
        return null;
      }
      if (k === "×" || k === "÷" || k === "+" || k === "-") {
        setAcc((a) => (a !== null && op ? evaluate(a, op, cents) : cents));
        setOp(k);
        setCents(0);
        return null;
      }
      if (k === "=") {
        if (acc !== null && op) {
          setCents(Math.max(0, evaluate(acc, op, cents)));
          setAcc(null);
          setOp(null);
        }
        return null;
      }
      // done
      const final = acc !== null && op ? Math.max(0, evaluate(acc, op, cents)) : cents;
      return final;
    },
    [acc, op, cents]
  );

  return { cents, acc, op, onKey, reset };
}
