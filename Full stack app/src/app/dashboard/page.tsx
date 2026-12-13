import Link from "next/link";
import { redirect } from "next/navigation";
import { AppSidebar } from "@/components/app-sidebar";
import { GroupCard } from "@/components/group-card";
import {
  getCurrentUserProfile,
  getMissingProfileFields,
} from "@/lib/auth";
import {
  getAllGroupsForDashboard,
  getRecommendedGroupsForUser,
  getUserJoinedGroupIds,
} from "@/lib/groups";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await getCurrentUserProfile();
  if (!user) {
    redirect("/login?next=/dashboard");
  }

  const missingFields = getMissingProfileFields(user);
  const [{ groups: recommendedGroups, matchedByInterests }, allGroups, joinedIds] =
    await Promise.all([
      getRecommendedGroupsForUser(user.cmsId),
      getAllGroupsForDashboard(),
      getUserJoinedGroupIds(user.cmsId),
    ]);

  const joinedSet = new Set(joinedIds);

  return (
    <div className="flex min-h-screen bg-[#f5f7fb] text-ink">
      <AppSidebar activePath="/dashboard" />
      <main className="min-w-0 flex-1 px-5 pb-8 pt-20 sm:px-10 lg:py-10">
        <div className="mx-auto max-w-6xl space-y-8">
          <header className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[.17em] text-[#bd795f]">
                Student Dashboard
              </p>
              <h1 className="mt-1 font-display text-3xl text-ink sm:text-4xl">
                Welcome, {user.firstName}
              </h1>
              <p className="mt-1 text-sm text-muted">
                CMS ID: {user.cmsId}
                {user.department ? ` · ${user.department}` : ""}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                className="inline-flex h-11 items-center rounded-xl border border-line bg-white px-4 text-xs font-semibold text-ink no-underline transition hover:bg-slate-50"
                href="/profile"
              >
                My profile
              </Link>
              <Link
                className="inline-flex h-11 items-center rounded-xl bg-ink px-5 text-xs font-semibold text-white no-underline shadow-sm transition hover:bg-ink-dark"
                href="/group/create"
              >
                + Create group
              </Link>
            </div>
          </header>

          {missingFields.length > 0 && (
            <div
              className="flex flex-col justify-between gap-4 rounded-2xl border border-[#e3c3b5] bg-[#fcf4f0] p-5 sm:flex-row sm:items-center"
              role="alert"
            >
              <div>
                <p className="text-xs font-bold uppercase tracking-[.16em] text-[#bd795f]">
                  Complete your profile
                </p>
                <p className="mt-1 text-sm text-ink">
                  Add your {missingFields.slice(0, 3).join(", ")}
                  {missingFields.length > 3 ? ` and ${missingFields.length - 3} more` : ""} to get
                  personalized study group matches.
                </p>
              </div>
              <Link
                className="inline-flex h-10 shrink-0 items-center rounded-xl bg-ink px-4 text-xs font-semibold text-white no-underline transition hover:bg-ink-dark"
                href="/profile"
              >
                Complete profile →
              </Link>
            </div>
          )}

          <section aria-labelledby="recommended-heading" className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[.17em] text-[#bd795f]">
                  {matchedByInterests ? "Matched to your interests" : "Explore campus groups"}
                </p>
                <h2 className="mt-1 font-display text-2xl text-ink" id="recommended-heading">
                  {matchedByInterests ? "Top 5 groups for your courses" : "5 random study groups"}
                </h2>
              </div>
              <Link
                className="text-xs font-semibold text-ink no-underline hover:text-[#bd795f]"
                href="/group"
              >
                Open /group view →
              </Link>
            </div>

            {recommendedGroups.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {recommendedGroups.map((group) => (
                  <GroupCard
                    group={group}
                    isJoined={joinedSet.has(group.uuid)}
                    key={group.uuid}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-[#d4dce9] bg-white p-8 text-center">
                <p className="font-display text-xl text-ink">No study groups yet.</p>
                <p className="mt-1 text-sm text-muted">
                  Be the first to start a study group for your course.
                </p>
                <Link
                  className="mt-4 inline-flex h-10 items-center rounded-xl bg-ink px-4 text-xs font-semibold text-white no-underline"
                  href="/group/create"
                >
                  + Create group
                </Link>
              </div>
            )}
          </section>

          <section aria-labelledby="all-groups-heading" className="space-y-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[.17em] text-muted">
                Campus directory
              </p>
              <h2 className="mt-1 font-display text-2xl text-ink" id="all-groups-heading">
                All study groups ({allGroups.length})
              </h2>
            </div>

            {allGroups.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {allGroups.map((group) => (
                  <GroupCard
                    group={group}
                    isJoined={joinedSet.has(group.uuid)}
                    key={group.uuid}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-[#d4dce9] bg-white p-8 text-center text-sm text-muted">
                No groups found in the database yet.
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
