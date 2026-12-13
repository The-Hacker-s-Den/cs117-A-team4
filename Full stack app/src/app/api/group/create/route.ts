import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { groupMembers, groups, users } from "@/db/schema";
import { getSessionIdentity } from "@/lib/auth";

export const runtime = "nodejs";

const createGroupSchema = z.object({
  topic: z.string().trim().min(3, "Topic must be at least 3 characters.").max(200),
  location: z.string().trim().min(2, "Location must be at least 2 characters.").max(150),
  startTime: z.string().refine(
    (val) => !Number.isNaN(Date.parse(val)),
    "Please provide a valid start date and time.",
  ),
  duration: z.preprocess(
    (val) => Number(val),
    z
      .number()
      .int("Duration must be a whole number of minutes.")
      .min(15, "Duration must be at least 15 minutes.")
      .max(480, "Duration cannot exceed 480 minutes."),
  ),
  status: z.enum(["open", "upcoming", "active"]).optional().default("open"),
});

export async function POST(request: Request) {
  const identity = await getSessionIdentity();
  if (!identity) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  const parsed = createGroupSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please fill out all group details properly.", details: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  const input = parsed.data;
  const startDate = new Date(input.startTime);

  try {
    const db = getDb();

    const [leader] = await db
      .select({ cmsId: users.cmsId })
      .from(users)
      .where(eq(users.cmsId, identity.cmsId))
      .limit(1);

    if (!leader) {
      return NextResponse.json({ error: "Authenticated user record not found." }, { status: 404 });
    }

    const createdGroup = await db.transaction(async (tx) => {
      const [inserted] = await tx
        .insert(groups)
        .values({
          leader: leader.cmsId,
          topic: input.topic,
          location: input.location,
          startTime: startDate,
          duration: input.duration,
          status: input.status,
        })
        .returning();

      await tx
        .insert(groupMembers)
        .values({
          groupsUuid: inserted.uuid,
          usersUuid: leader.cmsId,
        })
        .onConflictDoNothing();

      return inserted;
    });

    return NextResponse.json(
      { message: "Study group created successfully.", group: createdGroup },
      { status: 201 },
    );
  } catch (error) {
    console.error("Failed to create group:", error);
    return NextResponse.json({ error: "Unable to create study group." }, { status: 500 });
  }
}
