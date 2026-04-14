param(
  [switch]$Restart
)

$ErrorActionPreference = "Stop"

$projectRoot = Split-Path -Parent $PSScriptRoot
$backendRoot = Join-Path $projectRoot "backend"

function Read-DotEnv {
  param([string]$Path)
  $map = @{}
  if (-not (Test-Path $Path)) { return $map }

  foreach ($line in Get-Content $Path) {
    $trimmed = $line.Trim()
    if (-not $trimmed) { continue }
    if ($trimmed.StartsWith("#")) { continue }
    if (-not $trimmed.Contains("=")) { continue }

    $parts = $trimmed.Split("=", 2)
    $key = $parts[0].Trim()
    $value = $parts[1].Trim()
    if ($value.StartsWith('"') -and $value.EndsWith('"')) {
      $value = $value.Substring(1, $value.Length - 2)
    }
    $map[$key] = $value
  }
  return $map
}

function Stop-PortIfRequested {
  param([int]$Port)
  if (-not $Restart) { return }
  $listeners = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue
  if ($listeners) {
    $ids = $listeners | Select-Object -ExpandProperty OwningProcess -Unique
    foreach ($id in $ids) {
      Stop-Process -Id $id -Force -ErrorAction SilentlyContinue
      Write-Host "Stopped process on port $Port (PID $id)"
    }
  }
}

function Show-PortOwner {
  param([int]$Port)
  $listener = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue | Select-Object -First 1
  if (-not $listener) { return $null }
  try {
    $proc = Get-Process -Id $listener.OwningProcess -ErrorAction Stop
    return "$($proc.ProcessName) (PID $($proc.Id))"
  } catch {
    return "PID $($listener.OwningProcess)"
  }
}

function Get-PythonExe {
  if (Get-Command python -ErrorAction SilentlyContinue) { return "python" }
  if (Get-Command py -ErrorAction SilentlyContinue) { return "py" }
  return $null
}

function Is-PortListening {
  param([int]$Port)
  return [bool](Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue)
}

Stop-PortIfRequested -Port 5001
Stop-PortIfRequested -Port 5000
Stop-PortIfRequested -Port 5500
Start-Sleep -Milliseconds 800

# Node backend (5001)
if (-not (Is-PortListening -Port 5001)) {
  Start-Process -FilePath "node" `
    -ArgumentList "server.js" `
    -WorkingDirectory $projectRoot `
    -RedirectStandardOutput (Join-Path $projectRoot "server.out.log") `
    -RedirectStandardError (Join-Path $projectRoot "server.err.log") `
    | Out-Null
  Start-Sleep -Seconds 1
}

# Flask backend (5000)
if (-not (Is-PortListening -Port 5000)) {
  $pythonExe = Get-PythonExe
  if ($pythonExe) {
    $backendEnv = Read-DotEnv -Path (Join-Path $backendRoot ".env")
    $rootEnv = Read-DotEnv -Path (Join-Path $projectRoot ".env")

    foreach ($entry in $backendEnv.GetEnumerator()) {
      [Environment]::SetEnvironmentVariable($entry.Key, $entry.Value, "Process")
    }
    foreach ($entry in $rootEnv.GetEnumerator()) {
      [Environment]::SetEnvironmentVariable($entry.Key, $entry.Value, "Process")
    }

    if (-not $env:SECRET_KEY -and $env:JWT_SECRET) {
      [Environment]::SetEnvironmentVariable("SECRET_KEY", $env:JWT_SECRET, "Process")
    }

    Start-Process -FilePath $pythonExe `
      -ArgumentList "app.py" `
      -WorkingDirectory $backendRoot `
      -RedirectStandardOutput (Join-Path $projectRoot "flask.out.log") `
      -RedirectStandardError (Join-Path $projectRoot "flask.err.log") `
      | Out-Null
    Start-Sleep -Seconds 1
  } else {
    Write-Host "Python not found. Skipped Flask server on port 5000."
  }
}

# Static frontend (5500)
if (-not (Is-PortListening -Port 5500)) {
  $pythonExe = Get-PythonExe
  if ($pythonExe) {
    $frontendArgs = if ($pythonExe -eq "py") { "-3 -m http.server 5500" } else { "-m http.server 5500" }
    $frontendDir = $projectRoot
    Start-Process -FilePath $pythonExe `
      -ArgumentList $frontendArgs `
      -WorkingDirectory $frontendDir `
      -RedirectStandardOutput (Join-Path $projectRoot "frontend.out.log") `
      -RedirectStandardError (Join-Path $projectRoot "frontend.err.log") `
      | Out-Null
    Start-Sleep -Seconds 1
  } else {
    Write-Host "Python not found. Skipped frontend server on port 5500."
  }
}

$nodeOwner = Show-PortOwner -Port 5001
$flaskOwner = Show-PortOwner -Port 5000
$webOwner = Show-PortOwner -Port 5500

Write-Host ""
Write-Host "=== Server Status ==="
Write-Host ("5001 Node API   : " + ($(if ($nodeOwner) { "RUNNING - $nodeOwner" } else { "NOT RUNNING" })))
Write-Host ("5000 Flask API  : " + ($(if ($flaskOwner) { "RUNNING - $flaskOwner" } else { "NOT RUNNING" })))
Write-Host ("5500 Frontend   : " + ($(if ($webOwner) { "RUNNING - $webOwner" } else { "NOT RUNNING" })))
Write-Host ""
Write-Host "Frontend URL: http://127.0.0.1:5500/home.html"
Write-Host "All exams   : http://127.0.0.1:5500/exams.html"
Write-Host "Node health : http://localhost:5001/api/health"
