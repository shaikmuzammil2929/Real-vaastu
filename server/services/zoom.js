let cachedToken = null;
let tokenExpiresAt = 0;

const ZOOM_MEETING_URL_REGEX = /^https:\/\/([a-z0-9-]+\.)?zoom\.us\/(j|my)\/\d+/i;

export function isValidZoomJoinUrl(url) {
  const trimmed = String(url || '').trim();
  if (!trimmed || trimmed.includes('marketplace.zoom.us')) {
    return false;
  }
  return ZOOM_MEETING_URL_REGEX.test(trimmed);
}

export class ZoomDiagnosticError extends Error {
  constructor({ code, httpStatus, message, action }) {
    super(message);
    this.name = 'ZoomDiagnosticError';
    this.code = code;
    this.httpStatus = httpStatus;
    this.action = action;
  }
}

export function classifyZoomFailure(status, rawBody = '') {
  const normalized = String(rawBody).toLowerCase();

  if (
    normalized.includes('disabled') ||
    normalized.includes('deactivated') ||
    normalized.includes('app is not enabled') ||
    normalized.includes('suspended')
  ) {
    return {
      code: 'ZOOM_APP_DISABLED',
      httpStatus: 424,
      message: 'The app has been disabled by the developer in Zoom Marketplace.',
      action:
        'Open Zoom App Marketplace -> Manage -> Created Apps, activate/re-enable the Server-to-Server OAuth app, verify ZOOM_ACCOUNT_ID / ZOOM_CLIENT_ID / ZOOM_CLIENT_SECRET on the server, and restart.',
    };
  }

  if (status === 401 || normalized.includes('invalid_client')) {
    return {
      code: 'ZOOM_INVALID_CREDENTIALS',
      httpStatus: 401,
      message: 'Zoom rejected the OAuth credentials (invalid_client).',
      action:
        'Regenerate credentials in Zoom Server-to-Server OAuth and update server env vars.',
    };
  }

  if (status === 403 || normalized.includes('scope')) {
    return {
      code: 'ZOOM_MISSING_SCOPES',
      httpStatus: 403,
      message: 'Zoom app is missing required meeting scopes.',
      action:
        'Add meeting:write:admin (or meeting:write:user) and meeting:delete:admin scopes, then re-activate the app.',
    };
  }

  return {
    code: 'ZOOM_API_ERROR',
    httpStatus: status >= 400 ? status : 502,
    message: `Zoom API error (${status}): ${String(rawBody).slice(0, 300)}`,
    action: 'Check Zoom service status and verify the scheduled start_time ISO format.',
  };
}

function getZoomConfig() {
  return {
    accountId: (process.env.ZOOM_ACCOUNT_ID || '').trim(),
    clientId: (process.env.ZOOM_CLIENT_ID || '').trim(),
    clientSecret: (process.env.ZOOM_CLIENT_SECRET || '').trim(),
  };
}

export function isZoomConfigured() {
  const { accountId, clientId, clientSecret } = getZoomConfig();
  return Boolean(accountId && clientId && clientSecret);
}

export async function getZoomAccessToken() {
  const { accountId, clientId, clientSecret } = getZoomConfig();
  if (!accountId || !clientId || !clientSecret) {
    throw new ZoomDiagnosticError({
      code: 'ZOOM_CONFIG_MISSING',
      httpStatus: 500,
      message: 'Missing ZOOM_ACCOUNT_ID, ZOOM_CLIENT_ID, or ZOOM_CLIENT_SECRET.',
      action: 'Set all three Zoom Server-to-Server OAuth env vars and restart the backend.',
    });
  }

  if (cachedToken && Date.now() < tokenExpiresAt) {
    return cachedToken;
  }

  const basicAuth = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');
  const res = await fetch(
    `https://zoom.us/oauth/token?grant_type=account_credentials&account_id=${encodeURIComponent(accountId)}`,
    {
      method: 'POST',
      headers: {
        Authorization: `Basic ${basicAuth}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      cache: 'no-store',
    }
  );

  const rawText = await res.text();
  let data = {};
  try {
    data = JSON.parse(rawText);
  } catch {
    data = {};
  }

  if (!res.ok || !data.access_token) {
    throw new ZoomDiagnosticError(classifyZoomFailure(res.status, rawText));
  }

  cachedToken = data.access_token;
  tokenExpiresAt = Date.now() + Math.max(60, (data.expires_in || 3600) - 120) * 1000;
  return cachedToken;
}

export async function createZoomMeeting({ topic, startTime, durationMinutes = 90, agenda = '' }) {
  const token = await getZoomAccessToken();

  const body = {
    topic: topic || 'RealVaastu Live Class',
    type: 2,
    start_time: startTime || new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().replace(/\.\d{3}Z$/, 'Z'),
    duration: Number(durationMinutes) || 90,
    timezone: 'Asia/Kolkata',
    agenda: agenda || 'RealVaastu Live Interactive Session',
    settings: {
      host_video: true,
      participant_video: false,
      join_before_host: false,
      waiting_room: true,
      approval_type: 0,
      audio: 'both',
    },
  };

  const res = await fetch('https://api.zoom.us/v2/users/me/meetings', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
    cache: 'no-store',
  });

  const rawText = await res.text();
  let data = {};
  try {
    data = JSON.parse(rawText);
  } catch {
    data = {};
  }

  if (!res.ok || !data.join_url) {
    throw new ZoomDiagnosticError(classifyZoomFailure(res.status, rawText));
  }

  return {
    meetingId: String(data.id),
    topic: data.topic,
    joinUrl: String(data.join_url),
    startUrl: String(data.start_url || ''),
    password: String(data.password || ''),
    startTime: data.start_time,
    duration: data.duration,
  };
}

export function extractZoomMeetingId(url) {
  if (!url) return '';
  const match = String(url).match(/zoom\.us\/j\/(\d+)/i);
  return match ? match[1] : '';
}

export async function deleteZoomMeeting(meetingId) {
  if (!meetingId) return;
  const token = await getZoomAccessToken();
  const res = await fetch(
    `https://api.zoom.us/v2/meetings/${encodeURIComponent(meetingId)}`,
    {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    }
  );
  if (!res.ok && res.status !== 404) {
    const rawText = await res.text();
    throw new ZoomDiagnosticError(classifyZoomFailure(res.status, rawText));
  }
}

export async function checkZoomHealth() {
  if (!isZoomConfigured()) {
    return { configured: false, reachable: false, code: 'ZOOM_CONFIG_MISSING' };
  }
  try {
    await getZoomAccessToken();
    return { configured: true, reachable: true, provider: 'zoom_s2s_oauth' };
  } catch (err) {
    return {
      configured: true,
      reachable: false,
      code: err.code || 'ZOOM_API_ERROR',
      error: err.message,
      action: err.action || '',
    };
  }
}
