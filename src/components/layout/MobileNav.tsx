"use client";

import type { KeyboardEvent } from "react";

const links = [
  { href: "/", label: "בית" },
  { href: "/personal-path/", label: "מסלול אישי" },
  { href: "/#categories", label: "קטגוריות" },
  { href: "/share", label: "שיתוף רשימה" },
  { href: "/saved", label: "הרשימות ששמרתי" },
  { href: "/search", label: "חיפוש" },
  { href: "/about", label: "אודות" },
];

function closeOnEscape(event: KeyboardEvent<HTMLDetailsElement>) {
  if (event.key !== "Escape" || !event.currentTarget.open) return;

  event.preventDefault();
  event.currentTarget.open = false;
  event.currentTarget.querySelector<HTMLElement>("summary")?.focus();
}

export function MobileNav() {
  return (
    <details className="group lg:hidden" onKeyDown={closeOnEscape}>
      <summary
        aria-label="פתיחת תפריט"
        className="grid size-11 cursor-pointer list-none place-items-center rounded-[var(--radius-md)] border border-[var(--gray-200)] bg-[var(--surface)] text-[var(--gray-600)] [&::-webkit-details-marker]:hidden"
      >
        <svg
          aria-hidden="true"
          className="group-open:hidden"
          fill="none"
          height="18"
          viewBox="0 0 24 24"
          width="18"
        >
          <path
            d="M4 7h16M4 12h16M4 17h16"
            stroke="currentColor"
            strokeLinecap="round"
            strokeWidth="2"
          />
        </svg>
        <span
          aria-hidden="true"
          className="hidden text-xl leading-none group-open:block"
        >
          ×
        </span>
      </summary>
      <nav
        aria-label="ניווט לנייד"
        className="border-block-end absolute inset-x-0 top-[var(--hdr-h)] flex flex-col border-[var(--gray-200)] bg-[var(--surface)] p-3 shadow-[var(--shadow-md)]"
      >
        {links.map((link) => (
          <a
            className="rounded-lg px-4 py-2.5 font-medium text-[var(--gray-600)] hover:bg-[var(--gray-100)]"
            href={link.href}
            onClick={(event) => {
              if (
                event.metaKey ||
                event.ctrlKey ||
                event.shiftKey ||
                event.altKey
              )
                return;
              const menu = event.currentTarget.closest("details");
              if (menu) {
                menu.open = false;
                menu
                  .querySelector<HTMLElement>("summary")
                  ?.focus({ preventScroll: true });
              }
            }}
            key={link.href}
          >
            {link.label}
          </a>
        ))}
      </nav>
    </details>
  );
}
