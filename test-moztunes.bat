@echo off
echo ========================================
echo   MOZTUNES - Quick Test Script
echo ========================================
echo.
echo Testing MozTunes services...
echo.

REM Set working directory to project root
cd /d "%~dp0"

echo [1/6] Testing Mock Pay Suite API (port 8000)...
curl -s http://localhost:8000/health > nul
if %errorlevel% equ 0 (
    echo   ✓ Mock Pay Suite API is running
) else (
    echo   ✗ Mock Pay Suite API is NOT running
    echo   Start it with: cd backend && node scripts/mock-pay-suite.js
)

echo.
echo [2/6] Testing Backend API (port 4000)...
curl -s http://localhost:4000/api/health > nul
if %errorlevel% equ 0 (
    echo   ✓ Backend API is running
) else (
    echo   ✗ Backend API is NOT running
    echo   Start it with: cd backend && npm run dev
)

echo.
echo [3/6] Testing Frontend (port 5173)...
timeout /t 2 /nobreak >nul
tasklist | findstr /i "node" > nul
if %errorlevel% equ 0 (
    echo   ✓ Frontend dev server is running (likely)
) else (
    echo   ✗ Frontend may not be running
    echo   Start it with: cd web && npm run dev
)

echo.
echo [4/6] Testing database connection...
cd backend
node -e "const { query } = require('./src/lib/db'); (async () => { try { await query('SELECT 1'); console.log('   ✓ Database connected'); } catch (err) { console.log('   ✗ Database error:', err.message); } })();" 2>nul
cd ..

echo.
echo [5/6] Testing payment flow simulation...
echo Creating test user and order...
cd backend
node -e "
const axios = require('axios');
(async () => {
  try {
    // Create test user
    const registerRes = await axios.post('http://localhost:4000/api/auth/register', {
      name: 'Test User',
      email: 'test' + Date.now() + '@example.com',
      password: 'password123',
      role: 'fan'
    });
    
    const token = registerRes.data.token;
    console.log('   ✓ Test user created');
    
    // Try to create order
    try {
      const orderRes = await axios.post('http://localhost:4000/api/orders', {
        items: [{ itemType: 'album', itemId: '1', quantity: 1, unitPrice: 250 }],
        paymentMethod: 'mpesa'
      }, {
        headers: { Authorization: 'Bearer ' + token }
      });
      console.log('   ✓ Order creation works');
    } catch (orderErr) {
      console.log('   ⚠ Order creation failed (may need database setup):', orderErr.response?.data?.error || orderErr.message);
    }
  } catch (err) {
    console.log('   ✗ Test failed:', err.message);
  }
})();
" 2>nul
cd ..

echo.
echo [6/6] Opening services in browser...
echo.
echo Services URLs:
echo   - Frontend:           http://localhost:5173
echo   - Backend API docs:   http://localhost:4000/api/health
echo   - Mock Pay Suite:     http://localhost:8000
echo.

set /p openBrowser="Open frontend in browser? (Y/N): "
if /i "%openBrowser%"=="Y" (
    start http://localhost:5173
)

echo.
echo ========================================
echo   TEST COMPLETE
echo ========================================
echo.
echo If all tests passed, MozTunes is ready!
echo.
echo To run the complete system:
echo   1. Double-click start-moztunes.bat
echo   2. Or manually start:
echo      - Mock API: cd backend && node scripts/mock-pay-suite.js
echo      - Backend:  cd backend && npm run dev
echo      - Frontend: cd web && npm run dev
echo.
pause