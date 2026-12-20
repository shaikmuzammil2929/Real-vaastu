const EXPO_PUSH_URL = 'https://exp.host/--/api/v2/push/send';

export function isValidExpoPushToken(token) {
  return typeof token === 'string' && /^(ExponentPushToken|ExpoPushToken)\[[^\]]+\]$/.test(token.trim());
}

/**
 * Sends push notifications via Expo Push Notification Service.
 * Returns { sent, failed, invalidTokens, tickets }.
 */
export async function sendExpoPushMessages(messages) {
  const validMessages = messages.filter((m) => isValidExpoPushToken(m.to));
  if (validMessages.length === 0) {
    return { sent: 0, failed: 0, invalidTokens: [], tickets: [] };
  }

  const invalidTokens = [];
  const tickets = [];
  let sent = 0;
  let failed = 0;

  // Expo Push API accepts batches up to 100 messages
  for (let i = 0; i < validMessages.length; i += 100) {
    const chunk = validMessages.slice(i, i + 100);
    try {
      const res = await fetch(EXPO_PUSH_URL, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Accept-encoding': 'gzip, deflate',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(chunk),
      });
      const json = await res.json().catch(() => ({}));
      const data = Array.isArray(json.data) ? json.data : [];

      data.forEach((ticket, idx) => {
        tickets.push(ticket);
        if (ticket.status === 'ok') {
          sent += 1;
        } else {
          failed += 1;
          if (ticket.details?.error === 'DeviceNotRegistered') {
            invalidTokens.push(chunk[idx].to);
          }
        }
      });
    } catch (err) {
      failed += chunk.length;
      tickets.push({ status: 'error', message: err.message });
    }
  }

  return { sent, failed, invalidTokens, tickets };
}
