import { json } from '../../_paypal.js';

export async function onRequest({ request, env, params }) {
  if (request.method !== 'GET') {
    return json(405, { error: 'Método no permitido' });
  }

  const id = params.id;

  if (!id || !/^I-[A-Z0-9]+$/i.test(id)) {
    return json(400, { error: 'ID de suscripción no válido' });
  }

  try {
    if (!env.SUBSCRIPTIONS) {
      return json(503, { error: 'Almacenamiento no configurado' });
    }

    const record = await env.SUBSCRIPTIONS.get(
      `subscription:${id}`,
      'json'
    );

    if (!record) {
      return json(200, {
        estado: 'PENDING_VERIFICATION',
        mensaje: 'Aún no hay confirmación del webhook.'
      });
    }

    return json(200, record);
  } catch (error) {
    return json(500, { error: 'No se pudo consultar la suscripción.' });
  }
}
