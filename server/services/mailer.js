import crypto from 'node:crypto';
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
    pool: true,
    maxConnections: 3,
  });
  return transporter;
}

export async function sendOtpEmail({ to, name = 'Learner', otp }) {
  const { user } = getSmtpConfig();
  const tx = getTransporter();
  const safeName = String(name || 'Learner').trim();

  await tx.sendMail({
    from: `"RealVaastu" <${user}>`,
    replyTo: user,
    to,
    messageId: `<${crypto.randomUUID()}@gmail.com>`,
    subject: 'RealVaastu – Your Email Verification Code',
    text: `Hi ${safeName},\n\nYour RealVaastu verification code is: ${otp}\n\nPlease enter this 6-digit code to verify your email address. It will expire in 10 minutes.\n\nIf you did not request this, you can ignore this message.\n\nThanks,\nRealVaastu Team`,
    html: `
      <div style="font-family: Arial, Helvetica, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; color: #1f2937; line-height: 1.6;">
        <p style="margin: 0 0 12px; font-size: 16px; font-weight: 700; color: #0f5d2e;">RealVaastu</p>
        <p style="margin: 0 0 14px; font-size: 14px;">Hi ${safeName},</p>
        <p style="margin: 0 0 16px; font-size: 14px;">Use the verification code below to confirm your email address:</p>
        <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 14px 18px; text-align: center; font-size: 26px; font-weight: 700; letter-spacing: 6px; color: #0f5d2e;">
          ${otp}
        </div>
        <p style="margin: 16px 0 0; font-size: 13px; color: #4b5563;">This code is valid for 10 minutes.</p>
        <p style="margin: 14px 0 0; font-size: 12px; color: #6b7280;">If you did not request this code, please ignore this email.</p>
        <p style="margin: 16px 0 0; font-size: 13px; color: #374151;">Best regards,<br/>RealVaastu Support</p>
      </div>
    `,
  });
}

export async function sendPasswordResetEmail({ to, name = 'Learner', resetUrl, otp }) {
  const { user } = getSmtpConfig();
  const tx = getTransporter();
  const safeName = String(name || 'Learner').trim();

  await tx.sendMail({
    from: `"RealVaastu" <${user}>`,
    replyTo: user,
    to,
    messageId: `<${crypto.randomUUID()}@gmail.com>`,
    subject: 'RealVaastu – Reset Your Password',
    text: `Hi ${safeName},\n\nWe received a request to reset the password for your RealVaastu account.\n\nOpen this link to set a new password:\n${resetUrl}\n\nReset code (if needed): ${otp}\n\nThis link expires in 30 minutes. If you didn't request a password reset, you can ignore this email.\n\nBest regards,\nRealVaastu Support`,
    html: `
      <div style="font-family: Arial, Helvetica, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; color: #1f2937; line-height: 1.6;">
        <p style="margin: 0 0 12px; font-size: 16px; font-weight: 700; color: #0f5d2e;">RealVaastu</p>
        <p style="margin: 0 0 14px; font-size: 14px;">Hi ${safeName},</p>
        <p style="margin: 0 0 16px; font-size: 14px;">We received a request to reset the password for your RealVaastu account. Click the link below to set a new password:</p>
        <p style="margin: 18px 0;">
          <a href="${resetUrl}" style="display: inline-block; background: #0a5828; color: #ffffff; text-decoration: none; font-weight: 600; font-size: 14px; padding: 11px 22px; border-radius: 6px;">
            Reset Password
          </a>
        </p>
        <p style="margin: 0 0 8px; font-size: 12px; color: #4b5563;">Or paste this URL into your browser:</p>
        <p style="margin: 0 0 16px; font-size: 12px; color: #0f5d2e; word-break: break-all;">${resetUrl}</p>
        <p style="margin: 0; font-size: 12px; color: #6b7280;">This link is valid for 30 minutes. If you did not request this, you can safely ignore this email.</p>
        <p style="margin: 16px 0 0; font-size: 13px; color: #374151;">Best regards,<br/>RealVaastu Support</p>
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
