# Arquitectura

BOSSA utiliza un monolito modular con Next.js App Router, React y TypeScript. Los componentes de servidor servirán el contenido comercial y los componentes de cliente atenderán las interacciones. Supabase alojará PostgreSQL y las cuentas. R2 almacenará fotografías y Workers ejecutará la aplicación mediante OpenNext.

## Organización

- `src/app` contiene rutas y layouts.
- `src/components` contiene componentes reutilizables.
- `src/lib` contiene funciones comunes.
- `supabase` contiene migraciones y categorías iniciales.
- `tests` contiene pruebas unitarias y de navegador.

Los módulos de catálogo, cuentas, carrito, pedidos y administración se incorporarán progresivamente.

## Experiencia móvil

La interfaz parte de una columna y adapta la navegación y el banner a pantallas mayores. La PWA incluye manifest, iconos y registro del service worker en producción. El caché se limita a iconos, manifest y recursos estáticos de Next.js. Los datos de pedidos y las respuestas de formularios quedan fuera del caché.

Las pruebas actuales de navegador cubren tamaños de escritorio y móviles en Chrome. Quedan pendientes Safari real, Android real, instalación y los flujos comerciales completos.
