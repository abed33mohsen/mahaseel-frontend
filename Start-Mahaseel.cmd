@echo off
cd /d "%~dp0"
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\start-project.ps1"
set "launch_exit=%errorlevel%"
pause
exit /b %launch_exit%
