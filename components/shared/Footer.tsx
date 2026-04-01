import Link from "next/link";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-[color:var(--border)] bg-[color:var(--background)]">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-6 py-6 text-sm text-[color:var(--text-muted)] sm:flex-row sm:items-center sm:justify-between">
        <p>© {year} MaxxiLearn. Learn smarter with AI.</p>
        <div className="flex items-center gap-4">
          <Link href="/auth?mode=signin&next=%2Fdashboard" className="transition hover:text-[color:var(--foreground)]">
            Sign In
          </Link>
          <Link href="/auth?mode=login&next=%2Fdashboard" className="transition hover:text-[color:var(--foreground)]">
            Login
          </Link>
        </div>
      </div>
    </footer>
  );
}
