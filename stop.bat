@echo off
echo Stopping EnerVision AI...

:: Kill processes on port 8080 (backend)
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":8080 " 2^>nul') do (
    taskkill /PID %%a /F >nul 2>&1
)

:: Kill processes on port 5173 (frontend)
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":5173 " 2^>nul') do (
    taskkill /PID %%a /F >nul 2>&1
)

:: Kill by window title as fallback
taskkill /FI "WINDOWTITLE eq EnerVision-Backend" /F >nul 2>&1
taskkill /FI "WINDOWTITLE eq EnerVision-Frontend" /F >nul 2>&1

echo EnerVision AI stopped.
timeout /t 2 /nobreak >nul
