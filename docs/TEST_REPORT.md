# Informe de pruebas funcionales

## Resultados locales

- TypeScript y ESLint aprobados.
- 28 pruebas unitarias aprobadas, incluidas reglas comerciales ejecutadas en PostgreSQL WASM.
- 27 pruebas Playwright aprobadas en Chrome con tamaños de escritorio y móviles emulados.
- Compilaciones Next.js y OpenNext para Workers aprobadas.
- Prueba con PostgreSQL nativo y dos conexiones simultáneas aprobada. Una compra consumió la última unidad y la otra recibió el error de disponibilidad. El stock final fue cero.

Las migraciones se ejecutaron en bases temporales locales. La prueba nativa utiliza PostgreSQL 19 incluido en `embedded-postgres`. No se conectó a Supabase.

## Cobertura pendiente

- Recorrido de compra con productos, imágenes y pagos configurados en Supabase.
- Cuentas, historial privado y panel administrativo integrado.
- Carga y gestión de fotografías en R2.
- Instalación PWA y recorrido completo en Android y iPhone físicos, incluido Safari y teclado virtual.
- Métricas de rendimiento con catálogo y tráfico representativos.
- Revisión de permisos y seguridad antes de producción.

## Repetición

Ejecutar `npm test`, `npm run typecheck`, `npm run lint` y `npm run build`. Después ejecutar `npm run test:e2e` con Chrome instalado.

`npm run test:concurrency` crea y elimina una instancia temporal de PostgreSQL para la prueba de inventario. Requiere que el entorno permita iniciar el proceso local.
