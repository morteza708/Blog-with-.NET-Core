"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { btnPrimary, btnSecondary, btnGhost } from "@/lib/ui";

const links = [
  { href: "/", label: "خانه" },
  { href: "/posts", label: "نوشته‌ها" },
];

export function Header() {
  const pathname = usePathname();
  const { session, ready, logout } = useAuth();
  const [open, setOpen] = useState(false);

  const itemClass = (href: string) => {
    const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
    return `rounded-full px-3 py-1.5 text-sm transition ${
      active ? "bg-gold/15 text-gold" : "text-paper/80 hover:bg-white/5 hover:text-gold"
    }`;
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/5 bg-ink/75 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6 md:px-12">
        <Link href="/" className="flex min-w-0 items-center gap-2" onClick={() => setOpen(false)}>
          <span className="text-xl font-bold tracking-tight text-paper sm:text-2xl">دفتر</span>
          <span className="hidden text-[10px] tracking-[0.28em] text-gold sm:inline">JOURNAL</span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className={itemClass(link.href)}>
              {link.label}
            </Link>
          ))}
          {session && (
            <>
              <Link href="/mine" className={itemClass("/mine")}>
                نوشته‌های من
              </Link>
              <Link href="/write" className={itemClass("/write")}>
                نوشتن
              </Link>
            </>
          )}
        </nav>

        <div className="hidden items-center gap-3 text-sm md:flex">
          {!ready ? (
            <span className="h-8 w-24" />
          ) : session ? (
            <>
              <span className="max-w-28 truncate text-mute">{session.displayName}</span>
              {session.role === "Admin" && (
                <span className="rounded-full bg-gold/15 px-2 py-0.5 text-xs text-gold">ادمین</span>
              )}
              <button type="button" onClick={logout} className={btnGhost}>
                خروج
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className={btnGhost}>
                ورود
              </Link>
              <Link href="/register" className={btnPrimary}>
                عضویت
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-elevated text-paper ring-1 ring-white/10 md:hidden"
          aria-label={open ? "بستن منو" : "باز کردن منو"}
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          ) : (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          )}
        </button>
      </div>

      {open && (
        <div className="px-4 pb-4 md:hidden">
          <nav className="flex flex-col gap-1 rounded-3xl bg-surface p-3 shadow-card ring-1 ring-white/5">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`${itemClass(link.href)} px-4 py-3`}
                onClick={() => setOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            {session && (
              <>
                <Link
                  href="/mine"
                  className={`${itemClass("/mine")} px-4 py-3`}
                  onClick={() => setOpen(false)}
                >
                  نوشته‌های من
                </Link>
                <Link
                  href="/write"
                  className={`${itemClass("/write")} px-4 py-3`}
                  onClick={() => setOpen(false)}
                >
                  نوشتن
                </Link>
              </>
            )}
            <div className="mt-2 border-t border-white/5 pt-3">
              {session ? (
                <button
                  type="button"
                  className="w-full rounded-2xl px-4 py-3 text-right text-gold"
                  onClick={() => {
                    logout();
                    setOpen(false);
                  }}
                >
                  خروج از حساب {session.displayName}
                </button>
              ) : (
                <div className="flex flex-col gap-2">
                  <Link
                    href="/login"
                    className={`${btnSecondary} w-full`}
                    onClick={() => setOpen(false)}
                  >
                    ورود
                  </Link>
                  <Link
                    href="/register"
                    className={`${btnPrimary} w-full`}
                    onClick={() => setOpen(false)}
                  >
                    عضویت
                  </Link>
                </div>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
