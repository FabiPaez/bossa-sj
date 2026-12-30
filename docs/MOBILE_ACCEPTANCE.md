# Aceptación móvil

La emulación de Chrome permite comprobar tamaños de pantalla. La aceptación final requiere Android con Chrome e iPhone con Safari físicos.

## Registro de cada sesión

Anotar fecha, versión de BOSSA, modelo, versión del sistema y navegador, orientación y tipo de conexión. Usar un entorno de prueba con productos y pedidos descartables. Registrar cada caso como aprobado, fallido o pendiente, con pasos y captura si corresponde.

## Recorrido por dispositivo

1. Abrir la portada en vertical y horizontal. Comprobar menú táctil, áreas seguras, legibilidad y ausencia de desplazamiento horizontal.
2. Abrir el catálogo, filtrar por categoría y precio, limpiar filtros y entrar en una ficha. Deslizar la galería y comprobar que las fotos cargan progresivamente.
3. Agregar un producto al carrito, modificar cantidades y eliminarlo. Comprobar los importes y volver al catálogo.
4. Iniciar el checkout con stock de prueba. Abrir el teclado en cada campo, revisar el desplazamiento y completar una compra. Comprobar que el pedido existe en el servidor antes de aprobar el caso.
5. Repetir con una conexión lenta. Desconectar antes de enviar el pedido y comprobar que no aparece una confirmación de compra. Reconectar y verificar el estado del pedido antes de repetir el envío.
6. Verificar registro, inicio de sesión y administración cuando estén integrados. Registrar los casos como pendientes mientras esas funciones no estén disponibles.
7. Instalar desde Chrome en Android. En iPhone, usar Compartir y Agregar a pantalla de inicio. Abrir BOSSA desde el icono y comprobar nombre, icono y navegación.

## Escritorio y tamaños adicionales

Ejecutar las pruebas de Chrome de escritorio y los tamaños emulados con `npm run test:e2e` después de compilar. Comprobar también tablet en ambas orientaciones. Registrar por separado las pruebas en Safari y otros navegadores objetivo.

## Resultado

No se han realizado aquí las pruebas físicas ni la instalación en dispositivos. La aceptación móvil queda pendiente hasta completar ambos recorridos y resolver los fallos críticos de navegación, autenticación o compra.
