# Modelo comercial

La migración inicial define perfiles, categorías jerárquicas, productos, fotografías, direcciones, pedidos, detalles históricos, historial, movimientos y configuración comercial. El seed agrega las cuatro categorías solicitadas.

## Estado

Los archivos SQL son una propuesta inicial y todavía no se han ejecutado en Supabase. Antes de habilitar el acceso a datos reales quedan pendientes la configuración de permisos, las operaciones transaccionales de pedidos y cancelaciones, los límites de fotografías y la validación de jerarquías completas.

Los importes utilizan `numeric(14,2)`. Los pedidos conservan nombres, SKU, precios y dirección del momento de compra.
