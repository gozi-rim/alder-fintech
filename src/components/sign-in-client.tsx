"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, KeyRound } from "lucide-react";
import { AlderLogo } from "./alder-logo";

const HIGHLIGHTS = [
  {
    title: "Four currencies, one clean balance view",
    detail: "Switch between USD, GBP, EUR, and NGN ledgers without opening separate banking apps.",
  },
  {
    title: "Pockets separated from daily spending",
    detail: "Keep housing reserves and tax funds out of reach of your everyday contactless card.",
  },
  {
    title: "Numberless cards with instant controls",
    detail: "Freeze misplaced cards, pause online checkouts, or adjust monthly limits in real time.",
  },
];

export function SignInClient() {
  const router = useRouter();
  const [email, setEmail] = useState("tunde@example.com");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;
    const interval = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HIGHLIGHTS.length);
    }, 5200);
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes("@")) {
      setNotice("Enter a valid email address to continue.");
      return;
    }
    setNotice(null);
    router.push("/app");
  };

  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-2">
      {/* Left crisp white form panel */}
      <div className="flex flex-col justify-between bg-surface px-6 py-8 sm:px-12 lg:px-16">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center gap-1.5 text-[14px] font-medium text-ink-secondary hover:text-ink"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
            <span>Back to home</span>
          </Link>
          <AlderLogo size="sm" />
        </div>

        <div className="mx-auto w-full max-w-[400px] py-12">
          <h1 className="font-display text-[clamp(1.85rem,1.5rem+1vw,2.35rem)] font-semibold leading-[1.1] tracking-[-0.03em] text-ink">
            Sign in to Alder
          </h1>
          <p className="mt-2.5 text-[15px] text-ink-secondary">
            Access your personal balances, Savings Pockets, and card controls.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            {notice && (
              <div role="alert" className="rounded-[10px] border border-critical/40 bg-canvas px-3.5 py-2.5 text-[13px] text-critical">
                {notice}
              </div>
            )}

            <div>
              <label htmlFor="signin-email" className="block text-[13px] font-medium text-ink-secondary">
                Email address
              </label>
              <input
                id="signin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                className="mt-1.5 min-h-[48px] w-full rounded-[10px] border border-line-strong bg-canvas px-3.5 text-[16px] text-ink"
              />
            </div>

            <div>
              <label htmlFor="signin-password" className="block text-[13px] font-medium text-ink-secondary">
                Password
              </label>
              <div className="relative mt-1.5">
                <input
                  id="signin-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  className="min-h-[48px] w-full rounded-[10px] border border-line-strong bg-canvas pl-3.5 pr-12 text-[16px] text-ink"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-1.5 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-ink-secondary hover:bg-band hover:text-ink cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="min-h-[48px] w-full rounded-full bg-accent text-[15px] font-medium text-accent-fg transition-colors hover:bg-accent-hover active:scale-[0.99] cursor-pointer"
            >
              Sign in
            </button>
          </form>

          <div className="mt-5 space-y-3 border-t border-line pt-5">
            <button
              type="button"
              onClick={() => router.push("/app")}
              className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full border border-line-strong bg-canvas text-[14px] font-medium text-ink transition-colors hover:bg-band cursor-pointer"
            >
              <KeyRound className="h-4 w-4 text-accent" strokeWidth={1.6} aria-hidden="true" />
              <span>Continue to live demo workspace</span>
            </button>
            <p className="text-center text-[13px] text-ink-muted">
              New to Alder?{" "}
              <Link href="/open" className="font-medium text-accent underline underline-offset-2">
                Open an account
              </Link>
            </p>
          </div>
        </div>

        <p className="text-[12px] text-ink-muted">
          Personal demonstration environment. No real banking credentials are stored or transmitted.
        </p>
      </div>

      {/* Right desktop brand showcase panel */}
      <div
        className="relative hidden overflow-hidden lg:flex lg:flex-col lg:justify-between lg:p-12"
        style={{ backgroundColor: "oklch(0.205 0.024 195)" }}
      >
        <div className="relative z-10 flex items-center justify-between">
          <AlderLogo tone="light" size="sm" />
          <span className="text-[13px] text-[oklch(0.84_0.014_195)]">
            USD · GBP · EUR · NGN
          </span>
        </div>

        <div className="relative z-10 mx-auto my-8 w-full max-w-[400px] overflow-hidden rounded-[18px] border border-[oklch(0.96_0.006_190/0.14)]">
          <div className="relative aspect-[3/4] w-full">
            <Image
              src="/images/auth-editorial-panel.jpg"
              alt="Architectural macro photograph of fluted pine-slate stone meeting brushed dark titanium edge"
              fill
              priority
              sizes="400px"
              className="object-cover"
            />
          </div>
        </div>

        <div className="relative z-10 space-y-5">
          <div className="min-h-[82px]">
            <h2 className="font-display text-[22px] font-semibold tracking-[-0.02em] text-[oklch(0.97_0.005_185)]">
              {HIGHLIGHTS[activeSlide].title}
            </h2>
            <p className="mt-1.5 max-w-[46ch] text-[15px] leading-relaxed text-[oklch(0.84_0.014_195)]">
              {HIGHLIGHTS[activeSlide].detail}
            </p>
          </div>

          <div className="flex items-center gap-2.5" role="tablist" aria-label="Alder highlights">
            {HIGHLIGHTS.map((item, idx) => (
              <button
                key={item.title}
                type="button"
                role="tab"
                aria-selected={activeSlide === idx}
                aria-label={`Highlight ${idx + 1}: ${item.title}`}
                onClick={() => setActiveSlide(idx)}
                className={`h-1.5 rounded-full transition-all duration-200 cursor-pointer ${
                  activeSlide === idx
                    ? "w-10 bg-[oklch(0.97_0.005_185)]"
                    : "w-4 bg-[oklch(0.97_0.005_185/0.32)] hover:bg-[oklch(0.97_0.005_185/0.55)]"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
