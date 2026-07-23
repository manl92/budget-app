"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, Reorder } from "motion/react";
import { useStore } from "@/lib/store";
import type { Category, CategoryGroup } from "@/lib/types";

type FlatKey = string; // `g:${groupId}` | `c:${catId}`

function buildFlat(groups: CategoryGroup[], categories: Category[]): FlatKey[] {
  const result: FlatKey[] = [];
  const sorted = [...groups].sort((a, b) => a.sort_order - b.sort_order);
  for (const g of sorted) {
    result.push(`g:${g.id}`);
    for (const c of [...categories]
      .filter((c) => c.group_id === g.id)
      .sort((a, b) => a.sort_order - b.sort_order)) {
      result.push(`c:${c.id}`);
    }
  }
  return result;
}

function derivePersist(flatOrder: FlatKey[], fallbackGroupId: string) {
  const groupUpdates: { id: string; sort_order: number }[] = [];
  const catUpdates: { id: string; group_id: string; sort_order: number }[] = [];
  let currentGroupId = fallbackGroupId;
  let groupIdx = 0;
  let catIdx = 0;
  for (const key of flatOrder) {
    if (key.startsWith("g:")) {
      const id = key.slice(2);
      groupUpdates.push({ id, sort_order: groupIdx++ });
      currentGroupId = id;
      catIdx = 0;
    } else {
      const id = key.slice(2);
      catUpdates.push({ id, group_id: currentGroupId, sort_order: catIdx++ });
    }
  }
  return { groupUpdates, catUpdates };
}

export default function EditPlanPage() {
  const router = useRouter();
  const {
    db,
    addGroup, renameGroup, deleteGroup,
    addCategory, renameCategory, deleteCategory,
    reorderAll,
  } = useStore();

  const [flatOrder, setFlatOrder] = useState<FlatKey[]>(() =>
    db ? buildFlat(db.groups, db.categories) : []
  );
  const flatOrderRef = useRef(flatOrder);
  flatOrderRef.current = flatOrder;
  const isDraggingRef = useRef(false);

  const [addingToGroup, setAddingToGroup] = useState<string | null>(null);
  const [newGroupOpen, setNewGroupOpen] = useState(false);

  useEffect(() => {
    if (db && !isDraggingRef.current) {
      setFlatOrder(buildFlat(db.groups, db.categories));
    }
  }, [db]);

  const handleDragEnd = useCallback(() => {
    isDraggingRef.current = false;
    const firstGroup = flatOrderRef.current.find((k) => k.startsWith("g:"));
    const fallback = firstGroup ? firstGroup.slice(2) : "";
    const { groupUpdates, catUpdates } = derivePersist(flatOrderRef.current, fallback);
    reorderAll(groupUpdates, catUpdates);
  }, [reorderAll]);

  if (!db) {
    return (
      <main className="px-4 pt-[max(env(safe-area-inset-top),12px)]">
        <div className="h-10 w-32 animate-pulse rounded-full bg-surface-2" />
      </main>
    );
  }

  const groupMap = new Map(db.groups.map((g) => [g.id, g]));
  const catMap = new Map(db.categories.map((c) => [c.id, c]));

  return (
    <main className="px-4 pb-16 pt-[max(env(safe-area-inset-top),12px)]">
      <div className="mb-2 flex items-center gap-3 py-2">
        <button
          type="button"
          onClick={() => router.back()}
          aria-label="Back to plan"
          className="flex h-11 w-11 items-center justify-center rounded-full bg-surface-2 text-ink"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
            <path d="M15 5l-7 7 7 7" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <h1 className="text-[24px] font-extrabold tracking-tight">Edit Plan</h1>
      </div>
      <p className="mb-5 px-1 text-[14px] text-muted">
        Drag to reorder — categories can move between groups. Tap a name to rename.
      </p>

      <Reorder.Group
        axis="y"
        values={flatOrder}
        onReorder={setFlatOrder}
        className="mb-4"
      >
        <AnimatePresence initial={false}>
          {flatOrder.map((key, i) => {
            if (key.startsWith("g:")) {
              const g = groupMap.get(key.slice(2));
              if (!g) return null;
              return (
                <Reorder.Item
                  key={key}
                  value={key}
                  onDragStart={() => { isDraggingRef.current = true; }}
                  onDragEnd={handleDragEnd}
                  className={`overflow-hidden rounded-xl bg-surface-2 ${i > 0 ? "mt-3" : ""}`}
                  style={{ marginBottom: "2px" }}
                >
                  <div className="flex items-center gap-3 px-4 py-3.5">
                    <span className="cursor-grab touch-none text-muted" aria-label="Drag group">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
                        <circle cx="9" cy="7"  r="1.4" fill="currentColor" />
                        <circle cx="15" cy="7"  r="1.4" fill="currentColor" />
                        <circle cx="9" cy="12" r="1.4" fill="currentColor" />
                        <circle cx="15" cy="12" r="1.4" fill="currentColor" />
                        <circle cx="9" cy="17" r="1.4" fill="currentColor" />
                        <circle cx="15" cy="17" r="1.4" fill="currentColor" />
                      </svg>
                    </span>
                    <EditableName
                      value={g.name}
                      className="min-w-0 flex-1 text-[18px] font-bold"
                      onSave={(name) => renameGroup(g.id, name)}
                    />
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); setAddingToGroup(g.id); }}
                      aria-label={`Add category to ${g.name}`}
                      className="flex h-8 w-8 items-center justify-center rounded-full text-accent"
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
                        <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                      </svg>
                    </button>
                    <DeleteButton label={`Delete group ${g.name}`} onConfirm={() => deleteGroup(g.id)} />
                  </div>
                </Reorder.Item>
              );
            } else {
              const c = catMap.get(key.slice(2));
              if (!c) return null;
              return (
                <Reorder.Item
                  key={key}
                  value={key}
                  onDragStart={() => { isDraggingRef.current = true; }}
                  onDragEnd={handleDragEnd}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="ml-4 overflow-hidden rounded-xl bg-surface"
                  style={{ marginBottom: "2px" }}
                >
                  <div className="flex items-center gap-3 px-4 py-3">
                    <span className="cursor-grab touch-none text-muted" aria-label="Drag to reorder">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
                        <path d="M5 9h14M5 15h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                      </svg>
                    </span>
                    <EditableName
                      value={c.name}
                      className="min-w-0 flex-1 text-[17px]"
                      onSave={(name) => renameCategory(c.id, name)}
                    />
                    <DeleteButton
                      label={`Delete category ${c.name}`}
                      onConfirm={() => deleteCategory(c.id)}
                    />
                  </div>
                </Reorder.Item>
              );
            }
          })}
        </AnimatePresence>
      </Reorder.Group>

      {/* Add category input */}
      <AnimatePresence>
        {addingToGroup && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.15 }}
            className="mb-4"
          >
            <p className="mb-1.5 px-2 text-[13px] text-muted">
              Add to:{" "}
              <span className="font-semibold text-ink">
                {groupMap.get(addingToGroup)?.name}
              </span>
            </p>
            <InlineNameInput
              placeholder="Category name"
              onSubmit={(name) => {
                if (name) addCategory(addingToGroup, name);
                setAddingToGroup(null);
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add group */}
      {newGroupOpen ? (
        <InlineNameInput
          placeholder="Group name"
          onSubmit={(name) => {
            if (name) addGroup(name);
            setNewGroupOpen(false);
          }}
        />
      ) : (
        <button
          type="button"
          onClick={() => setNewGroupOpen(true)}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-surface-2 py-3.5 text-[17px] font-semibold text-accent"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
            <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          Add Group
        </button>
      )}
    </main>
  );
}

