"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";

const links = [
  { href: "/", label: "Advisor" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/compare", label: "Compare" },
];

function NavLinks() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Primary navigation"
      className="flex items-center gap-1 rounded-full border border-[#d9ccb6] bg-[#ede4d3]/75 p-1 text-sm font-medium"
    >
      {links.map((link) => {
        const active =
          link.href === "/"
            ? pathname === "/"
            : pathname.startsWith(link.href);

        return (
          <Link
            key={link.href}
            href={link.href}
            className={`rounded-full px-3.5 py-1.5 transition ${
              active
                ? "bg-[#231f1a] text-[#fcf9f2] shadow-xs"
                : "text-[#574d40] hover:bg-[#fcf9f2]/70 hover:text-[#231f1a]"
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}

function NavLinksFallback() {
  return (
    <nav
      aria-label="Primary navigation"
      className="flex items-center gap-1 rounded-full border border-[#d9ccb6] bg-[#ede4d3]/75 p-1 text-sm font-medium"
    >
      {links.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className="rounded-full px-3.5 py-1.5 text-[#574d40] transition hover:bg-[#fcf9f2]/70 hover:text-[#231f1a]"
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}

export function Navbar() {
  return (
    <header className="sticky top-0 z-30 border-b border-[#d9ccb6] bg-[#f6f1e7]/90 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        <Link href="/" className="group flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#c4b397] bg-[#fcf9f2] shadow-xs transition group-hover:border-[#9a5b25]">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-5 w-5 text-[#9a5b25]"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M6.5 19h11a4.5 4.5 0 0 0 .9-8.9A6 6 0 0 0 6.8 8.3 4 4 0 0 0 6.5 19Z" />
              <path d="M9 14.5 11.2 12l2 2L16 11" />
            </svg>
          </span>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display text-xl font-semibold tracking-tight text-[#231f1a]">
                CloudWise
              </span>
              <span className="hidden rounded-full border border-[#d9ccb6] bg-[#ede4d3] px-2 py-0.5 text-[11px] font-medium text-[#695e4f] sm:inline-block">
                ABES Cloud
              </span>
            </div>
            <p className="hidden text-[11px] text-[#695e4f] sm:block">
              Service-model &amp; cost advisor
            </p>
          </div>
        </Link>

        <Suspense fallback={<NavLinksFallback />}>
          <NavLinks />
        </Suspense>
      </div>
    </header>
  );
}
