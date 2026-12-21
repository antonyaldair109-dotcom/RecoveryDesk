export async function onRequest({ env }) {
  return Response.json({
    configurado: Boolean(
      env.PAYPAL_CLIENT_ID &&
      env.PAYPAL_CLIENT_SECRET &&
      env.PAYPAL_WEBHOOK_ID
    ),
    entorno: env.PAYPAL_ENV === 'live' ? 'live' : 'sandbox',
    webhookConfigurado: Boolean(env.PAYPAL_WEBHOOK_ID)
  });
}
