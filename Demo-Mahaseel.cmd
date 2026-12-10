@echo off
cd /d "%~dp0"
node "%~dp0scripts\seed-demo.cjs"
set "demo_exit=%errorlevel%"
pause
exit /b %demo_exit%
