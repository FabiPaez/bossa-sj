# Copias de BOSSA

Los comandos crean copias nuevas con fecha y un identificador único. La carpeta `backups/` queda fuera de Git.

## Base de datos

Se necesitan `pg_dump` y `pg_restore` disponibles en el equipo. La versión de `pg_dump` debe ser compatible con la versión del servidor.

Con `BOSSA_BACKUP_DATABASE_URL` definido en el entorno, ejecutar:

```powershell
node scripts/backup.mjs database
```

El script genera un archivo en formato custom y comprueba su índice mediante `pg_restore --list`. Esa comprobación no sustituye una restauración de prueba. `BOSSA_BACKUP_DIR` permite elegir otra carpeta de destino.

Para verificar una restauración, utilizar una base nueva de pruebas y restaurar allí el archivo con `pg_restore`. Comparar cantidades de productos, pedidos, detalles y movimientos con el origen. Documentar la fecha y el resultado. Nunca usar una base productiva como destino de una prueba.

## Fotografías

Se necesita `rclone` con un origen R2 previamente disponible. Definir `BOSSA_BACKUP_R2_SOURCE` con el nombre del origen y bucket que corresponda, y ejecutar:

```powershell
node scripts/backup.mjs photos
```

El script copia los objetos a una carpeta nueva y compara origen y destino con `rclone check --one-way`. Una copia fallida puede dejar una carpeta parcial. Revisar el resultado antes de considerarla válida.

## Frecuencia propuesta

Realizar una copia diaria de la base y una copia de fotografías después de cambios de catálogo. Conservar copias independientes del equipo de trabajo. Acordar con el propietario la retención y comprobar restauraciones periódicamente.

Los scripts no están programados automáticamente. Las copias reales de Supabase y R2 siguen pendientes de configuración y verificación.
