import type { Post } from '../../src/types/post';

export function prependUnique(posts: Post[], incoming: Post): Post[] {
  return posts.some((post) => post._id === incoming._id) ? posts : [incoming, ...posts];
}
