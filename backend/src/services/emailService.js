import nodemailer from 'nodemailer';

function buildOtpHtml({ fullName, otp, expiresMinutes = 5, purpose = 'verification' }) {
  const safeName = String(fullName || 'Movie Lover').replace(/[<>&"']/g, '');
  const actionLabel = purpose === 'signup' ? 'Verify your SeatSphere account' : 'Sign in to SeatSphere';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>SeatSphere Verification Code</title>
</head>
<body style="margin:0;padding:0;background-color:#0a0a0b;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#f4f4f5;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:480px;background-color:#141416;border:1px solid #27272a;border-radius:20px;overflow:hidden;">
          <tr>
            <td style="padding:28px 28px 18px;border-bottom:1px solid #27272a;">
              <div style="font-size:20px;font-weight:800;letter-spacing:-0.02em;color:#ffffff;">
                Seat<span style="color:#ef4444;">Sphere</span>
              </div>
              <div style="margin-top:6px;font-size:12px;letter-spacing:0.12em;text-transform:uppercase;color:#a1a1aa;">
                ${actionLabel}
              </div>
            </td>
          </tr>
          <tr>
            <td style="padding:28px;">
              <p style="margin:0 0 14px;font-size:15px;line-height:1.6;color:#e4e4e7;">
                Hi ${safeName},
              </p>
              <p style="margin:0 0 22px;font-size:14px;line-height:1.6;color:#a1a1aa;">
                Use the 6-digit verification code below to continue. For your security, do not share this code with anyone.
              </p>
              <div style="margin:0 0 22px;padding:18px;border-radius:14px;background-color:#0a0a0b;border:1px solid #3f3f46;text-align:center;">
                <span style="font-size:32px;font-weight:800;letter-spacing:10px;color:#ffffff;font-family:monospace;">
                  ${otp}
                </span>
              </div>
              <p style="margin:0;font-size:13px;line-height:1.6;color:#a1a1aa;">
                This code expires in <strong style="color:#ffffff;">${expiresMinutes} minutes</strong>. If you did not request this code, you can safely ignore this email.
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding:16px 28px;background-color:#0f0f11;border-top:1px solid #27272a;font-size:12px;color:#71717a;">
              SeatSphere Security · Automated verification message
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function isEmailServiceConfigured() {
  const resendKey = (process.env.RESEND_API_KEY || '').trim();
  const smtpHost = (process.env.SMTP_HOST || '').trim();
  const smtpUser = (process.env.SMTP_USER || '').trim();
  const smtpPass = (process.env.SMTP_PASS || '').trim();
  return Boolean(resendKey || (smtpHost && smtpUser && smtpPass));
}

export async function sendOtpEmail({ to, fullName, otp, purpose = 'signup', expiresMinutes = 5 }) {
  const resendKey = (process.env.RESEND_API_KEY || '').trim();
  const from = (process.env.EMAIL_FROM || 'SeatSphere <onboarding@resend.dev>').trim();
  const subject = `${otp} is your SeatSphere verification code`;
  const html = buildOtpHtml({ fullName, otp, expiresMinutes, purpose });
  const text = `Hi ${fullName || 'there'}, your SeatSphere verification code is ${otp}. It expires in ${expiresMinutes} minutes.`;

  if (resendKey) {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ from, to: [to], subject, html, text }),
      signal: AbortSignal.timeout(10000),
    });

    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      const err = new Error(errBody.message || 'Failed to send verification email via Resend.');
      err.statusCode = 502;
      throw err;
    }
    return { provider: 'resend' };
  }

  const smtpHost = (process.env.SMTP_HOST || '').trim();
  const smtpPort = Number(process.env.SMTP_PORT || 587);
  const smtpUser = (process.env.SMTP_USER || '').trim();
  const smtpPass = (process.env.SMTP_PASS || '').trim();

  if (!smtpHost || !smtpUser || !smtpPass) {
    const err = new Error(
      'Email OTP service is not configured. Add RESEND_API_KEY or SMTP credentials in backend/.env.'
    );
    err.statusCode = 503;
    throw err;
  }

  const transporter = nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: smtpPort === 465,
    auth: {
      user: smtpUser,
      pass: smtpPass,
    },
  });

  await transporter.sendMail({
    from: (process.env.EMAIL_FROM || smtpUser).trim(),
    to,
    subject,
    text,
    html,
  });

  return { provider: 'smtp' };
}
