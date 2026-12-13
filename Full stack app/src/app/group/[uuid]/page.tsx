import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { AppSidebar } from "@/components/app-sidebar";
import { JoinGroupButton } from "@/components/join-group-button";
import { getSessionIdentity } from "@/lib/auth";
import { getGroupDetailByUuid } from "@/lib/groups";

export const dynamic = "force-dynamic";

const uuidSchema = z.string().uuid();

function formatDateTime(value: Date | null): string {
  if (!value) return "Not specified";
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(value);
}

export default async function GroupDetailPage({
  params,
}: {
  params: Promise<{ uuid: string }>;
}) {
  const identity = await getSessionIdentity();
  if (!identity) {
    redirect("/login");
  }

  const { uuid } = await params;
  const parsed = uuidSchema.safeParse(uuid);
  if (!parsed.success) {
    notFound();
  }

  const group = await getGroupDetailByUuid(parsed.data);
  if (!group) {
    notFound();
  }

  const isJoined = group.members.some((member) => member.cmsId === identity.cmsId);
  const leaderName = group.leaderFirstName
    ? `${group.leaderFirstName}${group.leaderLastName ? ` ${group.leaderLastName}` : ""}`
    : group.leaderCmsId ?? "Unassigned";

  return (
    <div className="flex min-h-screen bg-[#f5f7fb] text-ink">
      <AppSidebar activePath="/group" />
      <main className="min-w-0 flex-1 px-5 pb-8 pt-20 sm:px-10 lg:py-10">
        <div className="mx-auto max-w-4xl space-y-6">
          <Link
            className="inline-flex items-center text-xs font-semibold text-muted no-underline hover:text-ink"
            href="/dashboard"
          >
            ← Back to dashboard
          </Link>

          <section className="rounded-[24px] border border-line bg-white p-6 shadow-[0_6px_24px_rgba(17,39,77,.04)] sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-5">
              <div>
                <span className="rounded-full bg-[#f4f6fa] px-3 py-1 text-[10px] font-bold uppercase tracking-[.15em] text-[#bd795f]">
                  {group.status ?? "open"}
                </span>
                <h1 className="mt-3 font-display text-3xl text-ink">
                  {group.topic ?? "Campus Study Group"}
                </h1>
                <p className="mt-1 text-xs text-muted">Group ID: {group.uuid}</p>
              </div>
              <JoinGroupButton groupUuid={group.uuid} initialJoined={isJoined} />
            </div>

            <dl className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <DetailCard label="Leader" value={leaderName} />
              <DetailCard label="Leader CMS ID" value={group.leaderCmsId ?? "Not set"} />
              <DetailCard
                label="Leader department"
                value={group.leaderDepartment ?? "Not specified"}
              />
              <DetailCard label="Location" value={group.location ?? "Not specified"} />
              <DetailCard label="Start time" value={formatDateTime(group.startTime)} />
              <DetailCard
                label="Duration"
                value={group.duration ? `${group.duration} minutes` : "Not specified"}
              />
              <DetailCard label="Created at" value={formatDateTime(group.createdAt)} />
              <DetailCard label="Last updated" value={formatDateTime(group.updatedAt)} />
              <DetailCard label="Total members" value={String(group.members.length)} />
            </dl>
          </section>

          <section className="rounded-[24px] border border-line bg-white p-6 shadow-[0_6px_24px_rgba(17,39,77,.04)] sm:p-8">
            <div className="flex items-center justify-between gap-4 border-b border-line pb-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[.17em] text-[#bd795f]">
                  Read-only roster
                </p>
                <h2 className="mt-1 font-display text-2xl text-ink">
                  Joined members ({group.members.length})
                </h2>
              </div>
            </div>

            {group.members.length > 0 ? (
              <ul className="mt-4 divide-y divide-line">
                {group.members.map((member) => (
                  <li
                    className="flex flex-wrap items-center justify-between gap-3 py-3.5"
                    key={member.cmsId}
                  >
                    <div>
                      <p className="text-sm font-semibold text-ink">
                        {member.firstName} {member.lastName}
                        {member.cmsId === group.leaderCmsId && (
                          <span className="ml-2 rounded-full bg-[#e8eef8] px-2.5 py-0.5 text-[10px] font-bold uppercase text-ink">
                            Leader
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-muted">
                        CMS ID: {member.cmsId}
                        {member.department ? ` · ${member.department}` : ""}
                        {member.degree ? ` · ${member.degree}` : ""}
                        {member.semester !== null ? ` · Semester ${member.semester}` : ""}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-sm text-muted">
                No members have joined this group yet.
              </p>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

function DetailCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-line bg-[#f9fafd] p-4">
      <dt className="text-[11px] font-bold uppercase tracking-[.14em] text-muted">{label}</dt>
      <dd className="mt-1 text-sm font-semibold text-ink">{value}</dd>
    </div>
  );
}
