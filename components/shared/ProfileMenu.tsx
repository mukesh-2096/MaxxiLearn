"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

type Theme = "light" | "dark";
type ThemeChoice = Theme | "system";

const STORAGE_KEY = "maxxilearn-theme";

function resolveTheme(choice: ThemeChoice): Theme {
  if (choice === "system") {
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  return choice;
}

function applyTheme(choice: ThemeChoice) {
  const resolvedTheme = resolveTheme(choice);
  document.documentElement.setAttribute("data-theme", resolvedTheme);
  document.documentElement.style.colorScheme = resolvedTheme;
  window.localStorage.setItem(STORAGE_KEY, choice);
}

function getCurrentThemeChoice(): ThemeChoice {
  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (stored === "light" || stored === "dark" || stored === "system") {
    return stored;
  }
  return "system";
}

type ProfileMenuProps = {
  firstLetter: string;
};

export function ProfileMenu({ firstLetter }: ProfileMenuProps) {
  const [open, setOpen] = useState(false);
  const [themeChoice, setThemeChoice] = useState<ThemeChoice>("system");
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const themeCloseTimerRef = useRef<number | null>(null);
  const router = useRouter();

  useEffect(() => {
    setThemeChoice(getCurrentThemeChoice());
  }, []);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (!menuRef.current) return;
      if (!menuRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
      if (themeCloseTimerRef.current) {
        window.clearTimeout(themeCloseTimerRef.current);
      }
    };
  }, []);

  function handleThemeSelect(choice: ThemeChoice) {
    applyTheme(choice);
    setThemeChoice(choice);
    setThemeMenuOpen(false);
  }

  function openThemeSubmenu() {
    if (themeCloseTimerRef.current) {
      window.clearTimeout(themeCloseTimerRef.current);
      themeCloseTimerRef.current = null;
    }
    setThemeMenuOpen(true);
  }

  function closeThemeSubmenuWithDelay() {
    if (themeCloseTimerRef.current) {
      window.clearTimeout(themeCloseTimerRef.current);
    }
    themeCloseTimerRef.current = window.setTimeout(() => {
      setThemeMenuOpen(false);
      themeCloseTimerRef.current = null;
    }, 140);
  }

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      setOpen(false);
      router.push("/");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-cyan-500 text-base font-bold text-white transition hover:bg-cyan-600"
        aria-label="Profile"
        title="Profile"
        onClick={() => setOpen((prev) => !prev)}
      >
        {firstLetter}
      </button>

      {open ? (
        <div className="absolute right-0 mt-3 w-56 rounded-2xl border border-(--border) bg-(--surface) p-2 shadow-xl">
          <button
            type="button"
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-foreground transition hover:bg-(--surface-soft)"
            onClick={() => {
              setOpen(false);
              router.push("/profile");
            }}
          >
            <i className="las la-user-circle text-base" aria-hidden="true" />
            Profile
          </button>

          <div className="group relative">
            <button
              type="button"
              className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm text-foreground transition hover:bg-(--surface-soft)"
              onMouseEnter={openThemeSubmenu}
              onMouseLeave={closeThemeSubmenuWithDelay}
              onFocus={openThemeSubmenu}
            >
              <span className="inline-flex items-center gap-2">
                <i className="las la-adjust text-base" aria-hidden="true" />
                Theme
              </span>
              <span className="inline-flex items-center gap-2 text-xs text-(--text-muted)">
                <span>{themeChoice === "system" ? "System" : themeChoice === "light" ? "Light" : "Dark"}</span>
                <i className="las la-angle-right text-sm" aria-hidden="true" />
              </span>
            </button>

            <div
              className={`absolute right-full top-0 mr-0 w-40 rounded-xl border border-(--border) bg-(--surface) p-1 shadow-xl transition ${
                themeMenuOpen ? "visible opacity-100" : "invisible opacity-0"
              }`}
              onMouseEnter={openThemeSubmenu}
              onMouseLeave={closeThemeSubmenuWithDelay}
            >
              <button
                type="button"
                onClick={() => handleThemeSelect("light")}
                className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm transition hover:bg-(--surface-soft) ${themeChoice === "light" ? "text-cyan-700" : "text-foreground"}`}
              >
                <i className="las la-sun text-base" aria-hidden="true" />
                Light
              </button>
              <button
                type="button"
                onClick={() => handleThemeSelect("dark")}
                className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm transition hover:bg-(--surface-soft) ${themeChoice === "dark" ? "text-cyan-700" : "text-foreground"}`}
              >
                <i className="las la-moon text-base" aria-hidden="true" />
                Dark
              </button>
              <button
                type="button"
                onClick={() => handleThemeSelect("system")}
                className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm transition hover:bg-(--surface-soft) ${themeChoice === "system" ? "text-cyan-700" : "text-foreground"}`}
              >
                <i className="las la-desktop text-base" aria-hidden="true" />
                System
              </button>
            </div>
          </div>

          <button
            type="button"
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-foreground transition hover:bg-(--surface-soft)"
            onClick={() => {
              setOpen(false);
              router.push("/settings");
            }}
          >
            <i className="las la-cog text-base" aria-hidden="true" />
            Settings
          </button>

          <div className="my-1 border-t border-(--border)" />

          <button
            type="button"
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-rose-600 transition hover:bg-rose-50"
            onClick={() => void handleLogout()}
            disabled={loggingOut}
          >
            <i className="las la-sign-out-alt text-base" aria-hidden="true" />
            {loggingOut ? "Logging out..." : "Logout"}
          </button>
        </div>
      ) : null}
    </div>
  );
}
