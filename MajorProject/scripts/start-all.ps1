# PowerShell script to start all services

Write-Host "🚀 Starting Hybrid Blockchain Vehicle Insurance System..." -ForegroundColor Green

# Create logs directory
New-Item -ItemType Directory -Force -Path logs | Out-Null

# Start Hardhat node
Write-Host "📦 Starting Hardhat node..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd smart-contracts; npx hardhat node" -WindowStyle Minimized

Start-Sleep -Seconds 5

# Deploy contracts
Write-Host "📝 Deploying smart contracts..." -ForegroundColor Yellow
Set-Location smart-contracts
npm run deploy
Set-Location ..
Start-Sleep -Seconds 3

# Start Fabric simulation
Write-Host "🔗 Starting Fabric simulation..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd fabric-simulation; npm start" -WindowStyle Minimized
Start-Sleep -Seconds 3

# Start ML backend
Write-Host "🤖 Starting ML backend..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd ml-backend; python -m uvicorn main:app --reload" -WindowStyle Minimized
Start-Sleep -Seconds 3

# Start frontend
Write-Host "🌐 Starting frontend DApp..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd frontend-dapp; npm run dev" -WindowStyle Minimized

Write-Host "✅ All services started!" -ForegroundColor Green
Write-Host ""
Write-Host "🌐 Frontend: http://localhost:3000" -ForegroundColor Cyan
Write-Host "🤖 ML API: http://localhost:8000" -ForegroundColor Cyan
Write-Host "🔗 Fabric: http://localhost:3001" -ForegroundColor Cyan
Write-Host "⛓️  Hardhat: http://localhost:8545" -ForegroundColor Cyan

