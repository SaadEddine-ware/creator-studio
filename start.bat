@echo off
title Creator Studio
color 0A
cls

echo ========================================
echo   Creator Studio - Starting...
echo ========================================
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not installed!
    echo.
    echo Please install Node.js from: https://nodejs.org
    echo Download the LTS version and run the installer.
    echo.
    pause
    exit /b 1
)

REM Check Node.js version
for /f "tokens=1 delims=." %%a in ('node -v') do set NODE_VER=%%a
echo [OK] Node.js detected

REM Check if Ollama is running
curl -s http://localhost:11434/api/tags >nul 2>nul
if %errorlevel% neq 0 (
    echo [WARNING] Ollama is not running!
    echo.
    echo   To use AI features, install and start Ollama:
    echo   1. Visit: https://ollama.com
    echo   2. Download and install Ollama
    echo   3. Run: ollama pull llama3.2
    echo   4. Ollama will start automatically
    echo.
    echo   Continuing anyway...
    echo.
)

REM Install dependencies if node_modules doesn't exist
if not exist "node_modules" (
    echo [SETUP] Installing dependencies...
    call npm install
    echo [OK] Dependencies installed
    echo.
)

echo [START] Launching Creator Studio...
echo [INFO] The app will open in your browser at http://localhost:3000
echo [INFO] Press Ctrl+C to stop the server
echo.

call npm run dev
