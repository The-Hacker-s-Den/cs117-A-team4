"use client";

import Link from "next/link";
import { toast } from "react-toastify";

export function CirqleMark() {
  return (
    <span aria-hidden="true" className="relative block h-8 w-8 shrink-0">
      <i className="absolute left-[9px] top-0 h-[18px] w-[18px] rounded-full border border-current" />
      <i className="absolute left-0 top-[11px] h-[18px] w-[18px] rounded-full border border-current" />
      <i className="absolute left-[18px] top-[11px] h-[18px] w-[18px] rounded-full border border-current" />
    </span>
  );
}

function NavIcon({ kind }: { kind: "home" | "groups" | "plus" | "user" | "logout" }) {
  const paths = {
    home: (
      <>
        <path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />
        <path d="M9 21v-6h6v6" />
      </>
    ),
    groups: (
      <>
        <circle cx="9" cy="8" r="3" />
        <circle cx="17" cy="9" r="2.5" />
        <path d="M3 20v-1a6 6 0 0 1 12 0v1M16 15a5 5 0 0 1 5 5" />
      </>
    ),
    plus: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 8v8M8 12h8" />
      </>
    ),
    user: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21a8 8 0 0 1 16 0" />
      </>
    ),
    logout: (
      <>
        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
        <path d="m16 17 5-5-5-5" />
        <path d="M21 12H9" />
      </>
    ),
  };
  return (
    <svg
      aria-hidden="true"
      className="h-5 w-5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.7"
      viewBox="0 0 24 24"
    >
      {paths[kind]}
    </svg>
  );
}

interface AppSidebarProps {
  activePath?: "/dashboard" | "/group" | "/group/create" | "/profile" | "/";
}

export function AppSidebar({ activePath = "/dashboard" }: AppSidebarProps) {
  async function signOut() {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      window.location.assign("/login");
    } catch {
      toast.error("Unable to sign out. Please try again.");
    }
  }

  const navItems: Array<{
    href: string;
    label: string;
    icon: "home" | "groups" | "plus" | "user";
    match: string;
  }> = [
    { href: "/dashboard", label: "Dashboard", icon: "home", match: "/dashboard" },
    { href: "/group", label: "Recommended", icon: "groups", match: "/group" },
    { href: "/group/create", label: "Create group", icon: "plus", match: "/group/create" },
    { href: "/profile", label: "Profile", icon: "user", match: "/profile" },
  ];

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-white/95 px-4 backdrop-blur lg:hidden">
        <Link className="flex items-center gap-2 text-ink no-underline" href="/dashboard">
          <CirqleMark />
          <span className="font-display text-xl font-semibold">cirqle</span>
        </Link>
        <nav aria-label="Mobile navigation" className="flex items-center gap-2 text-xs font-semibold">
          {navItems.map((item) => {
            const active = activePath === item.match;
            return (
              <Link
                className={`rounded-lg px-2.5 py-1.5 no-underline ${
                  active ? "bg-ink text-white" : "text-muted hover:text-ink"
                }`}
                href={item.href}
                key={item.href}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>
      <aside className="sticky top-0 hidden h-screen w-[252px] shrink-0 flex-col border-r border-line bg-white px-5 py-7 lg:flex">
      <Link className="mb-11 flex items-center gap-3 px-2 text-ink no-underline" href="/dashboard">
        <CirqleMark />
        <span className="font-display text-[27px] font-semibold tracking-tight">cirqle</span>
      </Link>
      <p className="px-3 pb-3 text-[10px] font-bold tracking-[.18em] text-muted">STUDY SPACE</p>
      <nav aria-label="Main navigation" className="grid gap-1">
        {navItems.map((item) => {
          const active = activePath === item.match;
          return (
            <Link
              aria-current={active ? "page" : undefined}
              className={`flex h-12 items-center gap-3 rounded-xl px-3 text-sm no-underline transition ${
                active
                  ? "bg-ink font-semibold text-white shadow-sm"
                  : "font-medium text-muted hover:bg-slate-50 hover:text-ink"
              }`}
              href={item.href}
              key={item.href}
            >
              <NavIcon kind={item.icon} />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto rounded-2xl bg-[#f4f6fa] p-4">
        <p className="font-display text-lg text-ink">A better way to study</p>
        <p className="mt-1 text-xs leading-5 text-muted">
          Find people nearby who are learning the same things.
        </p>
      </div>
      <button
        className="mt-4 flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium text-muted transition hover:bg-slate-50 hover:text-ink"
        onClick={signOut}
        type="button"
      >
        <NavIcon kind="logout" /> Sign out
      </button>
    </aside>
    </>
  );
}
