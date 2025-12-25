@echo off
echo.
echo ========================================
echo    BIMIKA - Notice Management System
echo ========================================
echo.
echo Choose an option:
echo.
echo 1. Run Backend + Frontend Together (Recommended)
echo 2. Run Backend Only
echo 3. Run Frontend Only
echo 4. Install All Dependencies
echo 5. Exit
echo.
set /p choice="Enter your choice (1-5): "

if "%choice%"=="1" (
    echo.
    echo Starting Backend + Frontend...
    echo Backend will run on http://localhost:5000
    echo Frontend will run on http://localhost:5173
    echo.
    call npm run dev
) else if "%choice%"=="2" (
    echo.
    echo Starting Backend only...
    echo Backend will run on http://localhost:5000
    echo.
    cd backend
    call npm start
) else if "%choice%"=="3" (
    echo.
    echo Starting Frontend only...
    echo Frontend will run on http://localhost:5173
    echo.
    cd frontend
    call npm run dev
) else if "%choice%"=="4" (
    echo.
    echo Installing all dependencies...
    echo.
    call npm run install:all
    echo.
    echo ✅ Installation complete!
) else if "%choice%"=="5" (
    echo Goodbye!
    exit /b 0
) else (
    echo Invalid choice. Please try again.
    goto :start
)

pause
