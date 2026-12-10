@echo off
cd /d "%~dp0"
node "%~dp0scripts\setup-local.cjs" %*
set "setup_exit=%errorlevel%"
pause
exit /b %setup_exit%
