# 🚗 Hybrid Blockchain + AI Vehicle Insurance System

A fully integrated vehicle insurance system combining Ethereum smart contracts, Hyperledger Fabric simulation, IPFS storage, and AI-powered damage analysis using ResNet50.

## ⭐ System Overview

This system implements a complete workflow for vehicle insurance claims:

```
Upload Image → IPFS → ML Analysis (ResNet) → Ethereum Contract → Fabric Verification → Auto-Payout
```

### Key Features

- **Blockchain Integration**: Ethereum smart contracts for transparent policy and claim management
- **AI-Powered Analysis**: ResNet50 model for automatic damage severity assessment
- **IPFS Storage**: Decentralized storage for evidence and ML reports
- **Hybrid Blockchain**: Mock Hyperledger Fabric for private verification
- **Automated Workflow**: Auto-approval based on ML severity and Fabric verification
- **Modern DApp**: React + Vite frontend with MetaMask integration

## 📁 Project Structure

```
/project-root
├── frontend-dapp/          # React + Vite DApp
├── smart-contracts/        # Ethereum Solidity contracts (Hardhat)
├── ml-backend/             # Python FastAPI + ResNet50 ML model
├── fabric-simulation/      # Mock Hyperledger Fabric (Node.js)
├── ipfs-service/           # IPFS integration utilities
├── scripts/                # Deployment and test scripts
└── README.md
```

## 🛠️ Tech Stack

### Frontend
- **React 18** + **Vite**
- **Ethers.js** for Ethereum interaction
- **TailwindCSS** for UI
- **React Router** for navigation

### Smart Contracts
- **Solidity 0.8.20**
- **Hardhat** for development and deployment
- **OpenZeppelin** contracts (if needed)

### ML Backend
- **FastAPI** (Python)
- **PyTorch** + **ResNet50**
- **Pillow** for image processing

