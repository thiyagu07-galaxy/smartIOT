@echo off
title EnerVision AI - Stop
color 0C

echo.
echo  Stopping EnerVision AI...
echo.

:: Kill by port
for /f "tokens=5" %%a in ('netstat -aon 2^>nul ^| findstr ":8080 "') do taskkill /PID %%a /F >nul 2>&1
for /f "tokens=5" %%a in ('netstat -aon 2^>nul ^| findstr ":5173 "') do taskkill /PID %%a /F >nul 2>&1

:: Kill by window title
taskkill /FI "WINDOWTITLE eq EnerVision - Backend" /F >nul 2>&1
taskkill /FI "WINDOWTITLE eq EnerVision - Frontend" /F >nul 2>&1

echo  All servers stopped.
echo.
timeout /t 2 /nobreak >nul
