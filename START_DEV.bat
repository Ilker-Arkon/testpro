@echo off
echo ==================================================
echo   TEST-PRO DASHBOARD PLUGIN - START
echo ==================================================
echo.
echo Starte den Entwicklungs-Server auf Port 5174...
echo.
start http://localhost:5174
npm run dev -- --port 5174
pause