### Blockchain Simulation
- **Node.js** + **Express**
- **LevelDB** (simulating Fabric's private ledger)

### IPFS
- **Pinata** or **Web3.Storage** API
- Fallback to local IPFS node

## 🚀 Quick Start

### Prerequisites

- **Node.js** (v18+)
- **Python** (v3.9+)
- **MetaMask** browser extension
- **Git**

### Installation

1. **Clone and install dependencies:**

```bash
# Install root dependencies
npm install

# Install all module dependencies
npm run install-all

# Or install individually:
cd smart-contracts && npm install
cd ../frontend-dapp && npm install
cd ../fabric-simulation && npm install
cd ../ml-backend && pip install -r requirements.txt
```

2. **Configure environment variables:**

```bash
# ML Backend
cd ml-backend
cp .env.example .env
# Edit .env with your IPFS API keys (optional for demo)

# Frontend
cd ../frontend-dapp
cp .env.example .env
# Update VITE_CONTRACT_ADDRESS after deployment
```

3. **Deploy smart contracts:**

```bash
# Terminal 1: Start Hardhat node
cd smart-contracts
npx hardhat node

# Terminal 2: Deploy contracts
npm run deploy

# Copy the deployed contract address to frontend-dapp/.env
```

4. **Start all services:**

**Windows (PowerShell):**
```powershell
.\scripts\start-all.ps1
```

**Linux/Mac:**
```bash
chmod +x scripts/start-all.sh
./scripts/start-all.sh
```

**Or manually:**

```bash
# Terminal 1: Hardhat node
cd smart-contracts && npx hardhat node

# Terminal 2: Fabric simulation
cd fabric-simulation && npm start

# Terminal 3: ML backend
cd ml-backend && uvicorn main:app --reload

# Terminal 4: Frontend
cd frontend-dapp && npm run dev
```

## 📖 Usage Guide

### 1. Connect MetaMask

1. Open the DApp at `http://localhost:3000`
2. Click "Connect Wallet"
3. Select your MetaMask account
4. Ensure you're connected to `localhost:8545` (Hardhat network)

### 2. Create a Policy

1. Navigate to "Create Policy"
2. Fill in:
   - Vehicle ID
   - Start Date
   - End Date
   - Premium (in ETH)
3. Click "Create Policy"
4. Approve the transaction in MetaMask
5. Note your Policy ID

### 3. Submit a Claim

1. Navigate to "Upload Claim"
2. Enter your Policy ID
3. Upload an accident image (JPG/PNG)
4. Click "Submit Claim"
5. The system will:
   - Upload image to IPFS
   - Run ML analysis (ResNet50)
   - Upload ML report to IPFS
   - Submit claim to Ethereum contract
   - Trigger Fabric verification
   - Auto-approve/reject based on rules

### 4. Check Claim Status

1. Navigate to "Claim Status"
2. Enter your Claim ID
3. View:
   - Claim status (PENDING/APPROVED/REJECTED/PAID)
   - IPFS CIDs
   - ML analysis results
   - Fabric verification status
   - Transaction hashes

## 🔄 System Workflow

### End-to-End Flow

1. **User Uploads Evidence**
   - DApp → FastAPI `/upload-ipfs`
   - Image stored on IPFS → Returns CID

2. **ML Processing**
   - Backend downloads image from IPFS
   - ResNet50 analyzes damage
   - Generates severity score (0-100)
   - ML report uploaded to IPFS → Returns CID

3. **Smart Contract Submission**
   - DApp calls `submitClaim(policyId, evidenceCID, mlReportCID, severity)`
   - Contract stores claim with status = PENDING

4. **Fabric Verification**
   - Backend calls `/fabric/verify`
   - Fabric simulates police/hospital validation
   - Returns `verified: true/false`

5. **Auto-Decision Logic**
   - If `severity >= 60`: Auto-approve
   - Else: Require Fabric verification
   - If Fabric verified: Approve
   - Otherwise: Reject

6. **Event Listening**
   - DApp listens to contract events:
     - `ClaimSubmitted`
     - `ClaimEvaluated`
     - `ClaimApproved`
     - `PayoutReleased`

## 📡 API Endpoints

### ML Backend (`http://localhost:8000`)

- `GET /` - API info
- `POST /upload-ipfs` - Upload file to IPFS
- `POST /run-ml` - Run ML analysis on IPFS image
- `POST /evaluate-claim` - Evaluate claim (calls Fabric)
- `POST /fabric-verify` - Proxy to Fabric verification
- `GET /health` - Health check

### Fabric Simulation (`http://localhost:3001`)

- `GET /` - API info
- `POST /fabric/verify` - Verify claim
- `GET /fabric/claim/:claimId` - Get claim data
- `GET /fabric/claims` - List all claims
- `GET /fabric/health` - Health check

## 🔧 Smart Contract Functions

### VehicleInsurance.sol

**Policy Management:**
- `registerPolicy(vehicleId, startDate, endDate, premium)` - Create new policy

**Claim Management:**
- `submitClaim(policyId, ipfsEvidenceCID, mlReportCID, severity)` - Submit claim
- `evaluateClaim(claimId, fabricVerified)` - Evaluate claim (owner only)
- `approveClaim(claimId, payout)` - Approve claim (owner only)
- `rejectClaim(claimId, reason)` - Reject claim (owner only)
- `releasePayout(claimId)` - Release payout (owner only)

**View Functions:**
- `getPolicy(policyId)` - Get policy details
- `getClaim(claimId)` - Get claim details
- `getUserPolicies(user)` - Get user's policies
- `getPolicyClaims(policyId)` - Get claims for a policy

## 🧪 Testing

### Manual Testing

1. **Test Workflow Script:**
```bash
chmod +x scripts/test-workflow.sh
./scripts/test-workflow.sh
```

2. **Postman Collection:**
   - Import `postman-collection.json` (create this)
   - Test all endpoints

### Unit Tests

```bash
# Smart contracts
cd smart-contracts
npm test

# ML backend (add pytest)
cd ml-backend
pytest tests/
```

## 📝 Configuration

### Environment Variables

**ML Backend (`ml-backend/.env`):**
```env
PINATA_API_KEY=your_key
PINATA_SECRET_KEY=your_secret
# OR
WEB3_STORAGE_TOKEN=your_token
FABRIC_API_URL=http://localhost:3001
```

**Frontend (`frontend-dapp/.env`):**
```env
VITE_CONTRACT_ADDRESS=0x5FbDB2315678afecb367f032d93F642f64180aa3
VITE_API_BASE_URL=http://localhost:8000
```

## 🐛 Troubleshooting

### MetaMask Connection Issues
- Ensure Hardhat node is running on `localhost:8545`
- Add network manually in MetaMask:
  - Network Name: `Hardhat Local`
  - RPC URL: `http://localhost:8545`
  - Chain ID: `31337`
  - Currency: `ETH`

### IPFS Upload Fails
- Check API keys in `ml-backend/.env`
- For demo, system uses mock CIDs (no real IPFS needed)

### ML Model Not Loading
- Ensure PyTorch is installed: `pip install torch torchvision`
- Model downloads automatically on first run

### Contract Deployment Fails
- Ensure Hardhat node is running
- Check `smart-contracts/deployment.json` for address

## 📚 File Explanations

### Smart Contracts
- `VehicleInsurance.sol` - Main insurance contract with all business logic
- `deploy.js` - Deployment script
- `hardhat.config.js` - Hardhat configuration

### Frontend
- `App.jsx` - Main app component with wallet connection
- `CreatePolicy.jsx` - Policy creation page
- `UploadClaim.jsx` - Claim submission page
- `ClaimStatus.jsx` - Claim status viewer

### ML Backend
- `main.py` - FastAPI application
- `ml_model.py` - ResNet50 damage analyzer
- `ipfs_service.py` - IPFS upload/download service

### Fabric Simulation
- `index.js` - Express server simulating Fabric chaincode
- Uses LevelDB to mimic Fabric's private ledger

## 🚧 Production Considerations

1. **Security:**
   - Use real IPFS nodes or Pinata/Web3.Storage
   - Implement proper authentication
   - Secure API keys
   - Add rate limiting

2. **ML Model:**
   - Fine-tune ResNet50 on vehicle damage datasets
   - Add object detection (YOLO) for damage parts
   - Implement confidence thresholds

3. **Blockchain:**
   - Deploy to testnet/mainnet
   - Use proper access control
   - Implement upgradeable contracts
   - Add gas optimization

4. **Fabric:**
   - Replace simulation with real Hyperledger Fabric network
   - Implement proper chaincode
   - Set up private data collections

## 📄 License

MIT License - feel free to use this project for learning and development.

## 🤝 Contributing

Contributions welcome! Please open issues or pull requests.

## 📧 Support

For questions or issues, please open a GitHub issue.

---

**Built with ❤️ using Ethereum, Hyperledger Fabric, IPFS, and AI**

