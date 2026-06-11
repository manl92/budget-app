"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, Reorder } from "motion/react";
import { useStore } from "@/lib/store";
import type { Category, CategoryGroup } from "@/lib/types";

export default function EditPlanPage() {
  const router = useRouter();
  const { db, addGroup, renameGroup, deleteGroup, addCategory, renameCategory, deleteCategory, reorderCategories } = useStore();
  const [newGroupOpen, setNewGroupOpen] = useState(false);

  if (!db) {
    return (
      <main className="px-4 pt-[max(env(safe-area-inset-top),12px)]">
        <div className="h-10 w-32 animate-pulse rounded-full bg-surface-2" />
      </main>
    );
  }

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
        Drag the handles to reorder. Tap a name to rename it.
      </p>

      {db.groups.map((g) => (
        <GroupEditor
          key={g.id}
          group={g}
          categories={db.categories.filter((c) => c.group_id === g.id)}
          onRenameGroup={(name) => renameGroup(g.id, name)}
          onDeleteGroup={() => deleteGroup(g.id)}
          onAddCategory={(name) => addCategory(g.id, name)}
          onRenameCategory={renameCategory}
          onDeleteCategory={deleteCategory}
          onReorder={(ids) => reorderCategories(g.id, ids)}
        />
      ))}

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

function GroupEditor({
  group,
  categories,
  onRenameGroup,
  onDeleteGroup,
  onAddCategory,
  onRenameCategory,
  onDeleteCategory,
  onReorder,
}: {
  group: CategoryGroup;
  categories: Category[];
  onRenameGroup: (name: string) => void;
  onDeleteGroup: () => void;
  onAddCategory: (name: string) => void;
  onRenameCategory: (id: string, name: string) => void;
  onDeleteCategory: (id: string) => void;
  onReorder: (ids: string[]) => void;
}) {
  const [order, setOrder] = useState(categories.map((c) => c.id));
  const [adding, setAdding] = useState(false);

  // keep local order in sync when categories are added/removed
  useEffect(() => {
    setOrder((prev) => {
      const ids = categories.map((c) => c.id);
      const kept = prev.filter((id) => ids.includes(id));
      const added = ids.filter((id) => !kept.includes(id));
      return [...kept, ...added];
    });
  }, [categories]);

  const byId = new Map(categories.map((c) => [c.id, c]));

  return (
    <section className="mb-6">
      <div className="flex items-center justify-between px-1 pb-2">
        <EditableName
          value={group.name}
          className="text-[18px] font-bold"
          onSave={onRenameGroup}
        />
        <DeleteButton label={`Delete group ${group.name}`} onConfirm={onDeleteGroup} />
      </div>

      <Reorder.Group
        axis="y"
        values={order}
        onReorder={setOrder}
        className="divide-y divide-divider overflow-hidden rounded-xl bg-surface"
      >
        <AnimatePresence initial={false}>
          {order.map((id) => {
            const cat = byId.get(id);
            if (!cat) return null;
            return (
              <Reorder.Item
                key={id}
                value={id}
                onDragEnd={() => onReorder(order)}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="flex items-center gap-3 bg-surface px-4 py-3"
              >
                <span className="cursor-grab touch-none text-muted" aria-label="Drag to reorder">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
                    <path d="M5 9h14M5 15h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                </span>
                <EditableName
                  value={cat.name}
                  className="min-w-0 flex-1 text-[17px]"
                  onSave={(name) => onRenameCategory(id, name)}
                />
                <DeleteButton
                  label={`Delete category ${cat.name}`}
                  onConfirm={() => onDeleteCategory(id)}
                />
              </Reorder.Item>
            );
          })}
        </AnimatePresence>
      </Reorder.Group>

      {adding ? (
        <InlineNameInput
          placeholder="Category name"
          onSubmit={(name) => {
            if (name) onAddCategory(name);
            setAdding(false);
          }}
        />
      ) : (
        <button
          type="button"
          onClick={() => setAdding(true)}
          className="mt-2 flex items-center gap-2 px-2 py-1.5 text-[15px] font-semibold text-accent"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
            <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          </svg>
          Add Category
        </button>
      )}
    </section>
  );
}

/** Tap to edit a name inline; saves on blur or Enter. */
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
        onClick={() => {
          setDraft(value);
          setEditing(true);
        }}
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

/** Two-tap delete: first tap arms ("Delete?"), second confirms; disarms after 2.5s. */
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
      className="mt-2 w-full rounded-xl bg-surface px-4 py-3 text-[17px] text-ink outline-none ring-1 ring-accent placeholder:text-muted"
    />
  );
}
