"use client";

import { useEffect, useRef } from "react";

type Theme = "light" | "dark";

const STORAGE_KEY = "maxxilearn-theme";

function applyTheme(theme: Theme) {
  document.documentElement.setAttribute("data-theme", theme);
  document.documentElement.style.colorScheme = theme;
}

function iconClassFor(theme: Theme) {
  return theme === "light" ? "las la-moon text-xl" : "las la-sun text-xl";
}

export function ThemeToggle() {
  const iconRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    const preferredTheme: Theme =
      stored === "dark" || stored === "light"
        ? stored
        : window.matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light";

    applyTheme(preferredTheme);
    window.localStorage.setItem(STORAGE_KEY, preferredTheme);

    if (iconRef.current) {
      iconRef.current.className = iconClassFor(preferredTheme);
    }
  }, []);

  function handleToggle() {
    const currentTheme = (document.documentElement.getAttribute("data-theme") as Theme | null) ?? "light";
    const nextTheme: Theme = currentTheme === "light" ? "dark" : "light";
    applyTheme(nextTheme);
    window.localStorage.setItem(STORAGE_KEY, nextTheme);

    if (iconRef.current) {
      iconRef.current.className = iconClassFor(nextTheme);
    }
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[color:var(--border)] bg-[color:var(--surface)] text-[color:var(--foreground)] transition hover:bg-[color:var(--surface-soft)]"
      aria-label="Toggle theme"
      title="Toggle theme"
    >
      <i ref={iconRef} className="las la-moon text-xl" aria-hidden="true" />
    </button>
  );
}
