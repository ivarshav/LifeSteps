/* eslint-disable @next/next/no-html-link-for-pages -- Full-page navigation avoids hydrating static exports. */

import { Search } from "lucide-react";

import { Logo } from "./Logo";
import { MobileNav } from "./MobileNav";
import { ThemeControl } from "./ThemeControl";

export function Header() {
  return (
    <header className="border-block-end sticky top-0 z-[60] border-[var(--gray-200)] bg-[color-mix(in_srgb,var(--surface)_88%,transparent)] backdrop-blur-[10px]">
      <div className="mx-auto flex h-[var(--hdr-h)] max-w-[var(--maxw)] items-center gap-2 px-5 sm:gap-4">
        <MobileNav />
        <a
          aria-label="צעדי חיים — לדף הבית"
          className="flex shrink-0 items-center gap-2 text-lg font-extrabold text-[var(--gray-900)] no-underline"
          href="/"
        >
          <Logo />
          <span>צעדי חיים</span>
        </a>
        <nav
          aria-label="ניווט ראשי"
          className="hidden items-center gap-1 lg:flex"
        >
          <a
            className="rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap text-[var(--gray-600)] hover:bg-[var(--gray-100)]"
            href="/"
          >
            בית
          </a>
          <a
            className="rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap text-[var(--gray-600)] hover:bg-[var(--gray-100)]"
            href="/#categories"
          >
            קטגוריות
          </a>
          <a
            className="rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap text-[var(--gray-600)] hover:bg-[var(--gray-100)]"
            href="/share"
          >
            שיתוף רשימה
          </a>
          <a
            className="rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap text-[var(--gray-600)] hover:bg-[var(--gray-100)]"
            href="/saved"
          >
            הרשימות שלי
          </a>
          <a
            className="rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap text-[var(--gray-600)] hover:bg-[var(--gray-100)]"
            href="/about"
          >
            אודות
          </a>
        </nav>
        <div className="flex-1" />
        <a aria-label="חיפוש" className="hidden size-11 place-items-center rounded-[var(--radius-md)] border border-[var(--gray-200)] text-[var(--gray-600)] hover:bg-[var(--gray-100)] lg:grid" href="/search">
          <Search aria-hidden size={18} />
        </a>
        <ThemeControl />
      </div>
    </header>
  );
}
