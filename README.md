# BOSSA

Tienda de accesorios de moda para Argentina. La Fase 2 incorpora el catálogo público sobre la base de Next.js, la PWA y el modelo comercial.

## Desarrollo local

Requiere Node.js 24 y npm.

1. Ejecutar `npm ci`.
2. Copiar `.env.example` a `.env.local` cuando estén disponibles los servicios.
3. Ejecutar `npm run dev` y abrir [localhost:3000](http://localhost:3000).

La portada funciona sin servicios externos y muestra el estado de conexión del catálogo. Para consultar productos reales, configurar `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` en el entorno de compilación y desarrollo. Configurar `NEXT_PUBLIC_SITE_URL` con el dominio público para SEO. La base debe contener las tablas comerciales y categorías iniciales.

Las cuentas y los pedidos se incorporarán en las fases siguientes.

## Verificaciones

- `npm run typecheck` comprueba TypeScript.
- `npm run lint` ejecuta ESLint.
- `npm test` ejecuta las pruebas unitarias.
- `npm run build` compila Next.js.
- `npm run test:e2e` comprueba la portada compilada con Chrome instalado. Ejecutar después de la compilación.
- `npm run build:worker` genera el paquete para Workers.
- `npm run preview:worker` inicia la vista previa local de Workers.

Consultar [arquitectura](docs/ARCHITECTURE.md), [datos](docs/DATABASE.md) y [despliegue](docs/DEPLOYMENT.md).

La migración está pendiente de revisión de permisos y validación en Supabase. No se aplicó a ningún servicio remoto.
