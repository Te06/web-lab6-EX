import type { NextFunction, Request, Response } from 'express';
import { applicationDefault, cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

declare global {
  namespace Express {
    interface Request { user?: { uid: string; name?: string; email?: string } }
  }
}

function firebaseAuth() {
  if (!getApps().length) {
    const projectId = process.env.FIREBASE_PROJECT_ID;
    const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
    const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');
    if (projectId && clientEmail && privateKey) initializeApp({ credential: cert({ projectId, clientEmail, privateKey }) });
    else if (projectId) initializeApp({ credential: applicationDefault(), projectId });
    else return null;
  }
  return getAuth();
}

export async function verifyFirebaseToken(req: Request, res: Response, next: NextFunction) {
  const value = req.header('authorization');
  if (!value?.startsWith('Bearer ') || value.length <= 7) {
    res.status(401).json({ error: 'unauthorized', message: 'A Firebase Bearer ID token is required.' });
    return;
  }
  const auth = firebaseAuth();
  if (!auth) {
    res.status(503).json({ error: 'auth_unavailable', message: 'Firebase Admin is not configured.' });
    return;
  }
  try {
    const decoded = await auth.verifyIdToken(value.slice(7));
    req.user = { uid: decoded.uid, name: decoded.name, email: decoded.email };
    next();
  } catch {
    res.status(401).json({ error: 'unauthorized', message: 'The Firebase ID token is invalid or expired.' });
  }
}
