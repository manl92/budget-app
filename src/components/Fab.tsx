"use client";

import { motion, useReducedMotion } from "motion/react";

/** Floating "+ Transaction" pill above the tab bar. */
export function Fab({ onClick }: { onClick: () => void }) {
  const reduced = useReducedMotion();
  return (
    <motion.button
      type="button"
      onClick={onClick}
      initial={reduced ? false : { scale: 0.6, opacity: 0, y: 12 }}
      animate={{ scale: 1, opacity: 1, y: 0 }}
      transition={{ type: "spring", damping: 14, stiffness: 260, delay: 0.15 }}
      whileTap={{ scale: 0.93 }}
      className="fixed right-4 bottom-[calc(max(env(safe-area-inset-bottom),10px)+76px)] flex items-center gap-2 rounded-full border border-divider bg-surface-2/90 py-3.5 pl-5 pr-6 text-[19px] font-medium text-ink shadow-[0_10px_28px_rgba(0,0,0,0.5)] backdrop-blur-xl"
      style={{ zIndex: "var(--z-fab)" }}
    >
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
        <path d="M12 4v16M4 12h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
      Transaction
    </motion.button>
  );
}
