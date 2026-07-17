@echo off
setlocal

set "ROOT=%~dp0"
set "BACKEND_JAR=%ROOT%backend\target\demo-0.0.1-SNAPSHOT.jar"
set "FRONTEND_DIR=%ROOT%frontend"
set "LOG_DIR=%ROOT%logs"

:: Create logs folder
if not exist "%LOG_DIR%" mkdir "%LOG_DIR%"

:: Kill any previous instances on ports 8080 and 5173
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":8080 " 2^>nul') do (
    taskkill /PID %%a /F >nul 2>&1
)
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":5173 " 2^>nul') do (
    taskkill /PID %%a /F >nul 2>&1
)

:: Start Backend (Spring Boot JAR)
start "EnerVision-Backend" /MIN cmd /c "java -jar "%BACKEND_JAR%" > "%LOG_DIR%\backend.log" 2>&1"

:: Install frontend deps if node_modules missing
if not exist "%FRONTEND_DIR%\node_modules" (
    cd /d "%FRONTEND_DIR%"
    call npm install > "%LOG_DIR%\npm-install.log" 2>&1
)

:: Start Frontend (Vite dev server)
start "EnerVision-Frontend" /MIN cmd /c "cd /d "%FRONTEND_DIR%" && npm run dev > "%LOG_DIR%\frontend.log" 2>&1"

:: Wait for backend to be ready (up to 30 seconds)
set /a tries=0
:wait_backend
timeout /t 2 /nobreak >nul
set /a tries+=1
curl -s http://localhost:8080/api/auth/login >nul 2>&1
if %errorlevel% neq 0 (
    if %tries% lss 15 goto wait_backend
)

:: Wait for frontend to be ready
set /a tries=0
:wait_frontend
timeout /t 2 /nobreak >nul
set /a tries+=1
curl -s http://localhost:5173 >nul 2>&1
if %errorlevel% neq 0 (
    if %tries% lss 15 goto wait_frontend
)

:: Open browser
start "" "http://localhost:5173"

endlocal
