import { json, paypalRequest, store, safeError } from './_paypal.mjs';

export default async (req) => {
  if (req.method !== 'POST') return json(405, { error: 'Método no permitido' });
  try {
    const webhookId = process.env.PAYPAL_WEBHOOK_ID;
    if (!webhookId) return json(503, { error: 'Falta configurar PAYPAL_WEBHOOK_ID' });
    const event = JSON.parse(req.body || '{}');
    const h = req.headers;
    const verification = await paypalRequest('/v1/notifications/verify-webhook-signature', {
      method: 'POST',
      body: JSON.stringify({
        auth_algo: h['paypal-auth-algo'],
        cert_url: h['paypal-cert-url'],
        transmission_id: h['paypal-transmission-id'],
        transmission_sig: h['paypal-transmission-sig'],
        transmission_time: h['paypal-transmission-time'],
        webhook_id: webhookId,
        webhook_event: event
      })
    });
    if (verification.verification_status !== 'SUCCESS') return json(400, { error: 'Firma de webhook no válida' });
    const resource = event.resource || {};
    const id = resource.id || resource.billing_agreement_id || resource.supplementary_data?.related_ids?.subscription_id;
    const supported = new Set([
      'BILLING.SUBSCRIPTION.ACTIVATED', 'BILLING.SUBSCRIPTION.CANCELLED',
      'BILLING.SUBSCRIPTION.SUSPENDED', 'BILLING.SUBSCRIPTION.EXPIRED',
      'BILLING.SUBSCRIPTION.PAYMENT.FAILED', 'PAYMENT.SALE.COMPLETED'
    ]);
    if (id && supported.has(event.event_type)) {
      let status = resource.status;
      if (event.event_type.endsWith('.ACTIVATED')) status = 'ACTIVE';
      if (event.event_type.endsWith('.CANCELLED')) status = 'CANCELLED';
      if (event.event_type.endsWith('.SUSPENDED')) status = 'SUSPENDED';
      if (event.event_type.endsWith('.EXPIRED')) status = 'EXPIRED';
      if (event.event_type.endsWith('.FAILED')) status = 'PAST_DUE';
      const db = await store();
      await db.setJSON(`subscription:${id}`, {
        id, estado: status || 'EVENT_RECEIVED', ultimoEvento: event.event_type,
        actualizado: new Date().toISOString()
      });
    }
    return json(200, { recibido: true });
  } catch (e) { return safeError(e); }
};
