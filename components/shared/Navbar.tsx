import Link from "next/link";
import { cookies } from "next/headers";
import { AUTH_COOKIE, verifySessionToken } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/models/User";
import { ProfileMenu } from "@/components/shared/ProfileMenu";
import { ThemeToggle } from "@/components/shared/ThemeToggle";

export async function Navbar() {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE)?.value;
  const session = token ? verifySessionToken(token) : null;
  let firstLetter = session?.email?.trim()?.charAt(0)?.toUpperCase() || "U";

  if (session?.userId) {
    await connectToDatabase();
    const user = await User.findById(session.userId).select("name email").lean<{ name?: string; email?: string }>();
    const source = user?.name?.trim() || user?.email?.trim() || "User";
    firstLetter = source.charAt(0).toUpperCase();
  }

  return (
    <header className="fixed top-0 left-0 w-full z-30 bg-transparent">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <Link
          href={session ? "/dashboard" : "/"}
          className="inline-flex items-center gap-3 rounded-xl px-2 py-1 transition hover:bg-(--surface-soft)"
        >
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#1d3557] text-sm font-black text-white">
            M
          </span>
          <span className="text-2xl font-black tracking-tight text-foreground">
            MaxxiLearn
          </span>
        </Link>

        {session ? (
          <ProfileMenu firstLetter={firstLetter} />
        ) : (
          <nav className="flex items-center gap-2">
            <ThemeToggle />
            <Link
              href="/auth?mode=signin&next=%2Fdashboard"
              className="rounded-lg px-3 py-2 text-sm font-semibold text-(--text-muted) transition hover:bg-(--surface-soft) hover:text-foreground"
            >
              Sign Up
            </Link>
            <Link
              href="/auth?mode=login&next=%2Fdashboard"
              className="rounded-lg bg-(--surface) px-3 py-2 text-sm font-semibold text-foreground shadow-sm ring-1 ring-(--border) transition hover:bg-(--surface-soft)"
            >
              Login
            </Link>
          </nav>
        )}
      </div>
    </header>
  );
}
