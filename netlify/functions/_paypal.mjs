export const json = (statusCode, body) => ({
  statusCode,
  headers: {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store'
  },
  body: JSON.stringify(body)
});

export function paypalBase() {
  return process.env.PAYPAL_ENV === 'live'
    ? 'https://api-m.paypal.com'
    : 'https://api-m.sandbox.paypal.com';
}

export async function accessToken() {
  const id = process.env.PAYPAL_CLIENT_ID;
  const secret = process.env.PAYPAL_CLIENT_SECRET;

  if (!id || !secret) {
    throw new Error('Faltan PAYPAL_CLIENT_ID o PAYPAL_CLIENT_SECRET');
  }

  const auth = Buffer.from(`${id}:${secret}`).toString('base64');

  const r = await fetch(`${paypalBase()}/v1/oauth2/token`, {
    method: 'POST',
    headers: {
      authorization: `Basic ${auth}`,
      'content-type': 'application/x-www-form-urlencoded'
    },
    body: 'grant_type=client_credentials'
  });

  const data = await r.json();

  if (!r.ok) {
    throw new Error(data.error_description || data.error || 'No se pudo autenticar con PayPal');
  }

  return data.access_token;
}

export async function paypalRequest(path, options = {}) {
  const token = await accessToken();

  const r = await fetch(`${paypalBase()}${path}`, {
    ...options,
    headers: {
      authorization: `Bearer ${token}`,
      'content-type': 'application/json',
      ...(options.headers || {})
    }
  });

  const data = r.status === 204 ? {} : await r.json().catch(() => ({}));

  if (!r.ok) {
    throw new Error(data.message || data.error_description || `PayPal respondió ${r.status}`);
  }

  return data;
}

export function store() {
  return import('@netlify/blobs').then(({ getStore }) =>
    getStore({ name: 'recoverydesk-paypal', consistency: 'strong' })
  );
}

export const safeError = e =>
  json(500, { error: e.message || 'Error interno' });
