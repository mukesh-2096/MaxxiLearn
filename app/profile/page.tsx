import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Navbar } from "@/components/shared/Navbar";
import { AUTH_COOKIE, verifySessionToken } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/models/User";

export const metadata: Metadata = {
  title: "Profile | MaxxiLearn",
  description: "Manage your MaxxiLearn profile"
};

function formatDate(value?: Date) {
  if (!value) return "Not set";
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric"
  }).format(value);
}

export default async function ProfilePage() {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE)?.value;
  const session = token ? verifySessionToken(token) : null;

  if (!session?.userId) {
    redirect("/auth?mode=login&next=%2Fprofile");
  }

  await connectToDatabase();

  const user = await User.findById(session.userId)
    .select("name email dateOfBirth authProvider createdAt")
    .lean<{
      name?: string;
      email?: string;
      dateOfBirth?: Date;
      authProvider?: string;
      createdAt?: Date;
    } | null>();

  if (!user) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
        <div className="rounded-2xl border border-(--border) bg-(--surface) p-6 shadow-sm sm:p-8">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-black tracking-tight text-foreground sm:text-3xl">Profile</h1>
            <Link
              href="/dashboard"
              className="rounded-lg border border-(--border) bg-(--surface-soft) px-3 py-2 text-sm font-medium text-foreground transition hover:bg-(--surface)"
            >
              Back to Dashboard
            </Link>
          </div>

          <div className="mt-8 space-y-4">
            <div className="rounded-xl border border-(--border) bg-(--surface-soft) px-4 py-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-(--text-muted)">Name</p>
              <p className="mt-1 text-base text-foreground">{user.name || "Not set"}</p>
            </div>

            <div className="rounded-xl border border-(--border) bg-(--surface-soft) px-4 py-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-(--text-muted)">Email</p>
              <p className="mt-1 text-base text-foreground">{user.email || "Not set"}</p>
            </div>

            <div className="rounded-xl border border-(--border) bg-(--surface-soft) px-4 py-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-(--text-muted)">Date of Birth</p>
              <p className="mt-1 text-base text-foreground">{formatDate(user.dateOfBirth)}</p>
            </div>

            <div className="rounded-xl border border-(--border) bg-(--surface-soft) px-4 py-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-(--text-muted)">Sign-in Method</p>
              <p className="mt-1 text-base capitalize text-foreground">{user.authProvider || "local"}</p>
            </div>

            <div className="rounded-xl border border-(--border) bg-(--surface-soft) px-4 py-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-(--text-muted)">Member Since</p>
              <p className="mt-1 text-base text-foreground">{formatDate(user.createdAt)}</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
