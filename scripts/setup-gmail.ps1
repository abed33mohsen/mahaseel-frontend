param([string]$Sender)
$ErrorActionPreference = 'Stop'
if (-not $Sender) { $Sender = Read-Host 'Gmail sender address' }
$secret = Read-Host 'Google App Password (16 characters; input is hidden)' -AsSecureString
$pointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secret)
try {
  $password = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($pointer)
  $payload = @{ email = $Sender; appPassword = $password } | ConvertTo-Json -Compress
  $info = New-Object Diagnostics.ProcessStartInfo
  $info.FileName = (Get-Command node -ErrorAction Stop).Source
  $info.Arguments = '"' + (Join-Path $PSScriptRoot 'configure-gmail.cjs') + '"'
  $info.WorkingDirectory = Split-Path $PSScriptRoot -Parent
  $info.UseShellExecute = $false
  $info.CreateNoWindow = $true
  $info.RedirectStandardInput = $true
  $info.RedirectStandardOutput = $true
  $info.RedirectStandardError = $true
  $process = [Diagnostics.Process]::Start($info)
  $process.StandardInput.Write($payload)
  $process.StandardInput.Close()
  $output = $process.StandardOutput.ReadToEnd()
  $failure = $process.StandardError.ReadToEnd()
  $process.WaitForExit()
  $logFolder = Join-Path $info.WorkingDirectory 'downloads'
  [IO.Directory]::CreateDirectory($logFolder) | Out-Null
  $status = $output + $failure
  [IO.File]::WriteAllText((Join-Path $logFolder 'gmail-setup-status.txt'), $status)
  Write-Host $status
  $result = $process.ExitCode
  $process.Dispose()
} finally {
  [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($pointer)
  $password = $null; $payload = $null
  $secret.Dispose()
}
exit $result