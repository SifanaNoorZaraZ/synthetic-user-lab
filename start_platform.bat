@echo off
echo ===================================================
echo     SYNTHETIC USER LAB - RESEARCH PLATFORM v2.0
echo ===================================================
echo Starting FastAPI Backend, Test Target Site, and Vite Frontend...
echo.

start "FastAPI Backend (Port 8000)" cmd /k ".\venv\Scripts\python.exe -m uvicorn backend.main:app --host 127.0.0.1 --port 8000"
timeout /t 2 /nobreak >nul

start "Test Target Website (Port 5500)" cmd /k ".\venv\Scripts\python.exe -m http.server 5500 --directory data/test_site"
timeout /t 1 /nobreak >nul

echo Starting Vite React Frontend (Port 5173)...
cd frontend
start "React Research UI (Port 5173)" cmd /k "npm run dev"

echo.
echo ===================================================
echo All services launched!
echo - Frontend UI:        http://localhost:5173
echo - FastAPI Backend:    http://127.0.0.1:8000
echo - Test Site Target:   http://127.0.0.1:5500
echo ===================================================
timeout /t 3 >nul
start http://localhost:5173
