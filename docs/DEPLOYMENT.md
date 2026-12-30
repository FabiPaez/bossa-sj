# Entornos y despliegue

## GitHub Pages

GitHub Pages ofrece alojamiento estático y excluye expresamente el uso como hosting de tiendas en línea. BOSSA también necesita ejecutar las rutas de disponibilidad y checkout de Next.js en el servidor. Por estos motivos no se publica la tienda en GitHub Pages.

La publicación prevista sigue siendo Cloudflare Workers con OpenNext, junto con Supabase y R2. El repositorio de GitHub conserva el código fuente.

Referencias [límites de GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) y [exportación estática de Next.js](https://nextjs.org/docs/app/guides/static-exports).

## Estado actual

La portada publicada en [bossa-sj.fitobiopaez.workers.dev](https://bossa-sj.fitobiopaez.workers.dev/) respondió correctamente en la consulta pública. El catálogo abrió y mostró el mensaje de error de carga. Esta observación no permite determinar la causa ni confirma la conexión a Supabase.

La base remota y el flujo completo de compra todavía requieren validación en el entorno publicado.

La compilación de OpenNext y la vista previa local de Workers se comprobaron en Windows. La simulación de publicación de staging con Wrangler también terminó correctamente. OpenNext advierte que su compatibilidad con Windows es parcial y recomienda WSL para mayor previsibilidad. No se publicó ningún entorno remoto.

## Configuración

Las variables disponibles figuran en `.env.example`. Los valores de Supabase, R2 y dominio los proporciona el propietario. El proyecto de desarrollo y el de producción deben usar recursos separados.

Para validar el paquete local, ejecutar `npm run build:worker` y `npm run preview:worker`. La publicación queda para la fase de despliegue, una vez completados los módulos y las verificaciones pendientes.

## Costos

Workers Paid tiene un mínimo publicado de USD 5 mensuales. R2 Standard incluye 10 GB-mes, un millón de operaciones clase A y diez millones clase B al mes. Supabase Free incluye 500 MB de base y 5 GB de salida. Revisar las cuotas vigentes antes de publicar.

Supabase Free no incluye backups automáticos diarios. Antes de operar con datos reales se deberá establecer un procedimiento de exportación y restauración de la base y de copia de fotografías.

Los procedimientos y scripts están en [BACKUPS.md](BACKUPS.md). La secuencia de publicación y los pendientes están en [RELEASE_CHECKLIST.md](RELEASE_CHECKLIST.md). El seguimiento de cuotas está en [COSTS.md](COSTS.md).

## Verificación desde GitHub

El flujo **Verificar BOSSA** se inicia manualmente desde la pestaña Actions. Ejecuta tipos, linter, pruebas comerciales, concurrencia, compilación de Workers y pruebas de navegador. Utiliza datos locales descartables y no publica servicios.

La ejecución consume minutos de GitHub Actions según el plan del repositorio. La primera ejecución remota queda pendiente de comprobar.

Fuentes [Workers](https://developers.cloudflare.com/workers/platform/pricing/), [R2](https://developers.cloudflare.com/r2/pricing/) y [Supabase](https://supabase.com/pricing).
