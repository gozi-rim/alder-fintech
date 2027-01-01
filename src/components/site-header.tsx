"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { AlderLogo } from "./alder-logo";

const NAV_LINKS = [
  { href: "/#accounts", label: "Accounts" },
  { href: "/#cards", label: "Cards" },
  { href: "/#rates", label: "Rates" },
  { href: "/app", label: "Live App" },
];

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-canvas/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-5 md:px-8">
        <Link
          href="/"
          aria-label="Alder home"
          className="inline-flex min-h-[44px] items-center rounded-md"
        >
          <AlderLogo />
        </Link>

        <nav aria-label="Primary navigation" className="hidden items-center gap-7 md:flex">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-[14px] font-medium text-ink-secondary transition-colors duration-150 hover:text-ink"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-5 md:flex">
          <Link
            href="/sign-in"
            className="text-[14px] font-medium text-ink-secondary transition-colors duration-150 hover:text-ink"
          >
            Sign in
          </Link>
          <Link
            href="/open"
            className="inline-flex min-h-[40px] items-center rounded-full bg-accent px-5 text-[14px] font-medium text-accent-fg transition-colors duration-150 hover:bg-accent-hover active:scale-[0.98]"
          >
            Open an account
          </Link>
        </div>

        <button
          type="button"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((prev) => !prev)}
          className="inline-flex h-11 w-11 items-center justify-center rounded-full text-ink transition-colors hover:bg-band md:hidden"
        >
          {menuOpen ? <X className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" /> : <Menu className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />}
        </button>
      </div>

      {menuOpen && (
        <div className="fixed inset-x-0 top-16 z-50 h-[calc(100dvh-4rem)] border-t border-line bg-canvas px-5 py-6 md:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col divide-y divide-line">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="flex min-h-[52px] items-center text-[17px] font-medium text-ink"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/sign-in"
              onClick={() => setMenuOpen(false)}
              className="flex min-h-[52px] items-center text-[17px] font-medium text-ink-secondary"
            >
              Sign in
            </Link>
          </nav>
          <div className="mt-8">
            <Link
              href="/open"
              onClick={() => setMenuOpen(false)}
              className="flex min-h-[48px] w-full items-center justify-center rounded-full bg-accent px-6 text-[15px] font-medium text-accent-fg"
            >
              Open an account
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
