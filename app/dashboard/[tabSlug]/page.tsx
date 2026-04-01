import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Navbar } from "@/components/shared/Navbar";
import { ChatInterface } from "@/components/learning/ChatInterface";
import { AUTH_COOKIE } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Dashboard | MaxxiLearn",
  description: "Ask doubts, simplify topics, and generate quizzes with MaxxiLearn"
};

export default async function DashboardTabPage({
  params
}: {
  params: Promise<{ tabSlug: string }>;
}) {
  const cookieStore = await cookies();

  if (!cookieStore.get(AUTH_COOKIE)?.value) {
    redirect("/auth?mode=login&next=%2Fdashboard");
  }

  const { tabSlug } = await params;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="flex h-[calc(100vh-84px)] w-full py-6">
        <div className="flex h-full w-full">
          <ChatInterface initialTabSlug={tabSlug} />
        </div>
      </main>
    </div>
  );
}
