@echo off
cd /d "%~dp0"
echo.
echo   Aurora Portfolio
echo   --------------------------------
echo   Site:    http://localhost:4173
echo   Editor:  Ctrl+Shift+E
echo   Server binds to 127.0.0.1 only - not visible on your network.
echo.
start "Aurora Portfolio Server" python serve.py
timeout /t 2 >nul
start "" http://localhost:4173
