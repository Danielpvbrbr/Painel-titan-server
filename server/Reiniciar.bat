@echo off
echo Encerrando processos Node.js existentes...
taskkill /F /IM node.exe >nul 2>&1

echo Iniciando servidor...
cd C:\Users\Pichau\Documents\Desenvolvimento\TicketCrontrol\server
npm run dev

pause
