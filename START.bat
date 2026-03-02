@echo off
chcp 65001 >nul 2>&1
title Quan Ly Vat Tu - Server

echo.
echo  ========================================
echo   QUAN LY VAT TU - KHOI DONG SERVER
echo  ========================================
echo.

where node >nul 2>&1
if %errorlevel% neq 0 (
    echo  [LOI] Chua cai Node.js!
    echo  Tai tai: https://nodejs.org
    echo.
    pause
    exit /b
)

echo  [OK] Node.js da san sang
echo  [OK] Dang khoi dong server...
echo  [OK] Mo trinh duyet: http://localhost:3000
echo.
echo  Nhan Ctrl+C de dung server
echo.

start /b cmd /c "timeout /t 2 /nobreak >nul && start http://localhost:3000"

node server.js

pause
