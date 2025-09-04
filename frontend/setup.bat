@echo off
echo ========================================
echo MedAssist Frontend Setup Script
echo ========================================
echo.

echo Checking Node.js version...
node --version
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed or not in PATH
    echo Please install Node.js 18.17.0 or later
    pause
    exit /b 1
)

echo.
echo Checking npm version...
npm --version

echo.
echo Cleaning up existing installation...
if exist node_modules rmdir /s /q node_modules
if exist package-lock.json del package-lock.json
if exist .angular rmdir /s /q .angular

echo.
echo Installing Angular CLI globally...
npm install -g @angular/cli@20

echo.
echo Installing project dependencies...
npm install --legacy-peer-deps

echo.
echo Setting up TailwindCSS...
npx tailwindcss init --force

echo.
echo ========================================
echo Setup Complete!
echo ========================================
echo.
echo To start the development server:
echo   npm start
echo   or
echo   npx ng serve
echo.
echo To build for production:
echo   npm run build
echo.
echo Note: If 'ng' command is not found, use 'npx ng' instead
echo.
pause
