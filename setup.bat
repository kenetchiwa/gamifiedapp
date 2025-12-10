@echo off
REM Quick start script for Windows
echo.
echo 🎮 Gamified Multiplayer Application - Quick Start
echo ==================================================
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Node.js is not installed
    echo Please download and install from: https://nodejs.org
    echo.
    pause
    exit /b 1
)

echo ✅ Node.js is installed
node --version
npm --version
echo.

REM Install server dependencies
echo 📦 Installing server dependencies...
cd server
call npm install
if errorlevel 1 (
    echo ❌ Failed to install server dependencies
    pause
    exit /b 1
)

REM Install client dependencies
echo 📦 Installing client dependencies...
cd ..\client
call npm install
if errorlevel 1 (
    echo ❌ Failed to install client dependencies
    pause
    exit /b 1
)

echo.
echo ✅ Installation complete!
echo.
echo 🚀 To start the application:
echo.
echo   PowerShell Terminal 1 (Backend):
echo   cd server; npm run dev
echo.
echo   PowerShell Terminal 2 (Frontend):
echo   cd client; npm start
echo.
echo   Then open http://localhost:3000 in your browser
echo.
pause
