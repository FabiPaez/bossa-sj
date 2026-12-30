# Modelo comercial

La migración inicial define perfiles, categorías jerárquicas, productos, fotografías, direcciones, pedidos, detalles históricos, historial, movimientos y configuración comercial. El seed agrega las cuatro categorías solicitadas.

## Estado

Las cuatro migraciones se ejecutaron en PostgreSQL local durante las pruebas comerciales. Incluyen creación transaccional de pedidos, restitución de stock al cancelar y reglas de catálogo. El seed agrega las categorías iniciales.

Todavía no se aplicaron al proyecto remoto de Supabase. La prueba comercial local no confirma la integración completa con Supabase ni la disponibilidad de las pantallas de administración y cuentas.

Los importes utilizan `numeric(14,2)`. Los pedidos conservan nombres, SKU, precios y dirección del momento de compra.
