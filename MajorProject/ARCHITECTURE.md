# 🏗️ System Architecture

## Overview

The Hybrid Blockchain Vehicle Insurance System combines multiple technologies to create a complete, automated insurance claim processing system.

## Component Architecture

### 1. Frontend Layer (React DApp)

**Technology:** React 18 + Vite + TailwindCSS + Ethers.js

**Responsibilities:**
- User interface for policy creation and claim submission
- MetaMask wallet integration
- Real-time event listening from smart contracts
- Image upload and preview
- Status display with IPFS CIDs and ML reports

**Key Files:**
- `App.jsx` - Main app with wallet connection
- `CreatePolicy.jsx` - Policy registration form
- `UploadClaim.jsx` - Claim submission with image upload
- `ClaimStatus.jsx` - Real-time claim status viewer

### 2. Blockchain Layer

#### Ethereum (Public Blockchain)

**Technology:** Solidity 0.8.20 + Hardhat

**Contract:** `VehicleInsurance.sol`

**Functions:**
- Policy management (register, view)
- Claim submission and evaluation
- Auto-approval logic (severity >= 60)
- Payout management
- Event emissions for frontend updates

**Network:** Local Hardhat node (port 8545)

#### Hyperledger Fabric (Private Blockchain Simulation)

**Technology:** Node.js + Express + LevelDB

**Purpose:** Simulate private verification (police/hospital records)

**Endpoints:**
- `POST /fabric/verify` - Verify claim
- `GET /fabric/claim/:id` - Get claim data
- `GET /fabric/claims` - List all claims

**Storage:** LevelDB (mimics Fabric's private ledger)

### 3. AI/ML Layer

**Technology:** Python + FastAPI + PyTorch + ResNet50

**Components:**

#### ML Model (`ml_model.py`)
- ResNet50 pretrained model
- Image preprocessing (224x224, normalization)
- Damage severity prediction (0-100)
- Damage parts detection (simulated)

#### API Server (`main.py`)
- RESTful API endpoints
- IPFS integration
- Fabric verification proxy
- CORS enabled for frontend

**Endpoints:**
- `POST /upload-ipfs` - Upload file to IPFS
- `POST /run-ml` - Run ML analysis
- `POST /evaluate-claim` - Evaluate claim (calls Fabric)
- `GET /health` - Health check

### 4. Storage Layer (IPFS)

**Technology:** Pinata API / Web3.Storage / Mock CID

**Purpose:**
- Decentralized storage for evidence images
- Storage for ML analysis reports
- Immutable claim records

**Implementation:**
- `ipfs_service.py` - IPFS upload/download service
- Supports Pinata and Web3.Storage
- Fallback to mock CIDs for demo

## Data Flow

### Claim Submission Flow

```
1. User Action
   └─► Frontend: Upload image + Policy ID
       │
       ▼
2. IPFS Upload
   └─► ML Backend: /upload-ipfs
       └─► Returns: Evidence CID
       │
       ▼
3. ML Analysis
   └─► ML Backend: /run-ml
       ├─► Download image from IPFS
       ├─► ResNet50 analysis
       ├─► Generate severity score
       └─► Upload ML report to IPFS
           └─► Returns: ML Report CID + Severity
       │
       ▼
4. Blockchain Submission
   └─► Frontend: contract.submitClaim()
       ├─► Parameters: policyId, evidenceCID, mlReportCID, severity
       └─► Ethereum: Stores claim (status = PENDING)
           └─► Event: ClaimSubmitted
       │
       ▼
5. Fabric Verification
   └─► ML Backend: /evaluate-claim
       └─► Calls: Fabric /fabric/verify
           ├─► Validates claim
           ├─► Stores in LevelDB
           └─► Returns: verified (true/false)
       │
       ▼
6. Auto-Decision
   └─► Smart Contract: evaluateClaim()
       ├─► If severity >= 60: Auto-approve
       ├─► Else: Check Fabric verification
       └─► Approve or Reject
           └─► Events: ClaimEvaluated, ClaimApproved/Rejected
       │
       ▼
7. Frontend Update
   └─► Event Listener: contract.on('ClaimApproved')
       └─► Update UI with new status
```

## Technology Stack Summary

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Frontend | React + Vite | User interface |
| Blockchain (Public) | Ethereum + Solidity | Transparent claim records |
| Blockchain (Private) | Fabric Simulation | Private verification |
| AI/ML | PyTorch + ResNet50 | Damage analysis |
| Storage | IPFS | Decentralized storage |
| Backend | FastAPI (Python) | API server |
| Simulation | Node.js + Express | Fabric mock |

## Security Considerations

1. **Smart Contracts:**
   - Access control (onlyOwner modifiers)
   - Input validation
   - Reentrancy protection (not needed here, but good practice)

2. **API Security:**
   - CORS configuration
   - Input validation
   - Rate limiting (to be added)

3. **IPFS:**
   - Content addressing (immutable)
   - Optional encryption for sensitive data

4. **Fabric Simulation:**
   - Private data storage (LevelDB)
   - Verification logic

## Scalability Considerations

1. **Frontend:**
   - Code splitting
   - Lazy loading
   - Optimistic UI updates

2. **Backend:**
   - Async processing
   - Queue system for ML analysis
   - Caching

3. **Blockchain:**
   - Gas optimization
   - Batch operations
   - Layer 2 solutions (for production)

4. **ML:**
   - Model optimization
   - GPU acceleration
   - Batch processing

## Deployment Architecture

### Development
- All services on localhost
- Hardhat local node
- Mock IPFS CIDs

### Production
- Frontend: Vercel/Netlify
- ML Backend: AWS/GCP/Azure
- Smart Contracts: Ethereum mainnet/testnet
- Fabric: Real Hyperledger Fabric network
- IPFS: Pinata/Web3.Storage or self-hosted node

## Future Enhancements

1. **ML Improvements:**
   - Fine-tune ResNet50 on vehicle damage datasets
   - Add object detection (YOLO) for precise damage parts
   - Implement confidence thresholds

2. **Blockchain:**
   - Upgradeable contracts
   - Multi-signature approval
   - Token-based payouts (ERC20)

3. **Fabric:**
   - Real Hyperledger Fabric network
   - Private data collections
   - Chaincode implementation

4. **Features:**
   - Multi-vehicle policies
   - Claim history dashboard
   - Analytics and reporting
   - Mobile app

---

This architecture provides a solid foundation for a production-ready vehicle insurance system.

