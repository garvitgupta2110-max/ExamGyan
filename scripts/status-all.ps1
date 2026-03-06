$ErrorActionPreference = "Stop"

function Port-Status {
  param(
    [int]$Port,
    [string]$Label
  )

  $listener = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue | Select-Object -First 1
  if (-not $listener) {
    Write-Host ("$Label ($Port): NOT RUNNING")
    return
  }

  try {
    $proc = Get-Process -Id $listener.OwningProcess -ErrorAction Stop
    Write-Host ("$Label ($Port): RUNNING - $($proc.ProcessName) PID $($proc.Id)")
  } catch {
    Write-Host ("$Label ($Port): RUNNING - PID $($listener.OwningProcess)")
  }
}

Port-Status -Port 5001 -Label "Node API"
Port-Status -Port 5000 -Label "Flask API"
Port-Status -Port 5500 -Label "Frontend"

Write-Host ""
try {
  $health = Invoke-RestMethod -Uri "http://localhost:5001/api/health" -Method Get -TimeoutSec 5
  Write-Host ("Node /api/health: ok={0}, mongodb={1}" -f $health.ok, $health.mongodb)
} catch {
  Write-Host "Node /api/health: unreachable"
}

try {
  $resp = Invoke-WebRequest -Uri "http://127.0.0.1:5500/home.html" -UseBasicParsing -TimeoutSec 5
  Write-Host ("Frontend /home.html: HTTP {0}" -f $resp.StatusCode)
} catch {
  if ($_.Exception.Response) {
    Write-Host ("Frontend /home.html: HTTP {0}" -f [int]$_.Exception.Response.StatusCode)
  } else {
    Write-Host "Frontend /home.html: unreachable"
  }
}
