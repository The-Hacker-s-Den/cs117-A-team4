import { NextResponse } from "next/server";
import { getSessionIdentity } from "@/lib/auth";
import { getRecommendedGroupsForUser } from "@/lib/groups";

export const runtime = "nodejs";

export async function GET() {
  const identity = await getSessionIdentity();
  if (!identity) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  try {
    const result = await getRecommendedGroupsForUser(identity.cmsId);
    return NextResponse.json(result);
  } catch (error) {
    console.error("Failed to load recommended groups:", error);
    return NextResponse.json({ error: "Unable to load groups." }, { status: 500 });
  }
}
