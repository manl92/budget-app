"use client";

import { useEffect, useRef, useState } from "react";
import { animate, useReducedMotion } from "motion/react";
import { fmt } from "@/lib/format";

/** Animated currency amount: counts from the previous value to the new one. */
export function CountUp({
  cents,
  className,
}: {
  cents: number;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const [display, setDisplay] = useState(cents);
  const prev = useRef(cents);

  useEffect(() => {
    if (prev.current === cents) return;
    if (reduced) {
      prev.current = cents;
      setDisplay(cents);
      return;
    }
    const controls = animate(prev.current, cents, {
      duration: 0.6,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => setDisplay(Math.round(v)),
    });
    prev.current = cents;
    return () => controls.stop();
  }, [cents, reduced]);

  return <span className={`tabular-nums ${className ?? ""}`}>{fmt(display)}</span>;
}
