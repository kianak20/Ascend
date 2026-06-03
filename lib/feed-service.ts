import { stateForUser } from "@/lib/server-db";
import type { Database, FeedPost } from "@/lib/types";

export function allPostsForUser(db: Database, userId: string): FeedPost[] {
  const posts = Object.values(db.states)
    .flatMap((state) => state.posts)
    .reduce<Map<string, FeedPost>>((map, post) => {
      if (!map.has(post.id)) map.set(post.id, post);
      return map;
    }, new Map());

  stateForUser(db, userId).posts.forEach((post) => {
    if (!posts.has(post.id)) posts.set(post.id, post);
  });

  return Array.from(posts.values())
    .map((post) => ({
      ...post,
      likes: db.likes.filter((like) => like.postId === post.id).length,
      likedByCurrentUser: db.likes.some((like) => like.postId === post.id && like.userId === userId)
    }))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function syncPostAcrossStates(db: Database, post: FeedPost) {
  for (const state of Object.values(db.states)) {
    state.posts = state.posts.map((item) => (item.id === post.id ? { ...item, likes: post.likes } : item));
  }
}
