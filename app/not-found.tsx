import Link from "next/link";

export default function NotFound() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center px-6 text-center">
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.24em] text-(--text-muted)">Error 404</p>
        <h1 className="text-4xl font-extrabold leading-tight sm:text-5xl">Page Not Found</h1>
        <p className="mt-4 max-w-xl text-base text-(--text-muted) sm:text-lg">
          The page you are looking for does not exist or may have been moved.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="rounded-xl bg-cyan-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-cyan-700"
          >
            Go Home
          </Link>
          <Link
            href="/dashboard"
            className="rounded-xl border border-(--border) bg-(--surface) px-5 py-2.5 text-sm font-semibold text-foreground transition hover:bg-(--surface-soft)"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    </main>
  );
}