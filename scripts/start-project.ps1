$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $PSScriptRoot
$backendRoot = 'D:\mahaseel-master'
$env:PATH = "D:\Docker\resources\bin;$env:PATH"
function Test-DockerReady {
    $previousPreference = $ErrorActionPreference
    $ErrorActionPreference = 'Continue'
    try {
        & docker info --format '{{.ServerVersion}}' *> $null
        return ($LASTEXITCODE -eq 0)
    } finally { $ErrorActionPreference = $previousPreference }
}
if (-not (Test-DockerReady)) {
    Start-Process -FilePath 'D:\Docker\Docker Desktop.exe' -WindowStyle Hidden
    $ready = $false
    for ($attempt = 0; $attempt -lt 60; $attempt++) {
        Start-Sleep -Seconds 2
        if (Test-DockerReady) { $ready = $true; break }
    }
    if (-not $ready) { throw 'Docker is not ready. Open Docker Desktop and retry.' }
}
& (Join-Path $PSScriptRoot 'start-local-services.ps1')
$logs = Join-Path $projectRoot 'downloads\startup'
New-Item -ItemType Directory -Path $logs -Force | Out-Null
function Start-Server($port, $directory, $arguments, $name) {
    if (Get-NetTCPConnection -State Listen -LocalPort $port -ErrorAction SilentlyContinue) {
        Write-Host "Port $port is already in use; leaving the process running."
        return
    }
    Start-Process -FilePath (Get-Command node.exe).Source -ArgumentList $arguments -WorkingDirectory $directory -WindowStyle Hidden -RedirectStandardOutput (Join-Path $logs "$name.log") -RedirectStandardError (Join-Path $logs "$name-error.log") | Out-Null
}
if (-not (Test-Path -LiteralPath (Join-Path $backendRoot 'dist\main.js'))) { throw 'Build the backend first: npm.cmd run build' }
Start-Server 3000 $backendRoot @('dist/main.js') 'backend'
Start-Server 3001 $projectRoot @('--max-old-space-size=768', 'node_modules/next/dist/bin/next', 'dev', '--webpack', '-p', '3001') 'frontend'
foreach ($port in @(3000, 3001)) {
    $ready = $false
    for ($attempt = 0; $attempt -lt 45; $attempt++) {
        if (Get-NetTCPConnection -State Listen -LocalPort $port -ErrorAction SilentlyContinue) { $ready = $true; break }
        Start-Sleep -Seconds 1
    }
    if (-not $ready) { throw "Server on port $port failed. Review $logs" }
}
Write-Host 'Project running: http://localhost:3001 | Mail: http://localhost:8025'
Write-Host "Logs: $logs"
