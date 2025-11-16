#!/bin/bash

# Start all services for the Vehicle Insurance System

echo "🚀 Starting Hybrid Blockchain Vehicle Insurance System..."

# Start Hardhat node in background
echo "📦 Starting Hardhat node..."
cd smart-contracts
npx hardhat node > ../logs/hardhat.log 2>&1 &
HARDHAT_PID=$!
cd ..
sleep 5

# Deploy contracts
echo "📝 Deploying smart contracts..."
cd smart-contracts
npm run deploy
cd ..
sleep 3

# Start Fabric simulation
echo "🔗 Starting Fabric simulation..."
cd fabric-simulation
npm start > ../logs/fabric.log 2>&1 &
FABRIC_PID=$!
cd ..
sleep 3

# Start ML backend
echo "🤖 Starting ML backend..."
cd ml-backend
python -m uvicorn main:app --reload > ../logs/ml-backend.log 2>&1 &
ML_PID=$!
cd ..
sleep 3

# Start frontend
echo "🌐 Starting frontend DApp..."
cd frontend-dapp
npm run dev > ../logs/frontend.log 2>&1 &
FRONTEND_PID=$!
cd ..

echo "✅ All services started!"
echo "📋 Process IDs:"
echo "   Hardhat: $HARDHAT_PID"
echo "   Fabric: $FABRIC_PID"
echo "   ML Backend: $ML_PID"
echo "   Frontend: $FRONTEND_PID"
echo ""
echo "🌐 Frontend: http://localhost:3000"
echo "🤖 ML API: http://localhost:8000"
echo "🔗 Fabric: http://localhost:3001"
echo "⛓️  Hardhat: http://localhost:8545"
echo ""
echo "Press Ctrl+C to stop all services"

# Wait for interrupt
trap "kill $HARDHAT_PID $FABRIC_PID $ML_PID $FRONTEND_PID; exit" INT
wait

