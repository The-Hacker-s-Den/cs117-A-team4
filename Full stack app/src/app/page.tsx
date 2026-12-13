import { cookies } from "next/headers";
import { desc, eq, sql } from "drizzle-orm";
import { HomePage } from "@/components/home-page";
import { getDb } from "@/db";
import { groupMembers, groups, users } from "@/db/schema";
import {
  DEFAULT_CAMPUS_CIRCLES,
  SUBJECT_TONES,
  inferSubjectFromTopic,
  makeInitials,
  type HomeUser,
  type StudyCircleItem,
} from "@/lib/home-data";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/session";

export const dynamic = "force-dynamic";

function formatSessionTime(startTime: Date | null): string {
  if (!startTime) return "Upcoming · Flexible";
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    hour: "numeric",
    minute: "2-digit",
  }).format(startTime);
}

async function getCurrentUser(): Promise<HomeUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const session = await verifySessionToken(token);
  if (!session || typeof session.sub !== "string") return null;

  const fallbackEmail = typeof session.email === "string" ? session.email : "";
  const fallbackName = fallbackEmail ? fallbackEmail.split("@")[0] : session.sub;

  try {
    const db = getDb();
    const [row] = await db
      .select({
        cmsId: users.cmsId,
        firstName: users.firstName,
        lastName: users.lastName,
        email: users.email,
        department: users.department,
      })
      .from(users)
      .where(eq(users.cmsId, session.sub))
      .limit(1);

    if (row) return row;
  } catch {
    // Gracefully fall back to session claims when the database is unavailable.
  }

  return {
    cmsId: session.sub,
    firstName: fallbackName,
    email: fallbackEmail,
  };
}

async function getCampusCircles(): Promise<{ circles: StudyCircleItem[]; usingLiveCircles: boolean }> {
  try {
    const db = getDb();
    const rows = await db
      .select({
        uuid: groups.uuid,
        topic: groups.topic,
        startTime: groups.startTime,
        location: groups.location,
        duration: groups.duration,
        status: groups.status,
        leaderFirstName: users.firstName,
        leaderLastName: users.lastName,
        memberCount: sql<number>`count(${groupMembers.usersUuid})::int`,
      })
      .from(groups)
      .leftJoin(users, eq(groups.leader, users.cmsId))
      .leftJoin(groupMembers, eq(groups.uuid, groupMembers.groupsUuid))
      .groupBy(groups.uuid, users.firstName, users.lastName)
      .orderBy(desc(groups.createdAt))
      .limit(6);

    if (rows.length === 0) {
      return { circles: DEFAULT_CAMPUS_CIRCLES, usingLiveCircles: false };
    }

    const mapped: StudyCircleItem[] = rows.map((row) => {
      const topic = row.topic?.trim() || "Campus Study Session";
      const subject = inferSubjectFromTopic(topic);
      const location = row.location?.trim() || "Main Library · Study Table";
      const campusZone = location.split("·")[0]?.trim() || location;
      const leaderName = row.leaderFirstName
        ? `${row.leaderFirstName}${row.leaderLastName ? ` ${row.leaderLastName[0]}.` : ""}`
        : "Campus Peer";

      return {
        id: row.uuid,
        topic,
        subject,
        courseCode: row.status?.trim().toUpperCase() || "OPEN",
        when: formatSessionTime(row.startTime),
        durationMinutes: row.duration && row.duration > 0 ? row.duration : 90,
        location,
        campusZone,
        leaderName,
        seatsTaken: Math.max(1, row.memberCount),
        seatsTotal: Math.max(6, row.memberCount + 1),
        mark: makeInitials(topic),
        tone: SUBJECT_TONES[subject].markBg,
        vibe: "On-campus study circle",
        isLiveFromDb: true,
      };
    });

    return { circles: mapped, usingLiveCircles: true };
  } catch {
    return { circles: DEFAULT_CAMPUS_CIRCLES, usingLiveCircles: false };
  }
}

export default async function Home() {
  const [initialUser, { circles, usingLiveCircles }] = await Promise.all([
    getCurrentUser(),
    getCampusCircles(),
  ]);

  return (
    <HomePage
      initialCircles={circles}
      initialUser={initialUser}
      usingLiveCircles={usingLiveCircles}
    />
  );
}
