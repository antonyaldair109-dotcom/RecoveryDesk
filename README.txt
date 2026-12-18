RECOVERYDESK + NETLIFY + PAYPAL (INTEGRACION INICIAL)

ESTRUCTURA
- index.html: interfaz de RecoveryDesk y botones de suscripcion.
- netlify/functions/: funciones de servidor para consultar estado, cancelar y verificar webhooks.
- netlify.toml: rutas /api hacia las funciones.
- package.json: dependencias.

ANTES DE PUBLICAR
1. El titular adulto de la cuenta PayPal debe confirmar que la cuenta puede recibir suscripciones comerciales y que los tres planes están activos.
2. Confirmar que el Client ID del HTML y los tres Plan IDs pertenecen al MISMO entorno: Sandbox o Live. No mezclar entornos.
3. En Netlify, importar el proyecto completo (no solo index.html) desde un repositorio Git o subir la carpeta/ZIP según la opción de deploy disponible.
4. En Site configuration > Environment variables, configurar:
   PAYPAL_CLIENT_ID = Client ID REST de la app PayPal
   PAYPAL_CLIENT_SECRET = Secret REST de la misma app (SECRETO; nunca ponerlo en HTML ni compartirlo)
   PAYPAL_ENV = sandbox (pruebas) o live (produccion)
   PAYPAL_WEBHOOK_ID = ID del webhook creado en el MISMO entorno
5. En PayPal Developer Dashboard > Apps & Credentials, crear un webhook con URL:
   https://TU-DOMINIO.netlify.app/api/paypal/webhook
   Suscribir al menos estos eventos:
   BILLING.SUBSCRIPTION.ACTIVATED
   BILLING.SUBSCRIPTION.CANCELLED
   BILLING.SUBSCRIPTION.SUSPENDED
   BILLING.SUBSCRIPTION.EXPIRED
   BILLING.SUBSCRIPTION.PAYMENT.FAILED
   PAYMENT.SALE.COMPLETED
   Copiar el Webhook ID a PAYPAL_WEBHOOK_ID en Netlify.
6. Tras cambiar variables, volver a desplegar el sitio.
7. Probar primero en Sandbox con compradores de prueba. No hacer cobros reales hasta validar el flujo completo.

ENDPOINTS
GET /api/paypal/status
GET /api/suscripcion/I-... 
POST /api/suscripcion/I-.../cancelar
POST /api/paypal/webhook (solo acepta eventos con firma PayPal válida)

LIMITACIONES IMPORTANTES
- Netlify Blobs guarda el último estado recibido por webhook. Esto NO reemplaza una base de datos multiusuario completa.
- Esta versión NO incluye registro/login, autorización por empresa, aislamiento multi-tenant, control de acceso a datos ni gestión completa de clientes.
- No se debe usar para guardar información real de clientes ni vender acceso como SaaS hasta implementar autenticación y autorización seguras, pruebas, privacidad, términos y controles antifraude.
- El webhook guarda estado de suscripción, pero no asigna una suscripción a una cuenta autenticada. La activación real por usuario requiere implementar identidad y asociación segura.
- El Client ID del SDK es público por diseño; el Client Secret nunca debe exponerse en el navegador.
