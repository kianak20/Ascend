import { NextResponse } from "next/server";
import { createToken, validateEmail } from "@/lib/auth";
import { sendResetEmail } from "@/lib/email";
import { readDb, writeDb } from "@/lib/server-db";

export async function POST(request: Request) {
  const { email } = (await request.json()) as { email: string };
  const normalizedEmail = email?.trim().toLowerCase();
  if (!validateEmail(normalizedEmail)) return NextResponse.json({ error: "Enter a valid email address" }, { status: 400 });

  const db = await readDb();
  const user = db.users.find((item) => item.email === normalizedEmail);
  if (user) {
    user.resetToken = createToken();
    user.resetTokenExpiresAt = new Date(Date.now() + 1000 * 60 * 60).toISOString();
    await writeDb(db);

    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? new URL(request.url).origin;
    const resetLink = `${appUrl}/reset-password?token=${user.resetToken}`;
    console.log(`Ascend password reset link: ${resetLink}`);

    try {
      await sendResetEmail(user.email, resetLink);
    } catch (error) {
      console.error("Resend password reset email failed", error);
      const message = error instanceof Error ? error.message : "Reset link was created, but the email could not be sent. Try again later.";
      return NextResponse.json({ error: message }, { status: 502 });
    }
  }

  return NextResponse.json({ ok: true, message: "If that email exists, a reset link has been sent." });
}
