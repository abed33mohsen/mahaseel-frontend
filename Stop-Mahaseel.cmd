@echo off
cd /d "%~dp0"
node "%~dp0scripts\stop-local.cjs"
set "stop_exit=%errorlevel%"
pause
exit /b %stop_exit%
