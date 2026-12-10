param([string]$BackendPath)
$ErrorActionPreference = 'Stop'
$launcher = Join-Path $PSScriptRoot 'run-local.cjs'
if ($BackendPath) { & node $launcher --backend $BackendPath } else { & node $launcher }
if ($LASTEXITCODE -ne 0) { throw 'Project startup failed. Read the message above.' }
