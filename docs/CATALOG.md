# Catálogo

## Rutas

- `/` muestra categorías, destacados y últimos ingresos.
- `/catalogo` permite buscar, filtrar y ordenar con parámetros de URL.
- `/categorias/[slug]` muestra una categoría y sus subcategorías.
- `/productos/[slug]` muestra la ficha, galería y productos relacionados.
- `/informacion/[slug]` contiene los textos informativos configurables en `src/features/information/pages.ts`.

El catálogo consulta productos publicados. Los agotados permanecen visibles. Las categorías se obtienen de Supabase y las fotografías se entregan desde las URL registradas en `product_images`.

## Configuración y límites

Las variables de ejemplo están en `.env.example`. Las variables `NEXT_PUBLIC_` se incorporan al compilar. No hay productos de demostración en producción.

Las imágenes usan carga diferida salvo la imagen principal de la ficha. Las variantes de tamaño se incorporarán con el flujo de carga de fotografías de administración. La portada conserva la composición tipográfica hasta disponer de una fotografía editorial aprobada.

Las pruebas unitarias comprueban filtros y consultas mediante dobles de prueba. Las pruebas de navegador comprueban navegación, formularios y recursos PWA en Chrome. La consulta a una instancia real de Supabase y la galería con fotografías reales requieren configurar el entorno y cargar productos.
