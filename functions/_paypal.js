export function paypalBase(env) {
  return env.PAYPAL_ENV === 'live'
    ? 'https://api-m.paypal.com'
    : 'https://api-m.sandbox.paypal.com';
}

export async function accessToken(env) {
  const id = env.PAYPAL_CLIENT_ID;
  const secret = env.PAYPAL_CLIENT_SECRET;

  if (!id || !secret) {
    throw new Error('Faltan las credenciales de PayPal');
  }

  const auth = btoa(`${id}:${secret}`);

  const response = await fetch(`${paypalBase(env)}/v1/oauth2/token`, {
    method: 'POST',
    headers: {
      authorization: `Basic ${auth}`,
      'content-type': 'application/x-www-form-urlencoded'
    },
    body: 'grant_type=client_credentials'
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error('No se pudo autenticar con PayPal');
  }

  return data.access_token;
}

export async function paypalRequest(env, path, options = {}) {
  const token = await accessToken(env);

  const response = await fetch(`${paypalBase(env)}${path}`, {
    ...options,
    headers: {
      authorization: `Bearer ${token}`,
      'content-type': 'application/json',
      ...(options.headers || {})
    }
  });

  const data = response.status === 204
    ? {}
    : await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || `PayPal respondió ${response.status}`);
  }

  return data;
}

export function json(status, body) {
  return Response.json(body, { status });
}

export function safeError(error) {
  return json(500, { error: error.message || 'Error interno' });
}
