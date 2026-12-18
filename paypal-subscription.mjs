import { json, paypalRequest, store, safeError } from './_paypal.mjs';
export default async (req) => {
  const id = new URL(req.url).searchParams.get('id');
  if (!id || !/^I-[A-Z0-9]+$/i.test(id)) return json(400, { error: 'ID de suscripción no válido' });
  try {
    if (req.method === 'POST') {
      await paypalRequest(`/v1/billing/subscriptions/${encodeURIComponent(id)}/cancel`, {
        method: 'POST', body: JSON.stringify({ reason: 'Cancelada desde RecoveryDesk' })
      });
      return json(202, { solicitado: true, mensaje: 'Solicitud de cancelación enviada a PayPal. El webhook confirmará el estado.' });
    }
    if (req.method !== 'GET') return json(405, { error: 'Método no permitido' });
    const db = await store();
    const record = await db.get(`subscription:${id}`, { type: 'json' });
    if (!record) return json(200, { estado: 'PENDING_VERIFICATION', mensaje: 'Aún no hay confirmación de webhook.' });
    return json(200, record);
  } catch (e) { return safeError(e); }
};
