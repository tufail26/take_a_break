import nodemailer from "nodemailer";

export function isSmtpConfigured(): boolean {
  return Boolean(
    process.env.SMTP_USER?.trim() && process.env.SMTP_APP_PASSWORD?.trim()
  );
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function sendPasswordResetEmail(params: {
  to: string;
  name: string;
  resetUrl: string;
}): Promise<void> {
  const user = process.env.SMTP_USER?.trim();
  const rawPass = process.env.SMTP_APP_PASSWORD?.trim();

  if (!user || !rawPass) {
    if (process.env.NODE_ENV !== "production") {
      console.log(`\n[DEV Password Reset] ${params.to}\n${params.resetUrl}\n`);
      return;
    }
    throw new Error("SMTP credentials are not configured.");
  }

  // Google displays App Passwords with spaces; strip them automatically.
  const pass = rawPass.replace(/\s+/g, "");
  const from = process.env.SMTP_FROM?.trim() || `"Take a Break" <${user}>`;

  const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: { user, pass },
  });

  const safeName = escapeHtml(params.name || "traveler");
  const safeUrl = escapeHtml(params.resetUrl);

  await transporter.sendMail({
    from,
    to: params.to,
    subject: "Reset your Take a Break password",
    text: [
      `Hi ${params.name || "traveler"},`,
      "",
      "We received a request to reset your Take a Break password.",
      `Reset your password using this link (valid for 30 minutes):`,
      params.resetUrl,
      "",
      "If you didn't request this, you can safely ignore this email.",
    ].join("\n"),
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; color: #0f172a;">
        <h2 style="margin: 0 0 12px; font-size: 20px;">Reset your password</h2>
        <p style="margin: 0 0 16px; font-size: 14px; line-height: 1.6; color: #334155;">
          Hi ${safeName}, we received a request to reset the password for your <strong>Take a Break</strong> account.
        </p>
        <p style="margin: 24px 0;">
          <a href="${safeUrl}" style="display: inline-block; background-color: #10b981; color: #ffffff; text-decoration: none; font-weight: 600; font-size: 14px; padding: 12px 20px; border-radius: 10px;">
            Reset password
          </a>
        </p>
        <p style="margin: 0 0 8px; font-size: 12px; color: #64748b;">
          This link expires in 30 minutes and can only be used once. If the button doesn't work, copy and paste this URL into your browser:
        </p>
        <p style="margin: 0 0 20px; font-size: 12px; word-break: break-all; color: #0f766e;">
          ${safeUrl}
        </p>
        <p style="margin: 0; font-size: 12px; color: #94a3b8;">
          If you didn't ask for a password reset, you can safely ignore this email.
        </p>
      </div>
    `,
  });
}
