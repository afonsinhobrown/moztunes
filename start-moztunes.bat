@echo off
echo ========================================
echo   MOZTUNES - Music Platform for Mozambique
echo ========================================
echo.
echo Starting all services for MozTunes...
echo.

REM Set working directory to project root
cd /d "%~dp0"

REM Check if Node.js is installed
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed or not in PATH.
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

REM Check if npm is installed
where npm >nul 2>nul
if %errorlevel% neq 0 (
    echo ERROR: npm is not installed or not in PATH.
    pause
    exit /b 1
)

echo [1/5] Checking dependencies...
cd backend
if not exist node_modules (
    echo Installing backend dependencies...
    call npm install
) else (
    echo Backend dependencies already installed.
)
cd ..

cd web
if not exist node_modules (
    echo Installing frontend dependencies...
    call npm install
) else (
    echo Frontend dependencies already installed.
)
cd ..

echo.
echo [2/5] Running database migrations...
cd backend
echo Running database migrations...
call node scripts/migrate.js
cd ..

echo.
echo [3/5] Starting Mock Pay Suite API (port 8000)...
start "Mock Pay Suite API" cmd /k "cd backend && echo Starting Mock Pay Suite API... && node scripts/mock-pay-suite.js"
timeout /t 3 /nobreak >nul

echo.
echo [4/5] Starting Backend API (port 4000)...
start "MozTunes Backend" cmd /k "cd backend && echo Starting Backend API... && npm run dev"
timeout /t 5 /nobreak >nul

echo.
echo [5/5] Starting Frontend (port 5173)...
start "MozTunes Frontend" cmd /k "cd web && echo Starting Frontend... && npm run dev"
timeout /t 5 /nobreak >nul

echo.
echo ========================================
echo   ALL SERVICES STARTED SUCCESSFULLY!
echo ========================================
echo.
echo Services:
echo   - Mock Pay Suite API: http://localhost:8000
echo   - Backend API:        http://localhost:4000
echo   - Frontend:           http://localhost:5173
echo.
echo API Endpoints:
echo   - Health check:       http://localhost:4000/api/health
echo   - Mock API health:    http://localhost:8000/health
echo.
echo To test the payment flow:
echo   1. Open http://localhost:5173 in browser
echo   2. Register a new user
echo   3. Browse to a paid album (ID: 1)
echo   4. Select MPesa/EMola payment
echo   5. Confirm payment in Mock API
echo.
echo Press any key to open the frontend in browser...
pause >nul

start http://localhost:5173

echo.
echo ========================================
echo   MozTunes is now running!
echo ========================================
echo.
echo To stop all services, close the three CMD windows.
echo.
echo Press any key to exit this script...
pause >nul