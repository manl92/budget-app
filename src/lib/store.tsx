"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { supabase } from "./supabase";
import { monthKey } from "./format";
import { computeMonth, type MonthView } from "./budget";
import type {
  Account,
  Assignment,
  Category,
  CategoryGroup,
  DB,
  Transaction,
} from "./types";

type Store = {
  db: DB | null;
  error: string | null;
  reload: () => Promise<void>;
  month: string;
  setMonth: (m: string) => void;
  view: MonthView | null;

  addTransaction: (t: Omit<Transaction, "id">) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  toggleCleared: (id: string) => Promise<void>;
  setAssignment: (categoryId: string, month: string, amount: number) => Promise<void>;

  addAccount: (name: string, startingBalance: number) => Promise<void>;

  addGroup: (name: string) => Promise<void>;
  renameGroup: (id: string, name: string) => Promise<void>;
  deleteGroup: (id: string) => Promise<void>;
  addCategory: (groupId: string, name: string) => Promise<void>;
  renameCategory: (id: string, name: string) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
  reorderCategories: (groupId: string, orderedIds: string[]) => Promise<void>;
  reorderAll: (
    groupUpdates: { id: string; sort_order: number }[],
    catUpdates: { id: string; group_id: string; sort_order: number }[]
  ) => Promise<void>;
};

