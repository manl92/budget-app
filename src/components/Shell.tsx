"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { DataProvider, useStore } from "@/lib/store";
import { TabBar } from "./TabBar";
import { Fab } from "./Fab";
import { AddTransactionSheet } from "./AddTransactionSheet";
import { SWRegister } from "./SWRegister";

function Chrome({ children }: { children: React.ReactNode }) {
  const [txOpen, setTxOpen] = useState(false);
  const pathname = usePathname();
  const { db, error, reload } = useStore();
  const hideChrome = pathname.startsWith("/plan/edit");

  return (
    <div className="mx-auto min-h-dvh max-w-[430px]">
      {error && (
        <div className="fixed inset-x-4 top-4 z-[80] flex items-center justify-between rounded-2xl bg-red px-4 py-3 text-[15px] font-medium text-ink">
          Connection lost
          <button type="button" onClick={reload} className="font-bold underline">
            Retry
          </button>
        </div>
      )}
      {children}
      {!hideChrome && (
        <>
          {db && <Fab onClick={() => setTxOpen(true)} />}
          <TabBar />
          <AddTransactionSheet open={txOpen} onClose={() => setTxOpen(false)} />
        </>
      )}
    </div>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <DataProvider>
      <SWRegister />
      <Chrome>{children}</Chrome>
    </DataProvider>
  );
}
