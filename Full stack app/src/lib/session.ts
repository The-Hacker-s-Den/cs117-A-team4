import { jwtVerify, SignJWT, type JWTPayload } from "jose";

export const SESSION_COOKIE = "cirqle_session";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7;

function getSecret() {
  const secret = process.env.AUTH_SECRET;
  return secret && secret.length >= 32 ? new TextEncoder().encode(secret) : null;
}

export async function createSessionToken(cmsId: string, email: string) {
  const secret = getSecret();
  if (!secret) throw new Error("AUTH_SECRET must be set to a value at least 32 characters long.");

  return new SignJWT({ email })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(cmsId)
    .setIssuer("cirqle")
    .setAudience("cirqle-app")
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE}s`)
    .sign(secret);
}

export async function verifySessionToken(token: string): Promise<JWTPayload | null> {
  const secret = getSecret();
  if (!secret) return null;

  try {
    const { payload } = await jwtVerify(token, secret, { issuer: "cirqle", audience: "cirqle-app" });
    return typeof payload.sub === "string" ? payload : null;
  } catch {
    return null;
  }
}
