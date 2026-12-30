# Lista de publicación

## Estado actual

- [x] Compilación Next.js.
- [x] Compilación OpenNext para Workers.
- [x] Pruebas comerciales locales y concurrencia.
- [ ] Cuentas y persistencia de perfiles y direcciones integradas.
- [ ] Panel administrativo integrado con datos reales.
- [ ] Fotografías y carga a R2 verificadas.
- [ ] Revisión de permisos y acceso privado completada.
- [ ] Migraciones verificadas en un entorno Supabase de prueba.
- [ ] Compras como invitado y registrado verificadas de extremo a extremo.
- [ ] Instalación PWA y compra verificadas en Android y iPhone físicos.
- [ ] Copias y restauración verificadas en un entorno independiente.
- [ ] Dominio, instrucciones de pago y textos comerciales definidos.
- [ ] Costos y cuotas revisados por el propietario.

## Secuencia de publicación

1. Completar los módulos pendientes y las pruebas de aceptación.
2. Preparar un proyecto Supabase y un bucket R2 exclusivos de staging.
3. Aplicar las migraciones versionadas en staging y cargar el seed de categorías.
4. Compilar con la configuración de staging y verificar la vista previa local.
5. Publicar el entorno de staging de Workers y comprobar catálogo, pedidos y administración con datos de prueba.
6. Verificar copias y restauración. Registrar resultados de aceptación móvil.
7. Preparar los recursos independientes de producción y revisar costos.
8. Publicar producción únicamente después de aprobar la lista completa.
9. Comprobar dominio, portada, catálogo, checkout y registros de operación.

## Comandos de compilación

```powershell
npm ci
npm run typecheck
npm run lint
npm test
npm run test:concurrency
npm run build:worker
npm run preview:worker
```

El archivo `wrangler.jsonc` incluye el entorno nombrado `staging`. La configuración pública de Next.js se fija durante la compilación y debe corresponder al entorno de destino.

No se realizaron publicaciones remotas. La configuración local actual no contiene un proyecto Supabase conectado ni una cuenta Cloudflare configurada.
