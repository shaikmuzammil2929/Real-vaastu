let cachedToken = null;
let tokenExpiresAt = 0;

function getZoomConfig() {
  return {
    accountId: process.env.ZOOM_ACCOUNT_ID || '',
    clientId: process.env.ZOOM_CLIENT_ID || '',
    clientSecret: process.env.ZOOM_CLIENT_SECRET || '',
  };
}

export function isZoomConfigured() {
  const { accountId, clientId, clientSecret } = getZoomConfig();
  return Boolean(accountId && clientId && clientSecret);
}

export async function getZoomAccessToken() {
  const { accountId, clientId, clientSecret } = getZoomConfig();
  if (!accountId || !clientId || !clientSecret) {
    throw new Error('Zoom Server-to-Server OAuth credentials are not configured.');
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
      },
    }
  );

  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.access_token) {
    throw new Error(data.reason || data.error || `Zoom OAuth failed (${res.status})`);
  }

  cachedToken = data.access_token;
  tokenExpiresAt = Date.now() + Math.max(60, (data.expires_in || 3600) - 120) * 1000;
  return cachedToken;
}

export async function createZoomMeeting({ topic, startTime, durationMinutes = 90, agenda = '' }) {
  const token = await getZoomAccessToken();

  const body = {
    topic: topic || 'RealVaastu Live Class',
    type: startTime ? 2 : 2,
    start_time: startTime || new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().replace(/\.\d{3}Z$/, 'Z'),
    duration: Number(durationMinutes) || 90,
    timezone: 'Asia/Kolkata',
    agenda: agenda || 'RealVaastu Live Interactive Session',
    settings: {
      host_video: true,
      participant_video: true,
      join_before_host: true,
      mute_upon_entry: true,
      waiting_room: false,
    },
  };

  const res = await fetch('https://api.zoom.us/v2/users/me/meetings', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.join_url) {
    throw new Error(data.message || `Failed to create Zoom meeting (${res.status})`);
  }

  return {
    meetingId: String(data.id),
    topic: data.topic,
    joinUrl: data.join_url,
    startUrl: data.start_url,
    password: data.password || '',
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
    }
  );
  if (!res.ok && res.status !== 404) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.message || `Zoom delete meeting failed (${res.status})`);
  }
}

export async function checkZoomHealth() {
  if (!isZoomConfigured()) {
    return { configured: false, reachable: false };
  }
  try {
    await getZoomAccessToken();
    return { configured: true, reachable: true };
  } catch (err) {
    return { configured: true, reachable: false, error: err.message };
  }
}
