# Launch Project X Phase 1 MVP (FastAPI Bio-Backend + Next.js Frontend)
$root = Split-Path -Parent $PSScriptRoot

Write-Host "Starting FastAPI Bio-Tools Backend on http://localhost:8000 ..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location -LiteralPath '$root\services\api'; uv run uvicorn app.main:app --reload --port 8000"

Write-Host "Starting Next.js Interactive Platform on http://localhost:3000 ..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location -LiteralPath '$root\apps\web'; npm run dev"
