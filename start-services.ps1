# Kill any stale listeners on ports 5000 or 5173
Get-NetTCPConnection -LocalPort 5000, 5173 -State Listen -ErrorAction SilentlyContinue | ForEach-Object {
    Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue
}

Write-Host "🌿 Starting BeejToBaazar Backend API..."
$backend = Start-Process -FilePath "node" -ArgumentList "server.js" -WorkingDirectory "$PSScriptRoot\backend" -PassThru

Start-Sleep -Seconds 2

Write-Host "⚡ Starting BeejToBaazar Frontend (Vite)..."
$frontend = Start-Process -FilePath "node" -ArgumentList "node_modules/vite/bin/vite.js" -WorkingDirectory "$PSScriptRoot\frontend" -PassThru

Start-Sleep -Seconds 3

Write-Host "✅ BeejToBaazar is running!"
Write-Host "   Frontend: http://localhost:5173"
Write-Host "   Backend:  http://localhost:5000"

Wait-Process -Id $backend.Id, $frontend.Id
