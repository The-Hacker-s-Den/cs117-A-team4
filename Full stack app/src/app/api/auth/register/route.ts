import { NextResponse } from "next/server";
import { hash } from "bcryptjs";
import { eq, or } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import { createSessionToken, SESSION_COOKIE, SESSION_MAX_AGE } from "@/lib/session";

export const runtime = "nodejs";

const registerSchema = z.object({
  cmsId: z.string().trim().min(1).max(80),
  firstName: z.string().trim().min(1).max(100),
  lastName: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(254),
  password: z.string().min(8).max(128),
  dateOfBirth: z.string().date().optional(),
  gender: z.string().trim().max(40).optional(),
  phoneNumber: z.string().trim().max(40).optional(),
  department: z.string().trim().max(120).optional(),
  degree: z.string().trim().max(120).optional(),
  semester: z.number().int().min(1).max(20).optional(),
  gpa: z.number().min(0).max(100).optional(),
  interestedCourses: z.array(z.string().trim().min(1).max(120)).max(100).optional(),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid registration data.", details: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  const input = parsed.data;
  const email = input.email.toLowerCase();

  try {
    const passwordHash = await hash(input.password, 12);
    const db = getDb();
    const existing = await db
      .select({ cmsId: users.cmsId })
      .from(users)
      .where(or(eq(users.cmsId, input.cmsId), eq(users.email, email)))
      .limit(1);

    if (existing.length > 0) {
      return NextResponse.json({ error: "An account with that CMS ID or email already exists." }, { status: 409 });
    }

    await db.insert(users).values({
      cmsId: input.cmsId,
      firstName: input.firstName,
      lastName: input.lastName,
      email,
      passwordHash,
      dateOfBirth: input.dateOfBirth,
      gender: input.gender,
      phoneNumber: input.phoneNumber,
      department: input.department,
      degree: input.degree,
      semester: input.semester,
      gpa: input.gpa?.toFixed(2),
      interestedCourses: input.interestedCourses ?? [],
    });

    const token = await createSessionToken(input.cmsId, email);
    const response = NextResponse.json({ message: "Account created successfully." }, { status: 201 });
    response.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_MAX_AGE,
    });
    return response;
  } catch (error) {
    if (isUniqueViolation(error)) {
      return NextResponse.json({ error: "An account with that CMS ID or email already exists." }, { status: 409 });
    }
    console.error("Registration failed:", error);
    return NextResponse.json({ error: "Unable to create the account." }, { status: 500 });
  }
}

function isUniqueViolation(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === "23505";
}
