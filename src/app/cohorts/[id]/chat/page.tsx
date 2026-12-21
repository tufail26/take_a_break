import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { auth } from "@/lib/auth";
import { getCohortDetail } from "@/lib/queries";
import { CohortChatClient } from "@/components/cohort-chat-client";

export const dynamic = "force-dynamic";

export default async function CohortChatPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();
  const cohort = await getCohortDetail(id, session?.user?.id);

  if (!cohort) notFound();

  return (
    <div className="container-page py-8">
      <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-1.5 text-sm text-ink-500 dark:text-slate-400">
        <Link href="/explore" className="hover:text-brand-600 dark:hover:text-brand-400">
          Explore
        </Link>
        <ChevronRight className="h-4 w-4" />
        <Link href={`/cohorts/${cohort.id}`} className="hover:text-brand-600 dark:hover:text-brand-400">
          {cohort.title}
        </Link>
        <ChevronRight className="h-4 w-4" />
        <span className="font-medium text-ink-900 dark:text-slate-100">Group Chat &amp; Polls</span>
      </nav>

      <CohortChatClient
        cohortId={cohort.id}
        cohortTitle={cohort.title}
        isJoined={cohort.isJoined}
        isAuthenticated={Boolean(session?.user?.id)}
        currentUserId={session?.user?.id ?? null}
      />
    </div>
  );
}
