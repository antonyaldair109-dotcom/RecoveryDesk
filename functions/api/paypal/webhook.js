import { json, paypalRequest } from '../../_paypal.js';

export async function onRequest({ request, env }) {
  if (request.method !== 'POST') {
    return json(405, { error: 'Método no permitido' });
  }

  try {
    const webhookId = env.PAYPAL_WEBHOOK_ID;

    if (!webhookId || !env.SUBSCRIPTIONS) {
      return json(503, {
        error: 'Webhook o almacenamiento no configurado.'
      });
    }

    const event = await request.json();
    const headers = request.headers;

    const verification = await paypalRequest(
      env,
      '/v1/notifications/verify-webhook-signature',
      {
        method: 'POST',
        body: JSON.stringify({
          auth_algo: headers.get('paypal-auth-algo'),
          cert_url: headers.get('paypal-cert-url'),
          transmission_id: headers.get('paypal-transmission-id'),
          transmission_sig: headers.get('paypal-transmission-sig'),
          transmission_time: headers.get('paypal-transmission-time'),
          webhook_id: webhookId,
          webhook_event: event
        })
      }
    );

    if (verification.verification_status !== 'SUCCESS') {
      return json(400, { error: 'Firma de webhook no válida.' });
    }

    const supported = new Set([
      'BILLING.SUBSCRIPTION.ACTIVATED',
      'BILLING.SUBSCRIPTION.CANCELLED',
      'BILLING.SUBSCRIPTION.SUSPENDED',
      'BILLING.SUBSCRIPTION.EXPIRED',
      'BILLING.SUBSCRIPTION.PAYMENT.FAILED'
    ]);

    if (!supported.has(event.event_type)) {
      return json(200, { recibido: true, procesado: false });
    }

    const resource = event.resource || {};

    const id =
      resource.id ||
      resource.billing_agreement_id ||
      resource.supplementary_data?.related_ids?.subscription_id;

    if (!id || !/^I-[A-Z0-9]+$/i.test(id)) {
      return json(400, { error: 'ID de suscripción no válido.' });
    }

    const statusByEvent = {
      'BILLING.SUBSCRIPTION.ACTIVATED': 'ACTIVE',
      'BILLING.SUBSCRIPTION.CANCELLED': 'CANCELLED',
      'BILLING.SUBSCRIPTION.SUSPENDED': 'SUSPENDED',
      'BILLING.SUBSCRIPTION.EXPIRED': 'EXPIRED',
      'BILLING.SUBSCRIPTION.PAYMENT.FAILED': 'PAST_DUE'
    };

    const record = {
      id,
      estado: statusByEvent[event.event_type],
      ultimoEvento: event.event_type,
      actualizado: new Date().toISOString()
    };

    await env.SUBSCRIPTIONS.put(
      `subscription:${id}`,
      JSON.stringify(record)
    );

    return json(200, { recibido: true });
  } catch (error) {
    return json(500, {
      error: 'No se pudo procesar la notificación.'
    });
  }
}
