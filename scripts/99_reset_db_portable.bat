@echo off
echo ATENCION: Esto borrara todos los datos de la base de datos portable.
pause
cd /d D:\LogiaCanning\app
IF EXIST D:\LogiaCanning\data\app.db (del /q D:\LogiaCanning\data\app.db)
call npm run portable:prisma:migrate
call npm run portable:seed
echo Reset completo.
pause
