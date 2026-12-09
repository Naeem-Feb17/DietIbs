import type { PushSubscription } from 'web-push';

const googleHosts = new Set(['fcm.googleapis.com', 'android.googleapis.com', 'jmt17.google.com']);

export function validSubscription(input: PushSubscription | null): input is PushSubscription {
  if (!input || typeof input.endpoint !== 'string' || input.endpoint.length > 2048) return false;
  try {
    const endpoint = new URL(input.endpoint);
    const host = endpoint.hostname;
    const google = googleHosts.has(host) && /^\/(?:fcm\/send|wp)\/.+/.test(endpoint.pathname);
    const supported = google || host === 'updates.push.services.mozilla.com'
      || host.endsWith('.push.apple.com') || host.endsWith('.notify.windows.com');
    return supported && endpoint.protocol === 'https:' && !endpoint.port && !endpoint.username && !endpoint.password
      && typeof input.keys?.auth === 'string' && /^[\w-]{22}$/.test(input.keys.auth)
      && typeof input.keys?.p256dh === 'string' && /^[\w-]{87}$/.test(input.keys.p256dh);
  } catch {
    return false;
  }
}
