import nodemailer from 'nodemailer';

let transporter = null;

function getSmtpConfig() {
  return {
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: Number(process.env.SMTP_PORT) || 465,
    user: process.env.SMTP_USER || '',
    pass: (process.env.SMTP_PASS || '').replace(/\s+/g, ''),
  };
}

export function isMailerConfigured() {
  const { user, pass } = getSmtpConfig();
  return Boolean(user && pass);
}

function getTransporter() {
  if (transporter) return transporter;
  const { host, port, user, pass } = getSmtpConfig();
  if (!user || !pass) {
    throw new Error('SMTP credentials are not configured.');
  }
  transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
  return transporter;
}

export async function sendOtpEmail({ to, name = 'Learner', otp }) {
  const { user } = getSmtpConfig();
  const tx = getTransporter();
  await tx.sendMail({
    from: `"RealVaastu" <${user}>`,
    to,
    subject: `${otp} is your RealVaastu verification OTP`,
    text: `Hello ${name},\n\nYour RealVaastu verification OTP is: ${otp}\n\nThis code is valid for 10 minutes.\n\nBalance Your Space • Enhance Your Life\nRealVaastu`,
    html: `
      <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 520px; margin: 0 auto; background: #FDF9EC; border: 1px solid #EAE2D3; border-radius: 16px; padding: 28px; color: #141916;">
        <h2 style="margin: 0 0 8px; color: #0F5D2E;">RealVaastu Verification Code</h2>
        <p style="margin: 0 0 18px; font-size: 14px; color: #4B5563;">Hello ${name}, use the OTP below to verify your email address:</p>
        <div style="background: #FFFFFF; border: 2px dashed #0F5D2E; border-radius: 12px; padding: 16px; text-align: center; font-size: 30px; font-weight: 800; letter-spacing: 8px; color: #0F5D2E;">
          ${otp}
        </div>
        <p style="margin: 18px 0 0; font-size: 12px; color: #6B7280;">This OTP expires in 10 minutes. If you didn't request this, you can safely ignore this email.</p>
      </div>
    `,
  });
}

export async function sendPasswordResetEmail({ to, name = 'Learner', resetUrl, otp }) {
  const { user } = getSmtpConfig();
  const tx = getTransporter();
  await tx.sendMail({
    from: `"RealVaastu" <${user}>`,
    to,
    subject: 'Reset your RealVaastu password',
    text: `Hello ${name},\n\nClick the link below to set a new password for your RealVaastu account:\n${resetUrl}\n\nAlternatively, your reset OTP is: ${otp}\n\nThis link expires in 30 minutes.\n\nRealVaastu`,
    html: `
      <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 520px; margin: 0 auto; background: #FDF9EC; border: 1px solid #EAE2D3; border-radius: 16px; padding: 28px; color: #141916;">
        <h2 style="margin: 0 0 8px; color: #0F5D2E;">Reset Your Password</h2>
        <p style="margin: 0 0 18px; font-size: 14px; color: #4B5563;">Hello ${name}, click the button below to create a new password for your RealVaastu account:</p>
        <div style="text-align: center; margin: 22px 0;">
          <a href="${resetUrl}" style="display: inline-block; background: #0A5828; color: #FFFFFF; text-decoration: none; font-weight: 700; font-size: 14px; padding: 12px 26px; border-radius: 999px;">
            Set New Password
          </a>
        </div>
        <p style="margin: 0 0 8px; font-size: 12px; color: #6B7280;">Or copy this link into your browser:</p>
        <p style="margin: 0 0 16px; font-size: 11px; color: #0F5D2E; word-break: break-all;">${resetUrl}</p>
        <p style="margin: 0; font-size: 12px; color: #6B7280;">This link is valid for 30 minutes.</p>
      </div>
    `,
  });
}

export async function checkMailerHealth() {
  if (!isMailerConfigured()) {
    return { configured: false, reachable: false };
  }
  try {
    await getTransporter().verify();
    return { configured: true, reachable: true, user: getSmtpConfig().user };
  } catch (err) {
    return { configured: true, reachable: false, error: err.message };
  }
}
