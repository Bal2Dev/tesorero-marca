@echo off
SETLOCAL EnableDelayedExpansion
echo Verificando requisitos...
node -v >nul 2>&1
IF %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Node.js no encontrado. Descargalo de https://nodejs.org/ e instalalo.
    pause
    exit /b
)
npm -v >nul 2>&1
IF %ERRORLEVEL% NEQ 0 (
    echo [ERROR] npm no encontrado.
    pause
    exit /b
)
echo Requisitos verificados. Configurando app...
cd /d D:\LogiaCanning\app
IF NOT EXIST .env (copy .env.portable.win .env)
IF NOT EXIST D:\LogiaCanning\data (mkdir D:\LogiaCanning\data)
IF NOT EXIST D:\LogiaCanning\logs (mkdir D:\LogiaCanning\logs)
call npm run portable:install
call npm run portable:prisma:generate
call npm run portable:prisma:migrate
call npm run portable:seed
echo Setup Completo. 
pause
