"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ICONS: Record<string, React.ReactNode> = {
  home: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M4 11.5 12 4l8 7.5M6 10v9a1 1 0 0 0 1 1h3v-5.5h4V20h3a1 1 0 0 0 1-1v-9"
        stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
      />
    </svg>
  ),
  plan: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="3.5" y="4.5" width="17" height="15" rx="2.5" stroke="currentColor" strokeWidth="1.8" />
      <path d="M9 19.5v-5a3 3 0 0 1 6 0v5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  ),
  spending: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="2.5" y="6.5" width="19" height="11" rx="2" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="2.6" stroke="currentColor" strokeWidth="1.8" />
      <path d="M5.5 9.5h.01M18.5 14.5h.01" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  ),
  accounts: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="m12 3.5 8.5 4.5H3.5L12 3.5Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M5 8v8.5M9.7 8v8.5M14.3 8v8.5M19 8v8.5M3.5 16.5h17M2.5 19.5h19"
        stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  ),
  reflect: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M5 20V12M10 20V6M15 20v-6M20 20V9"
        stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  ),
};

const TABS = [
  { href: "/", key: "home", label: "Home" },
  { href: "/plan", key: "plan", label: "Plan" },
  { href: "/spending", key: "spending", label: "Spending" },
  { href: "/accounts", key: "accounts", label: "Accounts" },
  { href: "/reflect", key: "reflect", label: "Reflect" },
];

export function TabBar() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-3 bottom-0 pb-[max(env(safe-area-inset-bottom),10px)]"
      style={{ zIndex: "var(--z-tabbar)" }}
    >
      <div className="mx-auto flex max-w-[430px] items-stretch justify-between rounded-full border border-divider bg-surface/85 px-2 py-1.5 shadow-[0_8px_24px_rgba(0,0,0,0.45)] backdrop-blur-xl">
        {TABS.map((t) => {
          const active =
            t.href === "/" ? pathname === "/" : pathname.startsWith(t.href);
          return (
            <Link
              key={t.key}
              href={t.href}
              aria-current={active ? "page" : undefined}
              className={`flex min-w-[64px] flex-col items-center gap-0.5 rounded-full px-2 py-1.5 transition-colors duration-150 ${
                active ? "bg-surface-3 text-accent" : "text-muted"
              }`}
            >
              {ICONS[t.key]}
              <span className="text-[11px] font-medium">{t.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
