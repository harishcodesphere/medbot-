Write-Host "========================================" -ForegroundColor Green
Write-Host "MedAssist Frontend Setup Script" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""

# Check Node.js version
Write-Host "Checking Node.js version..." -ForegroundColor Yellow
try {
    $nodeVersion = node --version
    Write-Host "Node.js version: $nodeVersion" -ForegroundColor Green
    
    # Check if version is 18.17.0 or later
    if ($nodeVersion -match "v(\d+)\.(\d+)\.(\d+)") {
        $major = [int]$matches[1]
        $minor = [int]$matches[2]
        $patch = [int]$matches[3]
        
        if ($major -lt 18 -or ($major -eq 18 -and $minor -lt 17)) {
            Write-Host "WARNING: Node.js 18.17.0 or later is recommended for Angular 20" -ForegroundColor Yellow
        }
    }
} catch {
    Write-Host "ERROR: Node.js is not installed or not in PATH" -ForegroundColor Red
    Write-Host "Please install Node.js 18.17.0 or later" -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host ""
Write-Host "Checking npm version..." -ForegroundColor Yellow
try {
    $npmVersion = npm --version
    Write-Host "npm version: $npmVersion" -ForegroundColor Green
} catch {
    Write-Host "ERROR: npm is not available" -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host ""
Write-Host "Cleaning up existing installation..." -ForegroundColor Yellow
if (Test-Path "node_modules") { Remove-Item -Recurse -Force "node_modules" }
if (Test-Path "package-lock.json") { Remove-Item "package-lock.json" }
if (Test-Path ".angular") { Remove-Item -Recurse -Force ".angular" }

Write-Host ""
Write-Host "Installing Angular CLI globally..." -ForegroundColor Yellow
npm install -g @angular/cli@20

Write-Host ""
Write-Host "Refreshing PATH environment..." -ForegroundColor Yellow
$env:PATH = [System.Environment]::GetEnvironmentVariable("PATH","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("PATH","User")

Write-Host ""
Write-Host "Installing project dependencies..." -ForegroundColor Yellow
npm install --legacy-peer-deps

Write-Host ""
Write-Host "Setting up TailwindCSS..." -ForegroundColor Yellow
npx tailwindcss init --force

Write-Host ""
Write-Host "Verifying Angular CLI installation..." -ForegroundColor Yellow
try {
    $ngVersion = ng version
    Write-Host "Angular CLI is working!" -ForegroundColor Green
} catch {
    Write-Host "WARNING: Angular CLI may not be in PATH. Try restarting PowerShell or use npx ng instead." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "Setup Complete!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "To start the development server:" -ForegroundColor Cyan
Write-Host "  npm start" -ForegroundColor White
Write-Host "  or" -ForegroundColor White
Write-Host "  npx ng serve" -ForegroundColor White
Write-Host ""
Write-Host "To build for production:" -ForegroundColor Cyan
Write-Host "  npm run build" -ForegroundColor White
Write-Host ""

Read-Host "Press Enter to exit"
