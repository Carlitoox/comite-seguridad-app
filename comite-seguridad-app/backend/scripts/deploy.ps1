# Deployment script for IIS
param(
    [string]$Environment = "production",
    [string]$AppPoolName = "ComiteSeguridadAppPool",
    [string]$SiteName = "ComiteSeguridad"
)

Write-Host "Starting deployment for $Environment environment..." -ForegroundColor Green

# Stop application pool
Write-Host "Stopping application pool $AppPoolName..." -ForegroundColor Yellow
Stop-WebAppPool -Name $AppPoolName -ErrorAction SilentlyContinue

# Build the application
Write-Host "Building the application..." -ForegroundColor Yellow
npm run build

if ($LASTEXITCODE -ne 0) {
    Write-Host "Build failed!" -ForegroundColor Red
    exit 1
}

# Copy files to deployment directory
$DeploymentPath = "C:\inetpub\wwwroot\comite-seguridad"
Write-Host "Copying files to $DeploymentPath..." -ForegroundColor Yellow

if (Test-Path $DeploymentPath) {
    Remove-Item "$DeploymentPath\*" -Recurse -Force
}

Copy-Item "dist\*" $DeploymentPath -Recurse -Force
Copy-Item "web.config" $DeploymentPath -Force
Copy-Item "package.json" $DeploymentPath -Force

# Install production dependencies
Write-Host "Installing production dependencies..." -ForegroundColor Yellow
Set-Location $DeploymentPath
npm ci --only=production

# Start application pool
Write-Host "Starting application pool $AppPoolName..." -ForegroundColor Yellow
Start-WebAppPool -Name $AppPoolName

# Test the application
Write-Host "Testing application health..." -ForegroundColor Yellow
Start-Sleep -Seconds 5

try {
    $health = Invoke-RestMethod -Uri "http://localhost/api/health" -TimeoutSec 30
    if ($health.status -eq "OK") {
        Write-Host "Deployment completed successfully!" -ForegroundColor Green
    } else {
        Write-Host "Health check failed!" -ForegroundColor Red
        exit 1
    }
} catch {
    Write-Host "Health check failed: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}