function EditableName({
  value,
  className,
  onSave,
}: {
  value: string;
  className?: string;
  onSave: (name: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);

  if (!editing) {
    return (
      <button
        type="button"
        onClick={() => { setDraft(value); setEditing(true); }}
        className={`truncate text-left ${className ?? ""}`}
      >
        {value}
      </button>
    );
  }
  const commit = () => {
    const name = draft.trim();
    if (name && name !== value) onSave(name);
    setEditing(false);
  };
  return (
    <input
      autoFocus
      value={draft}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => e.key === "Enter" && commit()}
      className={`rounded-lg bg-surface-2 px-2 py-1 outline-none ring-1 ring-accent ${className ?? ""}`}
    />
  );
}

function DeleteButton({ label, onConfirm }: { label: string; onConfirm: () => void }) {
  const [armed, setArmed] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  return (
    <motion.button
      type="button"
      aria-label={armed ? `Confirm: ${label}` : label}
      layout
      onClick={() => {
        if (armed) {
          onConfirm();
          setArmed(false);
        } else {
          setArmed(true);
          timer.current = setTimeout(() => setArmed(false), 2500);
        }
      }}
      className={`flex h-9 shrink-0 items-center justify-center rounded-full transition-colors ${
        armed ? "bg-red px-3 text-[14px] font-bold text-ink" : "w-9 text-muted"
      }`}
    >
      {armed ? (
        "Delete?"
      ) : (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
          <path d="M5 7h14m-9-3h4M8 7l.7 12.2A2 2 0 0 0 10.7 21h2.6a2 2 0 0 0 2-1.8L16 7m-6 4v6m4-6v6"
            stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </motion.button>
  );
}

function InlineNameInput({
  placeholder,
  onSubmit,
}: {
  placeholder: string;
  onSubmit: (name: string) => void;
}) {
  const [draft, setDraft] = useState("");
  return (
    <input
      autoFocus
      value={draft}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={() => onSubmit(draft.trim())}
      onKeyDown={(e) => e.key === "Enter" && onSubmit(draft.trim())}
      placeholder={placeholder}
      aria-label={placeholder}
      className="w-full rounded-xl bg-surface px-4 py-3 text-[17px] text-ink outline-none ring-1 ring-accent placeholder:text-muted"
    />
  );
}
