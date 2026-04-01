import Link from "next/link";
import { Navbar } from "@/components/shared/Navbar";
import { LandingNavbarWrapper } from "@/components/shared/LandingNavbarWrapper";
import { DatabaseStatusDot } from "@/components/shared/DatabaseStatusDot";

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <LandingNavbarWrapper>
        <Navbar />
      </LandingNavbarWrapper>
      <main className="mx-auto flex w-full max-w-6xl flex-col px-6 py-14 pt-28">
        <section className="pb-12">
          <p className="mb-4 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[color:var(--accent)]">
            AI Learning Companion
            <DatabaseStatusDot />
          </p>
          <h1 className="max-w-3xl text-4xl font-black tracking-tight text-[color:var(--foreground)] sm:text-6xl">
            Learn Faster With Interactive AI Explanations, Doubt Solving, and Quizzes.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-[color:var(--text-muted)] sm:text-lg">
            MaxxiLearn helps students break down complex topics into simple ideas, ask unlimited follow-up questions, and practice with dynamic quizzes.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/auth?mode=signin&next=%2Fdashboard"
              className="inline-flex items-center justify-center rounded-xl bg-[#1d3557] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#16305a] focus:ring-2 focus:ring-[#1d3557]"
            >
              Sign Up To Start
            </Link>
            <Link
              href="/auth?mode=login&next=%2Fdashboard"
              className="inline-flex items-center justify-center rounded-xl border border-[color:var(--border)] bg-[color:var(--surface)] px-5 py-3 text-sm font-semibold text-[color:var(--foreground)] transition hover:bg-[color:var(--surface-soft)]"
            >
              Login
            </Link>
            <a
              href="#features"
              className="inline-flex items-center justify-center rounded-xl border border-[color:var(--border)] bg-[color:var(--surface)] px-5 py-3 text-sm font-semibold text-[color:var(--foreground)] transition hover:bg-[color:var(--surface-soft)]"
            >
              Explore Features
            </a>
          </div>
        </section>

        <section id="features" className="border-t border-[color:var(--border)] py-10">
          <h2 className="text-sm font-semibold uppercase tracking-[0.18em] text-[color:var(--text-muted)]">Features</h2>
          <div className="mt-5 grid gap-8 md:grid-cols-3">
            <article>
              <h3 className="text-xl font-semibold text-[color:var(--foreground)]">AI Doubt Solving</h3>
              <p className="mt-3 text-sm leading-7 text-[color:var(--text-muted)]">Ask questions in plain language and get structured answers with follow-up support.</p>
            </article>
            <article>
              <h3 className="text-xl font-semibold text-[color:var(--foreground)]">Simple Explanations</h3>
              <p className="mt-3 text-sm leading-7 text-[color:var(--text-muted)]">Turn complex concepts into understandable, example-driven explanations.</p>
            </article>
            <article>
              <h3 className="text-xl font-semibold text-[color:var(--foreground)]">Dynamic Quiz Generator</h3>
              <p className="mt-3 text-sm leading-7 text-[color:var(--text-muted)]">Generate topic-based questions instantly to test your understanding.</p>
            </article>
          </div>
        </section>

        <section className="border-t border-[color:var(--border)] py-10">
          <h2 className="text-sm font-semibold uppercase tracking-[0.18em] text-[color:var(--text-muted)]">How It Works</h2>
          <div className="mt-5 grid gap-6 text-sm leading-7 text-[color:var(--text-muted)] sm:grid-cols-3">
            <p><span className="font-semibold text-[color:var(--foreground)]">1. Create account</span><br />Sign in with your basic profile to unlock your dashboard.</p>
            <p><span className="font-semibold text-[color:var(--foreground)]">2. Ask and learn</span><br />Use doubt solving and simple explanations for hard topics.</p>
            <p><span className="font-semibold text-[color:var(--foreground)]">3. Practice daily</span><br />Generate quizzes and improve topic retention.</p>
          </div>
        </section>
      </main>
    </div>
  );
}
