import { useEffect, useState } from 'react';
import Pusher from 'pusher-js';
import { PostSchema, type Post } from '../src/types/post';
import { prependUnique } from './ex0-2-feedState';

export function usePusherDelta(initialPosts: Post[]) {
  const [posts, setPosts] = useState<Post[]>(initialPosts);
  useEffect(() => {
    const key = import.meta.env.VITE_PUSHER_KEY;
    const cluster = import.meta.env.VITE_PUSHER_CLUSTER;
    if (!key || !cluster) return;
    const pusher = new Pusher(key, { cluster });
    const channel = pusher.subscribe('posts');
    const onInserted = (raw: unknown) => {
      const parsed = PostSchema.safeParse(raw);
      if (parsed.success) setPosts((previous) => prependUnique(previous, parsed.data));
    };
    channel.bind('inserted', onInserted);
    return () => {
      channel.unbind_all();
      pusher.unsubscribe('posts');
      pusher.disconnect();
    };
  }, []);
  return { posts, setPosts };
}
