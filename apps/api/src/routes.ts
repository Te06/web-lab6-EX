import { randomUUID } from 'node:crypto';
import { Router, type Request, type Response } from 'express';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { z } from 'zod';
import Pusher from 'pusher';
import { verifyFirebaseToken } from './auth';
import { PostModel } from '../../../ex1/ex1-2-Post';
import { ALLOWED_MEDIA_TYPES, MAX_MEDIA_BYTES } from '../../../ex1/ex1-1-uploadPolicy';

const router = Router();
const SignRequestSchema = z.object({ mimeType: z.enum(ALLOWED_MEDIA_TYPES), size: z.number().int().positive().max(MAX_MEDIA_BYTES) }).strict();
const PostRequestSchema = z.object({ caption: z.string().trim().min(1).max(1000), mediaUrl: z.url() }).strict();
let mongoConnection: Promise<void> | undefined;

async function connectMongo() {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is not configured');
  if (!mongoConnection) mongoConnection = (await import('mongoose')).default.connect(process.env.MONGODB_URI).then(() => undefined);
  return mongoConnection;
}

function storageClient() {
  const { R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET } = process.env;
  if (!R2_ACCOUNT_ID || !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY || !R2_BUCKET || !process.env.R2_PUBLIC_BASE_URL) return null;
  return {
    bucket: R2_BUCKET,
    publicBase: process.env.R2_PUBLIC_BASE_URL.replace(/\/$/, ''),
    client: new S3Client({
      region: 'auto', endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
      credentials: { accessKeyId: R2_ACCESS_KEY_ID, secretAccessKey: R2_SECRET_ACCESS_KEY },
    }),
  };
}

function pusherClient() {
  const { PUSHER_APP_ID, PUSHER_KEY, PUSHER_SECRET, PUSHER_CLUSTER } = process.env;
  if (!PUSHER_APP_ID || !PUSHER_KEY || !PUSHER_SECRET || !PUSHER_CLUSTER) return null;
  return new Pusher({ appId: PUSHER_APP_ID, key: PUSHER_KEY, secret: PUSHER_SECRET, cluster: PUSHER_CLUSTER, useTLS: true });
}

router.get('/api/v2/posts', async (_req: Request, res: Response) => {
  if (!process.env.MONGODB_URI) { res.json({ posts: [], configured: false }); return; }
  try {
    await connectMongo();
    const posts = await PostModel.find().sort({ createdAt: -1 }).limit(20).lean();
    res.json(posts.map((post) => ({ ...post, _id: String(post._id), createdAt: new Date(post.createdAt).toISOString() })));
  } catch {
    res.status(503).json({ error: 'posts_unavailable', message: 'MongoDB is not configured or unavailable.' });
  }
});

router.post('/api/v2/media/sign', verifyFirebaseToken, async (req: Request, res: Response) => {
  const parsed = SignRequestSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: 'invalid_media', issues: parsed.error.issues }); return; }
  const storage = storageClient();
  if (!storage) { res.status(503).json({ error: 'storage_unavailable', message: 'R2 signing is not configured.' }); return; }
  const extension = parsed.data.mimeType === 'image/jpeg' ? 'jpg' : parsed.data.mimeType.split('/')[1];
  const key = `evidence/${req.user!.uid}/${randomUUID()}.${extension}`;
  try {
    const command = new PutObjectCommand({ Bucket: storage.bucket, Key: key, ContentType: parsed.data.mimeType, ContentLength: parsed.data.size });
    const uploadUrl = await getSignedUrl(storage.client, command, { expiresIn: 120 });
    res.json({ uploadUrl, publicUrl: `${storage.publicBase}/${key}` });
  } catch {
    res.status(503).json({ error: 'signing_failed', message: 'Could not create a short-lived upload URL.' });
  }
});

router.post('/api/v2/posts', verifyFirebaseToken, async (req: Request, res: Response) => {
  const parsed = PostRequestSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: 'invalid_post', issues: parsed.error.issues }); return; }
  try {
    await connectMongo();
    const post = await PostModel.create({
      authorUid: req.user!.uid,
      username: req.user!.name ?? req.user!.email ?? 'Community member',
      caption: parsed.data.caption,
      mediaUrl: parsed.data.mediaUrl,
    });
    const result = { _id: String(post._id), authorUid: post.authorUid, username: post.username, caption: post.caption, mediaUrl: post.mediaUrl, createdAt: post.createdAt.toISOString() };
    const pusher = pusherClient();
    if (pusher) {
      try { await pusher.trigger('posts', 'inserted', result); }
      catch { console.error('Post persisted, but the Pusher broadcast failed.'); }
    }
    res.status(201).json(result);
  } catch {
    res.status(503).json({ error: 'posts_unavailable', message: 'MongoDB is not configured or unavailable.' });
  }
});

export default router;
