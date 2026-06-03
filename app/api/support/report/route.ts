import { NextResponse } from "next/server";
import { track } from "@/lib/analytics";
import { validateEmail } from "@/lib/auth";
import { sendProblemReportEmail } from "@/lib/email";

export async function POST(request: Request) {
  const { name, email, message } = (await request.json()) as {
    name: string;
    email: string;
    message: string;
  };

  const cleanName = name?.trim();
  const cleanEmail = email?.trim().toLowerCase();
  const cleanMessage = message?.trim();

  if (!cleanName) return NextResponse.json({ error: "Enter your name" }, { status: 400 });
  if (!validateEmail(cleanEmail)) return NextResponse.json({ error: "Enter a valid email address" }, { status: 400 });
  if (!cleanMessage || cleanMessage.length < 10) return NextResponse.json({ error: "Describe the problem in at least 10 characters" }, { status: 400 });

  try {
    await sendProblemReportEmail({
      name: cleanName,
      email: cleanEmail,
      message: cleanMessage,
      pageUrl: request.headers.get("referer") ?? "Unknown page"
    });
    track("problem_reported", { email: cleanEmail });
    return NextResponse.json({ ok: true, message: "Thanks. Your report was sent to Ascend support." });
  } catch (error) {
    console.error("Support report email failed", error);
    return NextResponse.json({ error: "Report could not be sent. Please email support.ascendapp@gmail.com." }, { status: 502 });
  }
}

