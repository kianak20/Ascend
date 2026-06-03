import { Resend } from "resend";

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;
const from = process.env.RESEND_FROM_EMAIL ?? "Ascend <onboarding@resend.dev>";
const resendTestRecipient = process.env.RESEND_TEST_RECIPIENT ?? "support.ascendapp@gmail.com";

function baseEmail({
  title,
  body,
  buttonText,
  buttonUrl
}: {
  title: string;
  body: string;
  buttonText: string;
  buttonUrl: string;
}) {
  return `
    <div style="margin:0;background:#f6f7fb;padding:32px 16px;font-family:Inter,Arial,sans-serif;color:#111827;">
      <div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e5e7eb;border-radius:12px;padding:28px;">
        <div style="width:44px;height:44px;border-radius:10px;background:#111827;color:#ffffff;display:grid;place-items:center;font-weight:900;font-size:20px;">A</div>
        <h1 style="margin:24px 0 10px;font-size:26px;line-height:1.2;color:#111827;">${title}</h1>
        <p style="margin:0 0 22px;font-size:15px;line-height:1.6;color:#4b5563;">${body}</p>
        <a href="${buttonUrl}" style="display:inline-block;background:#111827;color:#ffffff;text-decoration:none;border-radius:10px;padding:13px 18px;font-weight:800;font-size:14px;">${buttonText}</a>
        <p style="margin:24px 0 8px;font-size:13px;line-height:1.6;color:#6b7280;">If the button does not work, copy and paste this link into your browser:</p>
        <p style="word-break:break-all;margin:0;font-size:13px;line-height:1.6;color:#111827;">${buttonUrl}</p>
        <hr style="border:none;border-top:1px solid #e5e7eb;margin:26px 0 0;" />
        <p style="margin:16px 0 0;font-size:12px;color:#9ca3af;">Ascend accountability and life management</p>
      </div>
    </div>
  `;
}

async function sendEmail({ to, subject, html }: { to: string; subject: string; html: string }) {
  if (!resend) {
    console.log("Resend skipped: RESEND_API_KEY is not configured", { to, subject });
    return { skipped: true };
  }

  const isResendTestSender = from.includes("onboarding@resend.dev");
  const recipient = isResendTestSender && process.env.NODE_ENV !== "production" ? resendTestRecipient : to;

  if (recipient !== to) {
    console.log("Resend local test mode: redirecting email to verified test recipient", { intendedRecipient: to, recipient, subject });
  }

  const result = await resend.emails.send({ from, to: recipient, subject, html });
  console.log("Resend response", result);

  if (result.error) {
    const message = result.error.message;
    if (message.includes("only send testing emails")) {
      throw new Error(
        "Resend is in testing mode. Send to your verified Resend account email, or verify a domain in Resend and set RESEND_FROM_EMAIL."
      );
    }
    throw new Error(message);
  }
  return result;
}

export async function sendResetEmail(to: string, resetLink: string) {
  return sendEmail({
    to,
    subject: "Reset your Ascend password",
    html: baseEmail({
      title: "Reset your Ascend password",
      body: "We received a request to reset your password. This link expires in 1 hour. If you did not request this, you can ignore this email.",
      buttonText: "Reset password",
      buttonUrl: resetLink
    })
  });
}

export async function sendVerificationEmail(to: string, verificationLink: string) {
  return sendEmail({
    to,
    subject: "Verify your Ascend email",
    html: baseEmail({
      title: "Verify your Ascend email",
      body: "Confirm your email address so Ascend can keep your account secure.",
      buttonText: "Verify email",
      buttonUrl: verificationLink
    })
  });
}

export async function sendCheckInEmail(to: string, dashboardLink: string, message: string) {
  return sendEmail({
    to,
    subject: "Your group checked in on you",
    html: baseEmail({
      title: "Your group checked in on you",
      body: message,
      buttonText: "Open Ascend",
      buttonUrl: dashboardLink
    })
  });
}

export async function sendProblemReportEmail({
  name,
  email,
  message,
  pageUrl
}: {
  name: string;
  email: string;
  message: string;
  pageUrl: string;
}) {
  return sendEmail({
    to: "support.ascendapp@gmail.com",
    subject: "Ascend problem report",
    html: baseEmail({
      title: "New Ascend problem report",
      body: `
        <strong>Name:</strong> ${escapeHtml(name)}<br />
        <strong>Email:</strong> ${escapeHtml(email)}<br />
        <strong>Page:</strong> ${escapeHtml(pageUrl)}<br /><br />
        <strong>Message:</strong><br />
        ${escapeHtml(message).replace(/\n/g, "<br />")}
      `,
      buttonText: "Reply to user",
      buttonUrl: `mailto:${encodeURIComponent(email)}`
    })
  });
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
