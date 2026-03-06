$ErrorActionPreference = "Stop"

function Stop-Port {
  param([int]$Port)
  $listeners = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue
  if (-not $listeners) {
    Write-Host "Port $Port is already free."
    return
  }

  $ids = $listeners | Select-Object -ExpandProperty OwningProcess -Unique
  foreach ($id in $ids) {
    Stop-Process -Id $id -Force -ErrorAction SilentlyContinue
    Write-Host "Stopped port $Port (PID $id)"
  }
}

Stop-Port -Port 5001
Stop-Port -Port 5000
Stop-Port -Port 5500
Write-Host "Done."
