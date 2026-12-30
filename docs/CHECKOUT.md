# Carrito y checkout

El carrito conserva identificadores, cantidades y datos de presentación en almacenamiento local. No guarda datos del comprador. La pantalla del carrito consulta disponibilidad al abrirse.

El checkout de invitado envía la solicitud al servidor. La migración `202612300002_create_order.sql` define la operación transaccional que calcula importes, registra el pedido y descuenta inventario. El formulario conserva la misma solicitud durante un reintento de conexión y solo vacía el carrito después de recibir confirmación.

Las instrucciones comerciales opcionales se leen de `store_settings` con clave `payment_instructions`. Su valor contiene `bank_transfer`, `mercadopago_external` y, opcionalmente, `mercadopago_url`.

## Pendientes

- Validar la migración y la concurrencia con una instancia real de PostgreSQL.
- Completar la configuración de acceso a datos antes de habilitar pedidos reales.
- Integrar compras de usuarios registrados y consulta privada de pedidos cuando estén disponibles las cuentas.
- Incorporar la cancelación y restitución de stock en la administración.
- Probar el recorrido completo en dispositivos Android e iOS.

No se ejecutó la migración en Supabase ni se confirmó un pedido real en este entorno.
