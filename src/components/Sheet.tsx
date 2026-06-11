"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";

const spring = { type: "spring" as const, damping: 32, stiffness: 340 };

/**
 * Bottom sheet with spring slide-up and drag-to-dismiss.
 * `full` covers nearly the whole screen (Add Transaction); otherwise auto height.
 */
export function Sheet({
  open,
  onClose,
  full = false,
  children,
}: {
  open: boolean;
  onClose: () => void;
  full?: boolean;
  children: React.ReactNode;
}) {
  const reduced = useReducedMotion();
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="backdrop"
            className="fixed inset-0 bg-black/60"
            style={{ zIndex: "var(--z-backdrop)" }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
          />
          <motion.div
            key="sheet"
            role="dialog"
            aria-modal="true"
            className={`fixed inset-x-0 bottom-0 flex flex-col overflow-hidden rounded-t-[20px] bg-surface-2 ${
              full ? "top-3" : "max-h-[92dvh]"
            }`}
            style={{ zIndex: "var(--z-sheet)" }}
            initial={reduced ? { opacity: 0 } : { y: "100%" }}
            animate={reduced ? { opacity: 1 } : { y: 0 }}
            exit={reduced ? { opacity: 0 } : { y: "100%" }}
            transition={reduced ? { duration: 0.15 } : spring}
            drag={reduced ? false : "y"}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.5 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 120 || info.velocity.y > 800) onClose();
            }}
          >
            {children}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
