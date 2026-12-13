import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { groupMembers, groups, users } from "@/db/schema";
import { getSessionIdentity } from "@/lib/auth";

export const runtime = "nodejs";

const groupUuidSchema = z.string().uuid("Invalid group UUID.");

export async function POST(
  _request: Request,
  context: { params: Promise<{ groupuuid: string }> },
) {
  const identity = await getSessionIdentity();
  if (!identity) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { groupuuid } = await context.params;
  const parsedUuid = groupUuidSchema.safeParse(groupuuid);
  if (!parsedUuid.success) {
    return NextResponse.json(
      { error: "Invalid group UUID format." },
      { status: 400 },
    );
  }

  const groupUuid = parsedUuid.data;

  try {
    const db = getDb();

    const [group] = await db
      .select({ uuid: groups.uuid, topic: groups.topic })
      .from(groups)
      .where(eq(groups.uuid, groupUuid))
      .limit(1);

    if (!group) {
      return NextResponse.json({ error: "Study group not found." }, { status: 404 });
    }

    const [user] = await db
      .select({ cmsId: users.cmsId })
      .from(users)
      .where(eq(users.cmsId, identity.cmsId))
      .limit(1);

    if (!user) {
      return NextResponse.json({ error: "User record not found." }, { status: 404 });
    }

    const [existingMember] = await db
      .select({ groupsUuid: groupMembers.groupsUuid })
      .from(groupMembers)
      .where(
        and(
          eq(groupMembers.groupsUuid, groupUuid),
          eq(groupMembers.usersUuid, user.cmsId),
        ),
      )
      .limit(1);

    if (existingMember) {
      return NextResponse.json(
        { error: "You have already joined this group." },
        { status: 409 },
      );
    }

    await db.insert(groupMembers).values({
      groupsUuid: groupUuid,
      usersUuid: user.cmsId,
    });

    return NextResponse.json(
      {
        message: `Joined "${group.topic ?? "study group"}" successfully.`,
        membership: { groupsUuid: groupUuid, usersUuid: user.cmsId },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Failed to join group:", error);
    return NextResponse.json({ error: "Unable to join group." }, { status: 500 });
  }
}
