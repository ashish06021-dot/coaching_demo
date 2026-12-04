@echo off
title Coaching Demo - Desktop Application
cd /d "%~dp0"

if not exist "node_modules" (
    echo Installing dependencies for first launch...
    call npm.cmd install
)

if not exist "dist\index.html" (
    echo Building frontend application...
    call npm.cmd run build
)

netstat -ano | findstr ":4000 " | findstr "LISTENING" >nul 2>&1
if %errorlevel% neq 0 (
    start "Coaching Demo Engine" /min cmd /c "node_modules\.bin\tsx.cmd server/index.ts"
    powershell -NoProfile -Command "for ($i=0; $i -lt 30; $i++) { try { $r = Invoke-WebRequest -Uri 'http://localhost:4000/api/health' -UseBasicParsing -TimeoutSec 1; if ($r.StatusCode -eq 200) { break } } catch {}; Start-Sleep -Milliseconds 400 }"
)

if exist "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" (
    start "" "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" --app=http://localhost:4000 --window-size=1440,920
    exit /b 0
)
if exist "C:\Program Files\Microsoft\Edge\Application\msedge.exe" (
    start "" "C:\Program Files\Microsoft\Edge\Application\msedge.exe" --app=http://localhost:4000 --window-size=1440,920
    exit /b 0
)
if exist "C:\Program Files\Google\Chrome\Application\chrome.exe" (
    start "" "C:\Program Files\Google\Chrome\Application\chrome.exe" --app=http://localhost:4000 --window-size=1440,920
    exit /b 0
)
start "" "http://localhost:4000"
