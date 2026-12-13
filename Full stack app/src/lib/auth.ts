import "server-only";
import { cookies } from "next/headers";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/session";

export interface SessionIdentity {
  cmsId: string;
  email: string;
}

export interface UserProfile {
  cmsId: string;
  firstName: string;
  lastName: string;
  email: string;
  dateOfBirth: string | null;
  gender: string | null;
  phoneNumber: string | null;
  department: string | null;
  degree: string | null;
  semester: number | null;
  gpa: string | null;
  interestedCourses: string[];
  createdAt: Date;
}

export async function getSessionIdentity(): Promise<SessionIdentity | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const payload = await verifySessionToken(token);
  if (!payload || typeof payload.sub !== "string") return null;

  return {
    cmsId: payload.sub,
    email: typeof payload.email === "string" ? payload.email : "",
  };
}

export async function getCurrentUserProfile(): Promise<UserProfile | null> {
  const identity = await getSessionIdentity();
  if (!identity) return null;

  const db = getDb();
  const [user] = await db
    .select({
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
    })
    .from(users)
    .where(eq(users.cmsId, identity.cmsId))
    .limit(1);

  return user ?? null;
}

export function getMissingProfileFields(user: UserProfile): string[] {
  const missing: string[] = [];
  if (!user.dateOfBirth) missing.push("Date of birth");
  if (!user.gender?.trim()) missing.push("Gender");
  if (!user.phoneNumber?.trim()) missing.push("Phone number");
  if (!user.department?.trim()) missing.push("Department");
  if (!user.degree?.trim()) missing.push("Degree");
  if (user.semester === null || user.semester === undefined) missing.push("Semester");
  if (user.gpa === null || user.gpa === undefined) missing.push("GPA");
  if (!user.interestedCourses || user.interestedCourses.length === 0) {
    missing.push("Interested courses");
  }
  return missing;
}

export function isUserProfileComplete(user: UserProfile): boolean {
  return getMissingProfileFields(user).length === 0;
}
