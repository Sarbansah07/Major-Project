# ✅ Setup Checklist

Use this checklist to ensure everything is set up correctly.

## Prerequisites

- [ ] Node.js v18+ installed (`node --version`)
- [ ] Python 3.9+ installed (`python --version`)
- [ ] npm installed (`npm --version`)
- [ ] pip installed (`pip --version`)
- [ ] MetaMask browser extension installed
- [ ] Git installed (optional)

## Installation

- [ ] Clone/download project
- [ ] Run `npm run install-all` in root directory
- [ ] Run `pip install -r ml-backend/requirements.txt`
- [ ] All dependencies installed without errors

## Configuration

### Smart Contracts
- [ ] `cd smart-contracts && npm install` completed
- [ ] Hardhat config file exists

### Frontend
- [ ] `cd frontend-dapp && npm install` completed
- [ ] `.env` file created (copy from `.env.example`)
- [ ] Contract address will be updated after deployment

### ML Backend
- [ ] `cd ml-backend && pip install -r requirements.txt` completed
- [ ] `.env` file created (copy from `.env.example`)
- [ ] IPFS API keys added (optional for demo)

### Fabric Simulation
- [ ] `cd fabric-simulation && npm install` completed

## Deployment

### Step 1: Start Hardhat Node
- [ ] Open terminal 1
- [ ] `cd smart-contracts`
- [ ] `npx hardhat node`
- [ ] Node started successfully on port 8545
- [ ] Test accounts visible in output

### Step 2: Deploy Contracts
- [ ] Open terminal 2
- [ ] `cd smart-contracts`
- [ ] `npm run deploy`
- [ ] Contract deployed successfully
- [ ] Contract address copied
- [ ] Address added to `frontend-dapp/.env` as `VITE_CONTRACT_ADDRESS`

### Step 3: Start Fabric Simulation
- [ ] Open terminal 3
- [ ] `cd fabric-simulation`
- [ ] `npm start`
- [ ] Server running on http://localhost:3001
- [ ] Health check works: `curl http://localhost:3001/fabric/health`

### Step 4: Start ML Backend
- [ ] Open terminal 4
- [ ] `cd ml-backend`
- [ ] `uvicorn main:app --reload`
- [ ] Server running on http://localhost:8000
- [ ] Health check works: `curl http://localhost:8000/health`

### Step 5: Start Frontend
- [ ] Open terminal 5
- [ ] `cd frontend-dapp`
- [ ] `npm run dev`
- [ ] Server running on http://localhost:3000
- [ ] Browser opens automatically

## MetaMask Setup

- [ ] MetaMask extension installed
- [ ] Network added:
  - Network Name: `Hardhat Local`
  - RPC URL: `http://localhost:8545`
  - Chain ID: `31337`
  - Currency Symbol: `ETH`
- [ ] Test account imported (use private key from Hardhat output)
- [ ] Account has test ETH (Hardhat provides this automatically)

## Testing

### Basic Functionality
- [ ] Frontend loads at http://localhost:3000
- [ ] "Connect Wallet" button works
- [ ] MetaMask connection successful
- [ ] Can create a policy
- [ ] Can upload an image for claim
- [ ] Claim submission works
- [ ] Claim status page displays data

### API Testing
- [ ] ML Backend health: `curl http://localhost:8000/health`
- [ ] Fabric health: `curl http://localhost:3001/fabric/health`
- [ ] IPFS upload works (or mock CID generated)
- [ ] ML analysis returns results

### End-to-End Test
- [ ] Create policy → Get policy ID
- [ ] Submit claim with image → Get claim ID
- [ ] Check claim status → See ML report
- [ ] Verify Fabric verification status
- [ ] Check blockchain transaction on Hardhat

## Troubleshooting

### Common Issues

- [ ] **Port already in use**: Kill process or change port
- [ ] **Contract not found**: Deploy contract and update `.env`
- [ ] **MetaMask connection fails**: Check network settings
- [ ] **ML model error**: Check Python version and dependencies
- [ ] **IPFS upload fails**: Check API keys or use mock mode

### Verification Commands

```bash
# Check all services
curl http://localhost:8000/health  # ML Backend
curl http://localhost:3001/fabric/health  # Fabric
curl http://localhost:8545  # Hardhat (should return error, but connection works)

# Check processes
# Windows: Get-Process | Where-Object {$_.ProcessName -like "*node*"}
# Linux/Mac: ps aux | grep node
```

## Ready to Use!

Once all items are checked:
- [ ] System is ready for testing
- [ ] Can create policies
- [ ] Can submit claims
- [ ] Can view claim status
- [ ] All components communicating correctly

---

**Status:** ⬜ Not Started | 🟡 In Progress | ✅ Complete

