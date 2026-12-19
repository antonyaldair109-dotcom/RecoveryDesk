import { json } from './_paypal.mjs';

export default async () => json(200, {
  configurado: Boolean(
    process.env.PAYPAL_CLIENT_ID &&
    process.env.PAYPAL_CLIENT_SECRET &&
    process.env.PAYPAL_WEBHOOK_ID
  ),
  entorno: process.env.PAYPAL_ENV === 'live' ? 'live' : 'sandbox',
  webhookConfigurado: Boolean(process.env.PAYPAL_WEBHOOK_ID)
});
