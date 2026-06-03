import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { allPostsForUser, syncPostAcrossStates } from "@/lib/feed-service";
import { readDb, writeDb } from "@/lib/server-db";
import { uid } from "@/lib/utils";

export async function POST(_: Request, { params }: { params: Promise<{ postId: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { postId } = await params;
  const db = await readDb();
  const posts = allPostsForUser(db, session.userId);
  const post = posts.find((item) => item.id === postId);
  if (!post) return NextResponse.json({ error: "Post not found" }, { status: 404 });

  const existingLike = db.likes.find((like) => like.postId === postId && like.userId === session.userId);
  let liked: boolean;

  if (existingLike) {
    db.likes = db.likes.filter((like) => !(like.postId === postId && like.userId === session.userId));
    liked = false;
  } else {
    // Database-level uniqueness for this JSON store: userId + postId is inserted only if absent.
    db.likes.push({
      id: uid("like"),
      userId: session.userId,
      postId,
      createdAt: new Date().toISOString()
    });
    liked = true;
  }

  const likeCount = db.likes.filter((like) => like.postId === postId).length;
  syncPostAcrossStates(db, { ...post, likes: likeCount });
  await writeDb(db);

  return NextResponse.json({ postId, liked, likes: likeCount });
}
