@echo off
title BeejToBaazar - AI Crop Disease Scanner
echo ========================================================
echo     Starting BeejToBaazar AI Crop Disease Scanner
echo ========================================================
echo.

echo Clearing any previous instances on ports 5000 and 5173...
powershell -NoProfile -Command "Get-NetTCPConnection -LocalPort 5000, 5173 -State Listen -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }"

echo [1/2] Starting Node.js Backend API Server (Port 5000)...
start "BeejToBaazar Backend API" cmd /k "cd /d %~dp0backend && node server.js"

ping 127.0.0.1 -n 3 >nul

echo [2/2] Starting React + Vite Frontend Server (Port 5173)...
start "BeejToBaazar Frontend" cmd /k "cd /d %~dp0frontend && npm run dev"

ping 127.0.0.1 -n 4 >nul

echo.
echo Opening the AI Crop Disease Scanner in your browser...
start http://localhost:5173/

echo ========================================================
echo   Scanner is running!
echo   Frontend : http://localhost:5173/
echo   Backend  : http://localhost:5000/
echo ========================================================
