import { json, paypalRequest } from '../../../_paypal.js';

export async function onRequest({ request, env, params }) {
  if (request.method !== 'POST') {
    return json(405, { error: 'Método no permitido' });
  }

  const id = params.id;

  if (!id || !/^I-[A-Z0-9]+$/i.test(id)) {
    return json(400, { error: 'ID de suscripción no válido' });
  }

  try {
    await paypalRequest(
      env,
      `/v1/billing/subscriptions/${encodeURIComponent(id)}/cancel`,
      {
        method: 'POST',
        body: JSON.stringify({
          reason: 'Cancelada desde RecoveryDesk'
        })
      }
    );

    return json(202, {
      solicitado: true,
      mensaje: 'Solicitud enviada a PayPal.'
    });
  } catch (error) {
    return json(500, {
      error: 'No se pudo solicitar la cancelación.'
    });
  }
}
