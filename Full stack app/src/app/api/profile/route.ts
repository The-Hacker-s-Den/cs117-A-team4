import { NextResponse } from "next/server";
import { and, eq, ne } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import {
  getCurrentUserProfile,
  getMissingProfileFields,
  getSessionIdentity,
  isUserProfileComplete,
} from "@/lib/auth";
import { createSessionToken, SESSION_COOKIE, SESSION_MAX_AGE } from "@/lib/session";

export const runtime = "nodejs";

const optionalTrimmedString = (max: number) =>
  z.preprocess(
    (val) => (typeof val === "string" && val.trim() === "" ? null : val),
    z.string().trim().max(max).nullable().optional(),
  );

const profileUpdateSchema = z.object({
  firstName: z.string().trim().min(1, "First name is required.").max(100),
  lastName: z.string().trim().min(1, "Last name is required.").max(100),
  email: z.string().trim().email("Enter a valid email address.").max(254),
  dateOfBirth: z.preprocess(
    (val) => (typeof val === "string" && val.trim() === "" ? null : val),
    z.string().date("Date of birth must be YYYY-MM-DD.").nullable().optional(),
  ),
  gender: optionalTrimmedString(40),
  phoneNumber: optionalTrimmedString(40),
  department: optionalTrimmedString(120),
  degree: optionalTrimmedString(120),
  semester: z.preprocess(
    (val) => (val === "" || val === null || val === undefined ? null : Number(val)),
    z.number().int("Semester must be a whole number.").min(1).max(20).nullable().optional(),
  ),
  gpa: z.preprocess(
    (val) => (val === "" || val === null || val === undefined ? null : Number(val)),
    z.number().min(0, "GPA cannot be negative.").max(100, "GPA must be 100 or less.").nullable().optional(),
  ),
  interestedCourses: z
    .array(z.string().trim().min(1).max(120))
    .max(100)
    .optional(),
});

export async function GET() {
  try {
    const user = await getCurrentUserProfile();
    if (!user) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }
    return NextResponse.json({
      user,
      isProfileComplete: isUserProfileComplete(user),
      missingFields: getMissingProfileFields(user),
    });
  } catch (error) {
    console.error("Failed to fetch profile:", error);
    return NextResponse.json({ error: "Unable to load profile." }, { status: 500 });
  }
}

async function handleUpdate(request: Request) {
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

  const parsed = profileUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid profile data.", details: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  const input = parsed.data;
  const normalizedEmail = input.email.toLowerCase();
  const normalizedCourses = Array.from(
    new Set((input.interestedCourses ?? []).map((c) => c.trim()).filter(Boolean)),
  );

  try {
    const db = getDb();

    const [emailConflict] = await db
      .select({ cmsId: users.cmsId })
      .from(users)
      .where(and(eq(users.email, normalizedEmail), ne(users.cmsId, identity.cmsId)))
      .limit(1);

    if (emailConflict) {
      return NextResponse.json(
        { error: "That email address is already used by another account." },
        { status: 409 },
      );
    }

    const [updated] = await db
      .update(users)
      .set({
        firstName: input.firstName,
        lastName: input.lastName,
        email: normalizedEmail,
        dateOfBirth: input.dateOfBirth ?? null,
        gender: input.gender ?? null,
        phoneNumber: input.phoneNumber ?? null,
        department: input.department ?? null,
        degree: input.degree ?? null,
        semester: input.semester ?? null,
        gpa: input.gpa !== null && input.gpa !== undefined ? input.gpa.toFixed(2) : null,
        interestedCourses: normalizedCourses,
      })
      .where(eq(users.cmsId, identity.cmsId))
      .returning({
        cmsId: users.cmsId,
        firstName: users.firstName,
        lastName: users.lastName,
        email: users.email,
        dateOfBirth: users.dateOfBirth,
        gender: users.gender,
        phoneNumber: users.phoneNumber,
        department: users.department,
        degree: users.degree,
        semester: users.semester,
        gpa: users.gpa,
        interestedCourses: users.interestedCourses,
        createdAt: users.createdAt,
      });

    if (!updated) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    const response = NextResponse.json({
      message: "Profile updated successfully.",
      user: updated,
      isProfileComplete: isUserProfileComplete(updated),
      missingFields: getMissingProfileFields(updated),
    });

    if (normalizedEmail !== identity.email) {
      const token = await createSessionToken(updated.cmsId, updated.email);
      response.cookies.set(SESSION_COOKIE, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: SESSION_MAX_AGE,
      });
    }

    return response;
  } catch (error) {
    console.error("Failed to update profile:", error);
    return NextResponse.json({ error: "Unable to update profile." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  return handleUpdate(request);
}

export async function PUT(request: Request) {
  return handleUpdate(request);
}
