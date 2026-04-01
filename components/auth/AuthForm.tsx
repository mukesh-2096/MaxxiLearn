"use client";

import { FormEvent, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { GoogleLogin } from "@react-oauth/google";

type AuthMode = "login" | "signin";

export function AuthForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const mode = (searchParams.get("mode") === "signin" ? "signin" : "login") as AuthMode;
  const nextPath = useMemo(() => searchParams.get("next") ?? "/dashboard", [searchParams]);
  const isSignUp = mode === "signin";

  const [name, setName] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const passwordRule = /^(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{6,}$/;

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!email.trim() || !password.trim() || (isSignUp && (!name.trim() || !dateOfBirth))) {
      setError("Please fill all required fields.");
      return;
    }

    if (isSignUp && !passwordRule.test(password)) {
      setError("Password must be at least 6 characters with 1 uppercase letter and 1 special character.");
      return;
    }

    if (isSignUp && password !== confirmPassword) {
      setError("Password and confirm password do not match.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const endpoint = isSignUp ? "/api/auth/signin" : "/api/auth/login";
      const body = isSignUp
        ? { name: name.trim(), dateOfBirth, email: email.trim(), password, confirmPassword }
        : { email: email.trim(), password };

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(body)
      });

      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(data?.error ?? "Authentication failed");
      }

      router.push(nextPath);
      router.refresh();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleSuccess(credentialResponse: { credential?: string }) {
    if (!credentialResponse.credential) {
      setError("Google authentication failed");
      return;
    }

    setError("");

    try {
      const response = await fetch("/api/auth/google", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          token: credentialResponse.credential
        })
      });

      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(data?.error ?? "Google login failed");
      }

      router.push(nextPath);
      router.refresh();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      setError(message);
    }
  }

  function handleGoogleError() {
    setError("Google login failed. Please try again.");
  }

  const switchHref = mode === "signin" ? `/auth?mode=login&next=${encodeURIComponent(nextPath)}` : `/auth?mode=signin&next=${encodeURIComponent(nextPath)}`;

  return (
    <section className="grid w-full max-w-5xl gap-8 border border-[color:var(--border)] bg-[color:var(--surface)] p-6 md:grid-cols-[1.1fr_1fr] md:p-10">
      <aside className="border-b border-[color:var(--border)] pb-6 md:border-b-0 md:border-r md:pb-0 md:pr-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[color:var(--accent)]">MaxxiLearn Access</p>
        <h1 className="mt-3 text-4xl font-black leading-tight tracking-tight text-[color:var(--foreground)]">
          {isSignUp ? "Create your learning account" : "Welcome back to your learning space"}
        </h1>
        <p className="mt-4 text-sm leading-7 text-[color:var(--text-muted)]">
          {isSignUp
            ? "Start with personalized doubt solving, simplified explanations, and quiz practice based on your progress."
            : "Continue from where you stopped and keep building daily learning momentum."}
        </p>
        <div className="mt-6 space-y-3 text-sm text-[color:var(--text-muted)]">
          <p className="flex items-center gap-2"><i className="las la-check-circle text-cyan-500" aria-hidden="true" /> Smart AI doubt solving</p>
          <p className="flex items-center gap-2"><i className="las la-check-circle text-cyan-500" aria-hidden="true" /> Easy concept explanations</p>
          <p className="flex items-center gap-2"><i className="las la-check-circle text-cyan-500" aria-hidden="true" /> Dynamic quiz generation</p>
        </div>
      </aside>

      <div>
        <h2 className="text-2xl font-bold tracking-tight text-[color:var(--foreground)]">{isSignUp ? "Sign Up" : "Login"}</h2>
        <p className="mt-1 text-sm text-[color:var(--text-muted)]">
          {isSignUp ? "Fill the details below to create your account." : "Use your credentials to access dashboard."}
        </p>

        <div className="mt-5">
          <GoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={handleGoogleError}
            text="continue_with"
          />
        </div>

        <div className="my-4 flex items-center gap-3 text-xs uppercase tracking-[0.16em] text-[color:var(--text-muted)]">
          <span className="h-px flex-1 bg-[color:var(--border)]" />
          or
          <span className="h-px flex-1 bg-[color:var(--border)]" />
        </div>

        <form onSubmit={onSubmit} className="space-y-3">
          {isSignUp ? (
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Name"
              className="w-full border border-[color:var(--border)] bg-[color:var(--surface)] px-3 py-2.5 text-sm outline-none ring-cyan-400 transition focus:ring"
            />
          ) : null}

          {isSignUp ? (
            <input
              type="date"
              value={dateOfBirth}
              onChange={(event) => setDateOfBirth(event.target.value)}
              className="w-full border border-[color:var(--border)] bg-[color:var(--surface)] px-3 py-2.5 text-sm outline-none ring-cyan-400 transition focus:ring"
            />
          ) : null}

          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="Email"
            className="w-full border border-[color:var(--border)] bg-[color:var(--surface)] px-3 py-2.5 text-sm outline-none ring-cyan-400 transition focus:ring"
          />

          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Password"
              className="w-full border border-[color:var(--border)] bg-[color:var(--surface)] px-3 py-2.5 pr-11 text-sm outline-none ring-cyan-400 transition focus:ring"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-[color:var(--text-muted)] hover:text-[color:var(--foreground)]"
              aria-label={showPassword ? "Hide password" : "Show password"}
              title={showPassword ? "Hide password" : "Show password"}
            >
              <i className={showPassword ? "las la-low-vision text-xl" : "las la-eye text-xl"} aria-hidden="true" />
            </button>
          </div>

          {isSignUp ? (
            <>
              <p className="text-xs text-[color:var(--text-muted)]">Password must have minimum 6 characters, 1 uppercase letter, and 1 special character.</p>
              <div className="relative">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  placeholder="Confirm Password"
                  className="w-full border border-[color:var(--border)] bg-[color:var(--surface)] px-3 py-2.5 pr-11 text-sm outline-none ring-cyan-400 transition focus:ring"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-[color:var(--text-muted)] hover:text-[color:var(--foreground)]"
                  aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                  title={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                >
                  <i className={showConfirmPassword ? "las la-low-vision text-xl" : "las la-eye text-xl"} aria-hidden="true" />
                </button>
              </div>
            </>
          ) : null}

          {error ? <p className="text-sm text-rose-600">{error}</p> : null}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded bg-[#1d3557] px-4 py-2.5 text-sm font-semibold !text-white shadow-sm transition-colors duration-200 hover:bg-[#16305a] focus:outline-none focus:ring-2 focus:ring-[#1d3557] disabled:bg-[#1d3557] disabled:!text-white disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading
              ? "Please wait..."
              : isSignUp
                ? "Create Account"
                : "Login"
            }
          </button>
        </form>

        <p className="mt-4 text-sm text-[color:var(--text-muted)]">
          {isSignUp ? "Already have an account?" : "New to MaxxiLearn?"}{" "}
          <Link href={switchHref} className="font-semibold text-cyan-600 hover:text-sky-600">
            {isSignUp ? "Login here" : "Create account"}
          </Link>
        </p>
      </div>
    </section>
  );
}
