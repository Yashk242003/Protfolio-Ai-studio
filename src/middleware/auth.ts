import type { Request, Response, NextFunction } from 'express';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { eq, sql } from 'drizzle-orm';
import { adminAuth } from '../lib/firebase-admin.ts';
import { db } from '../db/index.ts';
import { adminUsers } from '../db/schema.ts';

export interface AuthRequest extends Request {
  user?: DecodedIdToken;
  isAdmin?: boolean;
}

const DEFAULT_OWNER_EMAIL = 'yashk242003@gmail.com';

export async function syncAndCheckAdmin(decoded: DecodedIdToken): Promise<boolean> {
  try {
    const email = (decoded.email || '').toLowerCase();
    const displayName = decoded.name || '';
    const configuredAdminEmail = (process.env['ADMIN_EMAIL'] || '').trim().toLowerCase();

    const existing = await db
      .select()
      .from(adminUsers)
      .where(eq(adminUsers.uid, decoded.uid))
      .limit(1);

    if (existing.length > 0) {
      let shouldBeAdmin = existing[0].isAdmin;
      if (
        !shouldBeAdmin &&
        (email === DEFAULT_OWNER_EMAIL || (configuredAdminEmail && email === configuredAdminEmail))
      ) {
        shouldBeAdmin = true;
      }
      const updated = await db
        .update(adminUsers)
        .set({ email, displayName, isAdmin: shouldBeAdmin, updatedAt: new Date() })
        .where(eq(adminUsers.uid, decoded.uid))
        .returning();
      return updated[0]?.isAdmin ?? false;
    }

    // Check if any admin exists yet (first-user bootstrap or designated owner)
    const adminCountRes = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(adminUsers)
      .where(eq(adminUsers.isAdmin, true));
    const hasAnyAdmin = (adminCountRes[0]?.count ?? 0) > 0;

    const grantAdmin =
      !hasAnyAdmin ||
      email === DEFAULT_OWNER_EMAIL ||
      (configuredAdminEmail !== '' && email === configuredAdminEmail);

    const inserted = await db
      .insert(adminUsers)
      .values({
        uid: decoded.uid,
        email,
        displayName,
        isAdmin: grantAdmin,
      })
      .onConflictDoUpdate({
        target: adminUsers.uid,
        set: { email, displayName, updatedAt: new Date() },
      })
      .returning();

    return inserted[0]?.isAdmin ?? false;
  } catch (error) {
    console.error('Admin user sync failed:', error);
    throw new Error('Authentication check failed. Please try again later.', { cause: error });
  }
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized: Missing token' });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ error: 'Unauthorized: Empty token' });
    return;
  }

  try {
    req.user = await adminAuth.verifyIdToken(token);
    next();
  } catch (error) {
    console.error('Error verifying Firebase ID token:', error);
    res.status(401).json({ error: 'Unauthorized: Invalid token' });
  }
};

export const requireAdmin = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  await requireAuth(req, res, async () => {
    if (!req.user) return;
    try {
      const isAdmin = await syncAndCheckAdmin(req.user);
      if (!isAdmin) {
        res.status(403).json({ error: 'Forbidden: Admin access required' });
        return;
      }
      req.isAdmin = true;
      next();
    } catch (error) {
      console.error('Admin verification error:', error);
      res.status(500).json({ error: 'Failed to verify administrator permissions' });
    }
  });
};
