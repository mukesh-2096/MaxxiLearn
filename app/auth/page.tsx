import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth/AuthForm";
import { GoogleAuthProvider } from "@/components/auth/GoogleAuthProvider";
import { Navbar } from "@/components/shared/Navbar";
import { AuthNavbarWrapper } from "@/components/shared/AuthNavbarWrapper";
import { AUTH_COOKIE } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Login | MaxxiLearn",
  description: "Sign in or login to access your MaxxiLearn dashboard"
};

type AuthPageProps = {
  searchParams: Promise<{
    next?: string;
  }>;
};

export default async function AuthPage({ searchParams }: AuthPageProps) {
  const cookieStore = await cookies();
  const params = await searchParams;

  if (cookieStore.get(AUTH_COOKIE)?.value) {
    redirect(params.next && params.next.startsWith("/") ? params.next : "/dashboard");
  }

  return (
    <div className="min-h-screen bg-[color:var(--background)]">
      <AuthNavbarWrapper>
        <Navbar />
      </AuthNavbarWrapper>
      <main className="mx-auto flex w-full max-w-6xl flex-col items-center px-6 py-12 pt-28">
        <GoogleAuthProvider>
          <AuthForm />
        </GoogleAuthProvider>
      </main>
    </div>
  );
}
