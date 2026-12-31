@echo off
echo ============================================
echo TLC Tilt Guardian Dashboard - Quick Setup
echo ============================================
echo.

echo [1/3] Installing dependencies...
call npm install
if errorlevel 1 (
    echo ERROR: Failed to install dependencies
    echo Please ensure Node.js is installed: https://nodejs.org
    pause
    exit /b 1
)

echo.
echo [2/3] Dependencies installed successfully!
echo.

echo [3/3] Starting development server...
echo.
echo The dashboard will open in your browser automatically.
echo Make sure to use Chrome, Edge, or Opera (Web Serial API required).
echo.
echo Press Ctrl+C to stop the server when done.
echo.
pause

call npm run dev
