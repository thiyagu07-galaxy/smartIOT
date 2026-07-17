@echo off
title EnerVision AI - Launcher
color 0A

echo.
echo  ==========================================
echo   EnerVision AI - Starting Platform...
echo  ==========================================
echo.

set "ROOT=%~dp0"
set "BACKEND_JAR=%ROOT%backend\target\demo-0.0.1-SNAPSHOT.jar"
set "FRONTEND_DIR=%ROOT%frontend"

:: ── Kill anything already on port 8080 or 5173 ──
echo  [1/4] Clearing ports...
for /f "tokens=5" %%a in ('netstat -aon 2^>nul ^| findstr ":8080 "') do taskkill /PID %%a /F >nul 2>&1
for /f "tokens=5" %%a in ('netstat -aon 2^>nul ^| findstr ":5173 "') do taskkill /PID %%a /F >nul 2>&1

:: ── Start Backend in a new terminal window ──
echo  [2/4] Starting Backend (Spring Boot)...
start "EnerVision - Backend" cmd /k "color 0B && echo  EnerVision Backend Starting... && java -jar "%BACKEND_JAR%""

:: ── Install frontend node_modules if missing ──
echo  [3/4] Starting Frontend (Vite)...
if not exist "%FRONTEND_DIR%\node_modules" (
    echo  Installing frontend dependencies, please wait...
    cd /d "%FRONTEND_DIR%"
    call npm install
)

:: ── Start Frontend in a new terminal window ──
start "EnerVision - Frontend" cmd /k "color 0E && echo  EnerVision Frontend Starting... && cd /d "%FRONTEND_DIR%" && npm run dev"

:: ── Wait for backend to be ready (max 40 seconds) ──
echo  [4/4] Waiting for servers to be ready...
set /a count=0
:wait_loop
timeout /t 2 /nobreak >nul
set /a count+=1
curl -s http://localhost:8080 >nul 2>&1
if %errorlevel% equ 0 goto open_browser
curl -s http://localhost:5173 >nul 2>&1
if %errorlevel% equ 0 goto open_browser
if %count% lss 20 goto wait_loop

:open_browser
:: ── Open browser ──
echo.
echo  ==========================================
echo   Opening http://localhost:5173
echo  ==========================================
echo.
timeout /t 3 /nobreak >nul
start "" "http://localhost:5173"

echo  Both servers are running.
echo  Close the Backend and Frontend windows to stop.
echo.
pause
