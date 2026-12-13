import "server-only";
import { desc, eq, inArray, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { groupMembers, groups, users } from "@/db/schema";
import { getCurrentUserProfile, isUserProfileComplete } from "@/lib/auth";

export interface GroupSummary {
  uuid: string;
  topic: string | null;
  startTime: Date | null;
  location: string | null;
  duration: number | null;
  status: string | null;
  leaderCmsId: string | null;
  leaderFirstName: string | null;
  leaderLastName: string | null;
  memberCount: number;
  createdAt: Date;
}

export interface GroupMemberInfo {
  cmsId: string;
  firstName: string;
  lastName: string;
  department: string | null;
  degree: string | null;
  semester: number | null;
}

export interface GroupDetail extends GroupSummary {
  updatedAt: Date;
  leaderEmail: string | null;
  leaderDepartment: string | null;
  members: GroupMemberInfo[];
}

function scoreGroupInterestMatch(group: GroupSummary, interests: string[]): number {
  const haystack = `${group.topic ?? ""} ${group.location ?? ""}`.toLowerCase();
  if (!haystack.trim()) return 0;

  let score = 0;
  for (const interest of interests) {
    const normalized = interest.trim().toLowerCase();
    if (!normalized) continue;

    if (haystack.includes(normalized)) {
      score += 3;
      continue;
    }

    const tokens = normalized.split(/[\s\-_/]+/).filter((token) => token.length >= 2);
    for (const token of tokens) {
      if (haystack.includes(token)) {
        score += 1;
      }
    }
  }
  return score;
}

function baseGroupSelect() {
  return {
    uuid: groups.uuid,
    topic: groups.topic,
    startTime: groups.startTime,
    location: groups.location,
    duration: groups.duration,
    status: groups.status,
    leaderCmsId: groups.leader,
    leaderFirstName: users.firstName,
    leaderLastName: users.lastName,
    memberCount: sql<number>`count(${groupMembers.usersUuid})::int`,
    createdAt: groups.createdAt,
  };
}

export async function getRecommendedGroupsForUser(cmsId: string): Promise<{
  groups: GroupSummary[];
  matchedByInterests: boolean;
  profileComplete: boolean;
}> {
  const db = getDb();
  const user = await getCurrentUserProfile();
  const profileComplete = user ? isUserProfileComplete(user) : false;

  if (user && profileComplete && user.interestedCourses.length > 0 && user.cmsId === cmsId) {
    const allRows = await db
      .select(baseGroupSelect())
      .from(groups)
      .leftJoin(users, eq(groups.leader, users.cmsId))
      .leftJoin(groupMembers, eq(groups.uuid, groupMembers.groupsUuid))
      .groupBy(groups.uuid, users.firstName, users.lastName)
      .orderBy(desc(groups.createdAt));

    const scored = allRows
      .map((row) => ({
        group: row,
        score: scoreGroupInterestMatch(row, user.interestedCourses),
      }))
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score || b.group.createdAt.getTime() - a.group.createdAt.getTime())
      .slice(0, 5)
      .map((item) => item.group);

    if (scored.length > 0) {
      return {
        groups: scored,
        matchedByInterests: true,
        profileComplete: true,
      };
    }
  }

  const randomRows = await db
    .select(baseGroupSelect())
    .from(groups)
    .leftJoin(users, eq(groups.leader, users.cmsId))
    .leftJoin(groupMembers, eq(groups.uuid, groupMembers.groupsUuid))
    .groupBy(groups.uuid, users.firstName, users.lastName)
    .orderBy(sql`RANDOM()`)
    .limit(5);

  return {
    groups: randomRows,
    matchedByInterests: false,
    profileComplete,
  };
}

export async function getAllGroupsForDashboard(): Promise<GroupSummary[]> {
  const db = getDb();
  return db
    .select(baseGroupSelect())
    .from(groups)
    .leftJoin(users, eq(groups.leader, users.cmsId))
    .leftJoin(groupMembers, eq(groups.uuid, groupMembers.groupsUuid))
    .groupBy(groups.uuid, users.firstName, users.lastName)
    .orderBy(desc(groups.createdAt));
}

export async function getUserJoinedGroupIds(cmsId: string): Promise<string[]> {
  const db = getDb();
  const rows = await db
    .select({ groupsUuid: groupMembers.groupsUuid })
    .from(groupMembers)
    .where(eq(groupMembers.usersUuid, cmsId));
  return rows.map((row) => row.groupsUuid);
}

export async function getGroupDetailByUuid(groupUuid: string): Promise<GroupDetail | null> {
  const db = getDb();
  const [groupRow] = await db
    .select({
      uuid: groups.uuid,
      topic: groups.topic,
      startTime: groups.startTime,
      location: groups.location,
      duration: groups.duration,
      status: groups.status,
      leaderCmsId: groups.leader,
      leaderFirstName: users.firstName,
      leaderLastName: users.lastName,
      leaderEmail: users.email,
      leaderDepartment: users.department,
      createdAt: groups.createdAt,
      updatedAt: groups.updatedAt,
    })
    .from(groups)
    .leftJoin(users, eq(groups.leader, users.cmsId))
    .where(eq(groups.uuid, groupUuid))
    .limit(1);

  if (!groupRow) return null;

  const memberLinks = await db
    .select({ usersUuid: groupMembers.usersUuid })
    .from(groupMembers)
    .where(eq(groupMembers.groupsUuid, groupUuid));

  const memberIds = memberLinks.map((row) => row.usersUuid);

  const members: GroupMemberInfo[] =
    memberIds.length > 0
      ? await db
          .select({
            cmsId: users.cmsId,
            firstName: users.firstName,
            lastName: users.lastName,
            department: users.department,
            degree: users.degree,
            semester: users.semester,
          })
          .from(users)
          .where(inArray(users.cmsId, memberIds))
      : [];

  return {
    ...groupRow,
    memberCount: members.length,
    members,
  };
}
