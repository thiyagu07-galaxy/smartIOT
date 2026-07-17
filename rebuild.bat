@echo off
echo Rebuilding EnerVision AI Backend...
cd /d "%~dp0backend"

:: Stop running backend first
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":8080 " 2^>nul') do (
    taskkill /PID %%a /F >nul 2>&1
)

:: Build JAR (skip tests for speed)
call mvnw.cmd clean package -DskipTests

if %errorlevel% equ 0 (
    echo Build successful! Run EnerVision.vbs to start.
) else (
    echo Build FAILED. Check output above.
)
pause
