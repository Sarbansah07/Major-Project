# Deployment Guide

## Step-by-Step Deployment Instructions

### 1. Initial Setup

```bash
# Clone repository
git clone <repo-url>
cd MajorProject

# Install all dependencies
npm run install-all
```

### 2. Smart Contracts Deployment

```bash
cd smart-contracts

# Start local Hardhat node
npx hardhat node

# In another terminal, deploy contracts
npm run deploy

# Copy contract address from deployment.json
# Update frontend-dapp/.env with VITE_CONTRACT_ADDRESS
```

### 3. Configure Services

**ML Backend:**
```bash
cd ml-backend
cp .env.example .env
# Edit .env with IPFS credentials (optional)
```

**Frontend:**
```bash
cd frontend-dapp
cp .env.example .env
# Edit .env with contract address
```

### 4. Start Services

**Option A: Use Scripts (Recommended)**
```bash
# Windows
.\scripts\start-all.ps1

# Linux/Mac
./scripts/start-all.sh
```

**Option B: Manual Start**

Terminal 1 - Hardhat:
```bash
cd smart-contracts
npx hardhat node
```

Terminal 2 - Fabric:
```bash
cd fabric-simulation
npm start
```

Terminal 3 - ML Backend:
```bash
cd ml-backend
uvicorn main:app --reload
```

Terminal 4 - Frontend:
```bash
cd frontend-dapp
npm run dev
```

### 5. Verify Deployment

1. Open `http://localhost:3000`
2. Connect MetaMask
3. Create a test policy
4. Submit a test claim
5. Check claim status

## Production Deployment

### Smart Contracts (Testnet)

```bash
cd smart-contracts
# Update hardhat.config.js with testnet RPC
npx hardhat run scripts/deploy.js --network sepolia
```

### ML Backend (Cloud)

Deploy to:
- Heroku
- AWS EC2
- Google Cloud Run
- Azure Container Instances

```bash
cd ml-backend
# Add Procfile for Heroku
# Or use Docker
docker build -t ml-backend .
docker run -p 8000:8000 ml-backend
```

### Frontend (Static Hosting)

Deploy to:
- Vercel
- Netlify
- GitHub Pages
- AWS S3 + CloudFront

```bash
cd frontend-dapp
npm run build
# Deploy dist/ folder
```

### Fabric Simulation

For production, replace with real Hyperledger Fabric network:
1. Set up Fabric network
2. Deploy chaincode
3. Update API URLs in ML backend

