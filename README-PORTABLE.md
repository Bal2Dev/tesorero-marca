# Logia Jorge Canning — Modo Portable en D:\ (Windows)

## Requisitos Mínimos
- Windows 10 o superior.
- [Node.js 18+](https://nodejs.org/) y npm 9+ instalados.

## Instalación
1. Copiar la carpeta completa `LogiaCanning` a la raíz del disco `D:\`.
2. Ir a `D:\LogiaCanning\scripts\` y ejecutar con doble clic `00_setup_portable.bat`.

## Módulos y Modos de Ejecución

### Modo Desarrollo
- Ejecutar: `D:\LogiaCanning\scripts\01_dev_portable.bat`
- Acceso: `http://localhost:3000`

### Modo Producción
Para compilar y correr de forma optimizada:
1. Compilar: `D:\LogiaCanning\scripts\02_build_portable.bat`
2. Iniciar: `D:\LogiaCanning\scripts\03_start_portable.bat`
3. Usar en el navegador en `http://localhost:3000`

## Base de Datos
- **Motor:** SQLite local.
- **Ubicación:** `D:\LogiaCanning\data\app.db`
- **Resetear datos:** Si se necesita vaciar todo y volver a los datos de prueba, ejecutar `99_reset_db_portable.bat`.

## Troubleshooting y Seguridad
- Si el puerto 3000 está ocupado, cambiar `PORT` en `D:\LogiaCanning\app\.env.portable.win`.
- Para un uso 100% real, cambie el valor de `JWT_SECRET` en el archivo `.env.portable.win`.
