import { NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/server-db";

export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("token");
  const db = await readDb();
  const user = db.users.find((item) => item.verificationToken === token);
  if (!user) return NextResponse.redirect(new URL("/login?error=invalid-verification", request.url));
  user.isVerified = true;
  user.verificationToken = undefined;
  await writeDb(db);
  return NextResponse.redirect(new URL("/dashboard?verified=1", request.url));
}
