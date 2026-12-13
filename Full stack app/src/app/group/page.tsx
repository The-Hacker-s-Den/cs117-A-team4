import Link from "next/link";
import { redirect } from "next/navigation";
import { AppSidebar } from "@/components/app-sidebar";
import { GroupCard } from "@/components/group-card";
import { getCurrentUserProfile } from "@/lib/auth";
import { getRecommendedGroupsForUser, getUserJoinedGroupIds } from "@/lib/groups";

export const dynamic = "force-dynamic";

export default async function GroupRecommendationsPage() {
  const user = await getCurrentUserProfile();
  if (!user) {
    redirect("/login?next=/group");
  }

  const [{ groups, matchedByInterests, profileComplete }, joinedIds] = await Promise.all([
    getRecommendedGroupsForUser(user.cmsId),
    getUserJoinedGroupIds(user.cmsId),
  ]);

  const joinedSet = new Set(joinedIds);

  return (
    <div className="flex min-h-screen bg-[#f5f7fb] text-ink">
      <AppSidebar activePath="/group" />
      <main className="min-w-0 flex-1 px-5 pb-8 pt-20 sm:px-10 lg:py-10">
        <div className="mx-auto max-w-6xl space-y-6">
          <header className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[.17em] text-[#bd795f]">
                {matchedByInterests ? "Personalized matches" : "Random discovery"}
              </p>
              <h1 className="mt-1 font-display text-3xl text-ink">
                {matchedByInterests
                  ? "Top 5 groups matching your interests"
                  : "Top 5 random study groups"}
              </h1>
              <p className="mt-1 text-sm text-muted">
                {matchedByInterests
                  ? `Matched using your interested courses: ${user.interestedCourses.join(", ")}.`
                  : !profileComplete
                    ? "Your profile is incomplete, so we are showing 5 random groups."
                    : "No groups matched your listed interests yet, so we are showing 5 random groups."}
              </p>
            </div>

            <div className="flex items-center gap-3">
              {!profileComplete && (
                <Link
                  className="inline-flex h-11 items-center rounded-xl border border-line bg-white px-4 text-xs font-semibold text-ink no-underline transition hover:bg-slate-50"
                  href="/profile"
                >
                  Complete profile
                </Link>
              )}
              <Link
                className="inline-flex h-11 items-center rounded-xl bg-ink px-5 text-xs font-semibold text-white no-underline shadow-sm transition hover:bg-ink-dark"
                href="/group/create"
              >
                + Create group
              </Link>
            </div>
          </header>

          {groups.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {groups.map((group) => (
                <GroupCard
                  group={group}
                  isJoined={joinedSet.has(group.uuid)}
                  key={group.uuid}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-[#d4dce9] bg-white p-10 text-center">
              <p className="font-display text-xl text-ink">No study groups available yet.</p>
              <p className="mt-1 text-sm text-muted">
                Create the first study group and invite your classmates.
              </p>
              <Link
                className="mt-4 inline-flex h-10 items-center rounded-xl bg-ink px-5 text-xs font-semibold text-white no-underline"
                href="/group/create"
              >
                + Create group
              </Link>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
