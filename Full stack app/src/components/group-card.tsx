import Link from "next/link";
import type { GroupSummary } from "@/lib/groups";
import { inferSubjectFromTopic, makeInitials, SUBJECT_TONES } from "@/lib/home-data";

interface GroupCardProps {
  group: GroupSummary;
  isJoined?: boolean;
}

function formatDateTime(value: Date | null): string {
  if (!value) return "Flexible schedule";
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(value);
}

export function GroupCard({ group, isJoined = false }: GroupCardProps) {
  const topic = group.topic?.trim() || "Campus Study Session";
  const subject = inferSubjectFromTopic(topic);
  const tone = SUBJECT_TONES[subject].markBg;
  const mark = makeInitials(topic);
  const leaderName = group.leaderFirstName
    ? `${group.leaderFirstName}${group.leaderLastName ? ` ${group.leaderLastName}` : ""}`
    : group.leaderCmsId ?? "Campus Peer";

  return (
    <Link
      className="group flex flex-col justify-between rounded-[22px] border border-line bg-white p-5 no-underline transition hover:-translate-y-0.5 hover:border-[#cfd8e6] hover:shadow-[0_10px_26px_rgba(17,39,77,.06)]"
      href={`/group/${group.uuid}`}
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl text-xs font-bold ${tone}`}>
            {mark}
          </div>
          <div className="flex flex-wrap justify-end gap-1.5">
            {isJoined && (
              <span className="rounded-full bg-[#eaf0e5] px-2.5 py-1 text-[10px] font-semibold text-[#3c5735]">
                Joined
              </span>
            )}
            <span className="rounded-full bg-[#f4f6fa] px-2.5 py-1 text-[10px] font-semibold uppercase text-muted">
              {group.status ?? "open"}
            </span>
          </div>
        </div>

        <h3 className="mt-4 font-display text-xl leading-snug text-ink group-hover:text-[#17366e]">
          {topic}
        </h3>
        <p className="mt-1 text-xs text-muted">Leader: {leaderName}</p>

        <div className="mt-4 space-y-1.5 text-xs text-muted">
          <p className="truncate font-medium text-ink">
            Location: {group.location?.trim() || "On campus"}
          </p>
          <p>
            {formatDateTime(group.startTime)} · {group.duration ?? 60} min
          </p>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-line pt-4 text-xs">
        <span className="font-semibold text-ink">
          {group.memberCount} {group.memberCount === 1 ? "member" : "members"}
        </span>
        <span className="font-semibold text-[#bd795f] group-hover:translate-x-0.5 transition">
          View details →
        </span>
      </div>
    </Link>
  );
}