const Ctx = createContext<Store | null>(null);

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error("useStore outside DataProvider");
  return s;
}

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [db, setDb] = useState<DB | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [month, setMonth] = useState(() => monthKey(new Date()));
  const dbRef = useRef(db);
  dbRef.current = db;

  const reload = useCallback(async () => {
    try {
      const [groups, categories, accounts, transactions, assignments] =
        await Promise.all([
          supabase.from("category_groups").select("*").order("sort_order"),
          supabase.from("categories").select("*").order("sort_order"),
          supabase.from("accounts").select("*").order("sort_order"),
          supabase
            .from("transactions")
            .select("*")
            .order("date", { ascending: false })
            .order("created_at", { ascending: false }),
          supabase.from("assignments").select("*"),
        ]);
      const firstError =
        groups.error ?? categories.error ?? accounts.error ??
        transactions.error ?? assignments.error;
      if (firstError) throw firstError;
      setDb({
        groups: groups.data as CategoryGroup[],
        categories: categories.data as Category[],
        accounts: accounts.data as Account[],
        transactions: transactions.data as Transaction[],
        assignments: assignments.data as Assignment[],
      });
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load");
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  /** Optimistically apply `patch`, run `remote`; on failure reload from server. */
  const mutate = useCallback(
    async (patch: (d: DB) => DB, remote: () => PromiseLike<{ error: unknown }>) => {
      const cur = dbRef.current;
      if (!cur) return;
      setDb(patch(cur));
      try {
        const { error } = await remote();
        if (error) throw error;
      } catch {
        await reload();
      }
    },
    [reload]
  );

  const addTransaction = useCallback(
    async (t: Omit<Transaction, "id">) => {
      const row: Transaction = { ...t, id: crypto.randomUUID() };
      await mutate(
        (d) => ({
          ...d,
          transactions: [row, ...d.transactions].sort((a, b) =>
            a.date < b.date ? 1 : -1
          ),
        }),
        () => supabase.from("transactions").insert(row)
      );
    },
    [mutate]
  );

  const deleteTransaction = useCallback(
    async (id: string) => {
      await mutate(
        (d) => ({ ...d, transactions: d.transactions.filter((t) => t.id !== id) }),
        () => supabase.from("transactions").delete().eq("id", id)
      );
    },
    [mutate]
  );

  const toggleCleared = useCallback(
    async (id: string) => {
      const t = dbRef.current?.transactions.find((x) => x.id === id);
      if (!t) return;
      const cleared = !t.cleared;
      await mutate(
        (d) => ({
          ...d,
          transactions: d.transactions.map((x) =>
            x.id === id ? { ...x, cleared } : x
          ),
        }),
        () => supabase.from("transactions").update({ cleared }).eq("id", id)
      );
    },
    [mutate]
  );

  const setAssignment = useCallback(
    async (categoryId: string, m: string, amount: number) => {
      const existing = dbRef.current?.assignments.find(
        (a) => a.category_id === categoryId && a.month === m
      );
      const row: Assignment = existing
        ? { ...existing, amount }
        : { id: crypto.randomUUID(), category_id: categoryId, month: m, amount };
      await mutate(
        (d) => ({
          ...d,
          assignments: existing
            ? d.assignments.map((a) => (a.id === existing.id ? row : a))
            : [...d.assignments, row],
        }),
        () =>
          supabase
            .from("assignments")
            .upsert(row, { onConflict: "category_id,month" })
      );
    },
    [mutate]
  );

  const addAccount = useCallback(
    async (name: string, startingBalance: number) => {
      const acc: Account = {
        id: crypto.randomUUID(),
        name,
        type: "cash",
        is_closed: false,
        sort_order: dbRef.current?.accounts.length ?? 0,
      };
      const txs: Transaction[] =
        startingBalance !== 0
          ? [
              {
                id: crypto.randomUUID(),
                account_id: acc.id,
                category_id: null,
                payee: "Starting Balance",
                memo: null,
                amount: startingBalance,
                date: new Date().toISOString().slice(0, 10),
                cleared: true,
              },
            ]
          : [];
      await mutate(
        (d) => ({
          ...d,
          accounts: [...d.accounts, acc],
          transactions: [...txs, ...d.transactions],
        }),
        async () => {
          const r1 = await supabase.from("accounts").insert(acc);
          if (r1.error) return r1;
          if (txs.length) return supabase.from("transactions").insert(txs);
          return r1;
        }
      );
    },
    [mutate]
  );

  const addGroup = useCallback(
    async (name: string) => {
      const g: CategoryGroup = {
        id: crypto.randomUUID(),
        name,
        sort_order: dbRef.current?.groups.length ?? 0,
      };
      await mutate(
        (d) => ({ ...d, groups: [...d.groups, g] }),
        () => supabase.from("category_groups").insert(g)
      );
    },
    [mutate]
  );

  const renameGroup = useCallback(
    async (id: string, name: string) => {
      await mutate(
        (d) => ({
          ...d,
          groups: d.groups.map((g) => (g.id === id ? { ...g, name } : g)),
        }),
        () => supabase.from("category_groups").update({ name }).eq("id", id)
      );
    },
    [mutate]
  );

  const deleteGroup = useCallback(
    async (id: string) => {
      await mutate(
        (d) => ({
          ...d,
          groups: d.groups.filter((g) => g.id !== id),
          categories: d.categories.filter((c) => c.group_id !== id),
        }),
        () => supabase.from("category_groups").delete().eq("id", id)
      );
    },
    [mutate]
  );

  const addCategory = useCallback(
    async (groupId: string, name: string) => {
      const cat: Category = {
        id: crypto.randomUUID(),
        group_id: groupId,
        name,
        sort_order:
          dbRef.current?.categories.filter((c) => c.group_id === groupId).length ?? 0,
        hidden: false,
      };
      await mutate(
        (d) => ({ ...d, categories: [...d.categories, cat] }),
        () => supabase.from("categories").insert(cat)
      );
    },
    [mutate]
  );

  const renameCategory = useCallback(
    async (id: string, name: string) => {
      await mutate(
        (d) => ({
          ...d,
          categories: d.categories.map((c) => (c.id === id ? { ...c, name } : c)),
        }),
        () => supabase.from("categories").update({ name }).eq("id", id)
      );
    },
    [mutate]
  );

  const deleteCategory = useCallback(
    async (id: string) => {
      await mutate(
        (d) => ({ ...d, categories: d.categories.filter((c) => c.id !== id) }),
        () => supabase.from("categories").delete().eq("id", id)
      );
    },
    [mutate]
  );

  const reorderCategories = useCallback(
    async (groupId: string, orderedIds: string[]) => {
      const pos = new Map(orderedIds.map((id, i) => [id, i]));
      await mutate(
        (d) => ({
          ...d,
          categories: d.categories
            .map((c) =>
              c.group_id === groupId && pos.has(c.id)
                ? { ...c, sort_order: pos.get(c.id)! }
                : c
            )
            .sort((a, b) => a.sort_order - b.sort_order),
        }),
        async () => {
          const updates = orderedIds.map((id, i) =>
            supabase.from("categories").update({ sort_order: i }).eq("id", id)
          );
          const results = await Promise.all(updates);
          return results.find((r) => r.error) ?? results[0];
        }
      );
    },
    [mutate]
  );

  const reorderAll = useCallback(
    async (
      groupUpdates: { id: string; sort_order: number }[],
      catUpdates: { id: string; group_id: string; sort_order: number }[]
    ) => {
      await mutate(
        (d) => ({
          ...d,
          groups: d.groups
            .map((g) => {
              const u = groupUpdates.find((x) => x.id === g.id);
              return u ? { ...g, sort_order: u.sort_order } : g;
            })
            .sort((a, b) => a.sort_order - b.sort_order),
          categories: d.categories
            .map((c) => {
              const u = catUpdates.find((x) => x.id === c.id);
              return u ? { ...c, group_id: u.group_id, sort_order: u.sort_order } : c;
            })
            .sort((a, b) => a.sort_order - b.sort_order),
        }),
        async () => {
          const ops = [
            ...groupUpdates.map((u) =>
              supabase.from("category_groups").update({ sort_order: u.sort_order }).eq("id", u.id)
            ),
            ...catUpdates.map((u) =>
              supabase
                .from("categories")
                .update({ sort_order: u.sort_order, group_id: u.group_id })
                .eq("id", u.id)
            ),
          ];
          const results = await Promise.all(ops);
          return results.find((r) => r.error) ?? results[0];
        }
      );
    },
    [mutate]
  );

  const view = useMemo(() => (db ? computeMonth(db, month) : null), [db, month]);

  const store: Store = useMemo(
    () => ({
      db,
      error,
      reload,
      month,
      setMonth,
      view,
      addTransaction,
      deleteTransaction,
      toggleCleared,
      setAssignment,
      addAccount,
      addGroup,
      renameGroup,
      deleteGroup,
      addCategory,
      renameCategory,
      deleteCategory,
      reorderCategories,
      reorderAll,
    }),
    [
      db, error, reload, month, view,
      addTransaction, deleteTransaction, toggleCleared, setAssignment,
      addAccount, addGroup, renameGroup, deleteGroup,
      addCategory, renameCategory, deleteCategory, reorderCategories, reorderAll,
    ]
  );

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}
