@echo off
echo Deteniendo el servidor de William Blake...

:: Busca y detiene el proceso de Node.js que este corriendo en el puerto 3000
FOR /F "tokens=5" %%T IN ('netstat -a -n -o ^| findstr :3000') DO (
    echo Matando proceso PID: %%T
    taskkill /F /PID %%T >nul 2>&1
)

echo Servidor detenido correctamente.
pause
