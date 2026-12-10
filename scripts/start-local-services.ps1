$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $PSScriptRoot
$envPath = Join-Path $projectRoot '.env.infrastructure.local'
if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
    throw 'Docker Desktop must be installed and running before starting local services.'
}
if (-not (Test-Path -LiteralPath $envPath)) {
    $secretBytes = New-Object byte[] 32
    $generator = [System.Security.Cryptography.RandomNumberGenerator]::Create()
    try { $generator.GetBytes($secretBytes) } finally { $generator.Dispose() }
    $password = [Convert]::ToBase64String($secretBytes)
    [System.IO.File]::WriteAllText($envPath, "DB_PASSWORD=$password`n")
}
& docker compose --env-file $envPath -f (Join-Path $projectRoot 'compose.local.yaml') up -d --wait
if ($LASTEXITCODE -ne 0) { throw 'Local services failed to start. Review Docker output above.' }
Write-Host 'PostgreSQL and Redis are ready. Database credentials are in .env.infrastructure.local.'
