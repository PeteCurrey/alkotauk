import { SignJWT, jwtVerify } from 'jose';

/**
 * The secret that signs the admin session cookie.
 *
 * There is deliberately no fallback. A literal here is a master key: anyone
 * holding it can forge an admin session without a password. One was committed
 * to this public repository and has been removed, so any token signed with it
 * must be treated as forgeable.
 *
 * Read at call time, not at module scope, so a missing variable fails the
 * request that needs it rather than the build.
 */
function jwtSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error(
      'JWT_SECRET is not set. Admin sign in cannot work without it. Set it in ' +
        '.env.local for local work and in the deployment environment for production.',
    );
  }
  return new TextEncoder().encode(secret);
}

export const COOKIE_NAME = 'alkota-admin-token';
export const COOKIE_MAX_AGE = 60 * 60 * 24; // 24 hours

export async function signToken(payload: Record<string, unknown>): Promise<string> {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('24h')
    .sign(jwtSecret());
}

export async function verifyToken(token: string): Promise<Record<string, unknown> | null> {
  try {
    const { payload } = await jwtVerify(token, jwtSecret(), {
      clockTolerance: 60, // 60 seconds tolerance for clock skew between Edge and Node runtimes
    });
    return payload as Record<string, unknown>;
  } catch (err) {
    console.error('JWT Verification Failed:', err);
    return null;
  }
}

export function generateReference(type: string): string {
  const typeCode = type.substring(0, 1).toUpperCase();
  const year = new Date().getFullYear();
  const rand = Math.floor(Math.random() * 90000) + 10000;
  return `ALK-${typeCode}-${year}-${rand}`;
}
