@echo off
cd /d D:\LogiaCanning\app
echo Iniciando app en produccion...
start "Produccion" cmd /c "npm run portable:start"
echo Servidor en http://localhost:3000
