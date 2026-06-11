"use client";

import { useEffect } from "react";
import { Sheet } from "./Sheet";
import { Numpad } from "./Numpad";
import { CountUp } from "./CountUp";
import { useCalc } from "@/lib/useCalc";
import { useStore } from "@/lib/store";
import { fmt, monthLabel } from "@/lib/format";
import { catMonth } from "@/lib/budget";
import type { Category } from "@/lib/types";

/** Inline numpad sheet for assigning money to a category for the current month. */
export function AssignSheet({
  category,
  onClose,
}: {
  category: Category | null;
  onClose: () => void;
}) {
  const { view, month, setAssignment } = useStore();
  const calc = useCalc();
  const cm = category && view ? catMonth(view, category.id) : null;

  // preload current assigned amount when a category is selected
  useEffect(() => {
    if (category && cm) calc.reset(cm.assigned);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category?.id]);

  const availableAfter =
    cm !== null ? cm.available - cm.assigned + calc.cents : 0;

  return (
    <Sheet open={category !== null} onClose={onClose}>
      {category && cm && (
        <div className="pb-[max(env(safe-area-inset-bottom),8px)]">
          <div className="mx-auto mt-2.5 h-1.5 w-12 rounded-full bg-surface-3" />
          <div className="px-6 pt-5 text-center">
            <h2 className="truncate text-[19px] font-bold">{category.name}</h2>
            <p className="mt-0.5 text-[14px] text-muted">
              Assigned in {monthLabel(month)} · Available after:{" "}
              <CountUp cents={availableAfter} className="font-semibold text-ink" />
            </p>
            <div className="mt-4 flex items-baseline justify-center text-[44px] font-bold tabular-nums text-ink">
              {calc.op && calc.acc !== null && (
                <span className="mr-2 text-[15px] font-normal text-muted">
                  {fmt(calc.acc)} {calc.op}
                </span>
              )}
              {fmt(calc.cents)}
            </div>
          </div>
          <Numpad
            onKey={(k) => {
              const final = calc.onKey(k);
              if (final !== null) {
                setAssignment(category.id, month, final);
                onClose();
              }
            }}
          />
        </div>
      )}
    </Sheet>
  );
}
