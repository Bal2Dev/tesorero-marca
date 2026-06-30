@echo off
cd /d D:\LogiaCanning\app
echo Iniciando modo desarrollo...
start "Backend/Frontend Dev" cmd /c "npm run portable:dev"
echo Servidores en http://localhost:3000
