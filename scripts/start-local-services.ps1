$ErrorActionPreference = 'Stop'
& node (Join-Path $PSScriptRoot 'start-services.cjs')
if ($LASTEXITCODE -ne 0) { throw 'Local services failed to start.' }
