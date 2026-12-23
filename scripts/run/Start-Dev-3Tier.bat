@echo off
setlocal
cd /d "%~dp0..\.."

echo ============================================================================
echo   PAPG PORTAL - 3-TIER DEVELOPMENT STACK LAUNCHER
echo ============================================================================
echo   Tier 3 (Data)        : SQLite (backend\paws.db) / Oracle DB
echo   Tier 2 (Application) : FastAPI API + Services   - http://127.0.0.1:8000
echo   Tier 1 (Presentation): React + Vite (Encrypted) - http://localhost:5174
echo ============================================================================
echo.

echo [Tier 3] Checking database layer...
if exist "backend\.venv\Scripts\python.exe" (
  "backend\.venv\Scripts\python.exe" -c "import sys; sys.path.insert(0, 'backend'); from app.database.engine import check_oracle_health; print('  Oracle healthy:', check_oracle_health())"
) else (
  echo   [WARN] backend\.venv not found. Skipping DB check.
)

echo.
echo [Tier 2] Starting Backend API Server on :8000...
start "PAPG Tier-2 Backend (:8000)" cmd /k "cd /d \"%cd%\backend\" && .venv\Scripts\python.exe -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000"

echo [Tier 1] Starting Frontend Dev Server on :5174...
start "PAPG Tier-1 Frontend (:5174)" cmd /k "cd /d \"%cd%\frontend\" && npm run dev -- --port 5174"

echo.
echo All 3 tiers launched. Check the opened Backend and Frontend windows.
endlocal
