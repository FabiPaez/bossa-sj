# Gestión comercial

Se incorporó un espacio de trabajo reutilizable con resumen, productos, categorías, fotografías, pedidos, clientes e instrucciones de pago. Sus componentes reciben datos y funciones de guardado desde un consumidor.

La migración `202612300003_order_updates.sql` propone cambios de estado y restitución de inventario al cancelar. La migración `202612300004_catalog_rules.sql` propone límites de galería y reglas de jerarquía.

## Estado de integración

El espacio de trabajo todavía no está publicado como ruta. Las operaciones de persistencia, el flujo de carga a R2 y la integración con cuentas siguen pendientes. Las migraciones no se ejecutaron en una base real.

El resumen requiere conjuntos completos de productos y pedidos para calcular totales. Al conectar una fuente paginada habrá que suministrar métricas agregadas desde la base.
