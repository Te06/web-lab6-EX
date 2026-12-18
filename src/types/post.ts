import { z } from 'zod';

export const PostSchema = z.object({
  _id: z.string().min(1),
  authorUid: z.string().min(1),
  username: z.string().min(1),
  caption: z.string().max(1000),
  mediaUrl: z.string().url().nullable(),
  createdAt: z.string().datetime(),
  sample: z.boolean().optional(),
});

export type Post = z.infer<typeof PostSchema>;

export const StorySchema = z.object({
  id: z.string(),
  label: z.string(),
  initials: z.string(),
});
export type StoryProps = z.infer<typeof StorySchema>;
