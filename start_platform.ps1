# Synthetic User Lab - Platform Starter
Write-Host "===================================================" -ForegroundColor Magenta
Write-Host "    SYNTHETIC USER LAB - RESEARCH PLATFORM v2.0" -ForegroundColor Cyan
Write-Host "===================================================" -ForegroundColor Magenta

Write-Host "Starting FastAPI Backend on http://127.0.0.1:8000..." -ForegroundColor Yellow
Start-Process "powershell" -ArgumentList "-NoExit", "-Command", ".\venv\Scripts\python.exe -m uvicorn backend.main:app --host 127.0.0.1 --port 8000"

Start-Sleep -Seconds 2

Write-Host "Starting Test Target Site on http://127.0.0.1:5500..." -ForegroundColor Yellow
Start-Process "powershell" -ArgumentList "-NoExit", "-Command", ".\venv\Scripts\python.exe -m http.server 5500 --directory data/test_site"

Start-Sleep -Seconds 1

Write-Host "Starting Vite React Frontend on http://localhost:5173..." -ForegroundColor Green
Start-Process "powershell" -ArgumentList "-NoExit", "-Command", "cd frontend; npm run dev"

Start-Sleep -Seconds 2
Start-Process "http://localhost:5173"
