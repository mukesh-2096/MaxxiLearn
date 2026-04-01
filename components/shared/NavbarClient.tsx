"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ThemeToggle } from "@/components/shared/ThemeToggle";

interface User {
  id: string;
  name: string;
  email: string;
  initials: string;
}

export function NavbarClient() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function checkAuth() {
      try {
        const response = await fetch("/api/auth/me");
        if (response.ok) {
          const data = (await response.json()) as {
            authenticated: boolean;
            user?: User;
          };
          if (data.authenticated && data.user) {
            setIsAuthenticated(true);
            setUser(data.user);
          }
        }
      } catch (error) {
        console.error("Auth check failed:", error);
      } finally {
        setLoading(false);
      }
    }

    checkAuth();
  }, []);

  if (loading) {
    return (
      <header className="sticky top-0 z-20 border-b border-[color:var(--border)] bg-[color:var(--background)]/90 backdrop-blur-lg">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-4">
          <Link href="/" className="text-lg font-semibold tracking-tight text-[color:var(--foreground)]">
            MaxxiLearn
          </Link>
          <ThemeToggle />
        </div>
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-20 border-b border-[color:var(--border)] bg-[color:var(--background)]/90 backdrop-blur-lg">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-4">
        <Link href={isAuthenticated ? "/dashboard" : "/"} className="text-lg font-semibold tracking-tight text-[color:var(--foreground)]">
          MaxxiLearn
        </Link>

        <div className="flex items-center gap-4">
          <ThemeToggle />

          {isAuthenticated && user ? (
            <div className="flex items-center gap-4">
              {/* Streak */}
              <div className="flex items-center gap-2">
                <span className="text-lg">🔥</span>
                <span className="font-semibold text-[color:var(--foreground)]">12</span>
              </div>

              {/* Profile Avatar */}
              <button className="flex h-10 w-10 items-center justify-center rounded-full bg-teal-500 text-sm font-bold text-white transition hover:bg-teal-600">
                {user.initials}
              </button>
            </div>
          ) : (
            <nav className="flex items-center gap-1">
              <Link
                href="/auth?mode=signin&next=%2Fdashboard"
                className="px-3 py-1.5 text-sm font-medium text-[color:var(--text-muted)] transition hover:text-[color:var(--foreground)]"
              >
                Sign Up
              </Link>
              <Link
                href="/auth?mode=login&next=%2Fdashboard"
                className="px-3 py-1.5 text-sm font-medium text-[color:var(--text-muted)] transition hover:text-[color:var(--foreground)]"
              >
                Login
              </Link>
            </nav>
          )}
        </div>
      </div>
    </header>
  );
}
