import { promises as fs } from "fs";
import path from "path";
import { defaultState } from "@/lib/store";
import type { AppState, Database } from "@/lib/types";

const dbPath = process.env.VERCEL ? path.join("/tmp", "ascend-db.json") : path.join(process.cwd(), "data", "ascend-db.json");

function createEmptyDb(): Database {
  return {
    users: [],
    states: {},
    groups: [],
    groupMembers: [],
    groupInvites: [],
    likes: [],
    notifications: []
  };
}

export async function readDb(): Promise<Database> {
  try {
    const raw = await fs.readFile(dbPath, "utf8");
    const parsed = JSON.parse(raw) as Partial<Database> & Partial<AppState>;

    if ("users" in parsed || "states" in parsed) {
      return {
        users: parsed.users ?? [],
        states: parsed.states ?? {},
        groups: parsed.groups ?? [],
        groupMembers: parsed.groupMembers ?? [],
        groupInvites: parsed.groupInvites ?? [],
        likes: dedupeLikes(parsed.likes ?? []),
        notifications: parsed.notifications ?? []
      };
    }

    return createEmptyDb();
  } catch {
    return createEmptyDb();
  }
}

function dedupeLikes(likes: NonNullable<Partial<Database>["likes"]>) {
  const seen = new Set<string>();
  return likes.filter((like) => {
    const key = `${like.userId}:${like.postId}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export async function writeDb(db: Database) {
  await fs.mkdir(path.dirname(dbPath), { recursive: true });
  await fs.writeFile(dbPath, JSON.stringify(db, null, 2), "utf8");
}

export function stateForUser(db: Database, userId: string): AppState {
  return db.states[userId] ?? defaultState;
}
