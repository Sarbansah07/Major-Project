# 🔗 Hybrid Blockchain Architecture Implementation

## Overview

This system implements a true **Hybrid Blockchain Architecture** with:

1. **Public Blockchain (Ethereum)** - For users and transparent transactions
2. **Private Blockchain (Hyperledger Fabric Simulation)** - For companies and private verification
3. **Encrypted IPFS Storage** - For sensitive data (user IDs, passwords, important data)

## Architecture Components

### 1. Public Blockchain (Ethereum) - User Layer

**Purpose:** Transparent, public transactions visible to all users

**Features:**
- ✅ User registration and management
- ✅ Policy creation and management
- ✅ Claim submission and tracking
- ✅ **All transactions visible to users** (public blockchain)
- ✅ Transaction history accessible to everyone
- ✅ Smart contract events for real-time updates

**User Data:**
- User addresses (public)
- Policy information (public)
- Claim information (public)
- Transaction hashes (public)
- **Sensitive data stored as encrypted IPFS CID** (not accessible without password)

### 2. Private Blockchain (Fabric Simulation) - Company Layer

**Purpose:** Private, permissioned blockchain for companies and authorities

**Features:**
- ✅ Company registration and management
- ✅ Private claim verification
- ✅ Police/hospital record validation
- ✅ Company-only access
- ✅ Private transaction ledger

**Company Data:**
- Insurance companies
- Police departments
- Hospitals
- Vehicle inspection authorities
- Private verification records

**Access Control:**
- Only registered companies can access
- Permission-based access (verify_claims, approve_policies, etc.)
- Private data not visible to public

### 3. Encrypted IPFS Storage - Sensitive Data

**Purpose:** Store sensitive data encrypted, inaccessible without password

**Features:**
- ✅ User IDs encrypted
- ✅ Passwords encrypted (hashed + encrypted)
- ✅ Personal information encrypted
- ✅ Important data encrypted
- ✅ **Cannot be accessed by anyone without password**

**Encryption:**
- Fernet (AES-256) encryption
- Password-derived keys (PBKDF2)
- Salt-based key derivation
- Data encrypted before IPFS upload

## Data Flow

### User Registration Flow

```
1. User registers with ID and password
   ↓
2. Password hashed (SHA256)
   ↓
3. User data encrypted with password-derived key
   ↓
4. Encrypted data uploaded to IPFS
   ↓
5. IPFS CID stored on public blockchain (Ethereum)
   ↓
6. Only user with password can decrypt and access data
```

### Claim Processing Flow

```
1. User submits claim (Public Blockchain)
   ↓
2. Evidence uploaded to IPFS (public)
   ↓
3. ML analysis runs
   ↓
4. Claim data stored on Public Blockchain (visible to all)
   ↓
5. Private verification on Fabric (Companies only)
   ↓
6. Verification result stored on Private Blockchain
   ↓
7. Public blockchain updated with verification status
```

## Security Model

### Public Blockchain (Ethereum)
- **Visible:** All transactions, user addresses, policy data, claim data
- **Hidden:** Sensitive user data (stored as encrypted IPFS CID)
- **Access:** Anyone can view transactions

### Private Blockchain (Fabric)
- **Visible:** Only to registered companies
- **Hidden:** All data from public users
- **Access:** Company authentication required

### IPFS Storage
- **Public IPFS:** Evidence images, ML reports (accessible via CID)
- **Encrypted IPFS:** User IDs, passwords, personal data (encrypted, password-protected)

## API Endpoints

### Public Blockchain (Ethereum Smart Contract)

**User Functions:**
- `registerUser(encryptedUserDataCID)` - Register user, store encrypted data CID
- `registerPolicy(...)` - Create insurance policy
- `submitClaim(...)` - Submit claim

**View Functions:**
- `getAllTransactions()` - Get all transactions (public)
- `getUserTransactions(user)` - Get user's transactions
- `getTransaction(txId)` - Get specific transaction
- `getUser(address)` - Get user info (CID only, not decrypted data)

### Private Blockchain (Fabric API)

**Company Endpoints:**
- `GET /fabric/companies` - List all companies
- `POST /fabric/companies/register` - Register new company
- `GET /fabric/companies/:id` - Get company details
- `POST /fabric/verify` - Verify claim (company only)
- `GET /fabric/transactions` - Get private transactions

### Encrypted IPFS (ML Backend)

**User Management:**
- `POST /user/register` - Register user (encrypts and stores on IPFS)
- `POST /user/authenticate` - Authenticate user (decrypts from IPFS)
- `GET /user/{userId}` - Get public user info (no sensitive data)

## Access Control

### Public Access
- ✅ View all transactions on Ethereum
- ✅ View policy information
- ✅ View claim status
- ❌ Cannot access encrypted user data
- ❌ Cannot access private blockchain data

### Company Access (Private Blockchain)
- ✅ Access private blockchain
- ✅ Verify claims
- ✅ View company transactions
- ❌ Cannot access user's encrypted data
- ❌ Cannot modify public blockchain directly

### User Access
- ✅ View own transactions
- ✅ Decrypt own encrypted data (with password)
- ✅ Submit claims
- ❌ Cannot access other users' encrypted data
- ❌ Cannot access private blockchain

## Implementation Details

### Smart Contract (VehicleInsurance.sol)

```solidity
// User struct with encrypted data CID
struct User {
    address userAddress;
    string encryptedUserDataCID; // IPFS CID - encrypted, password-protected
    bool registered;
    uint256 registrationDate;
}

// Transaction struct - visible to all
struct Transaction {
    uint256 txId;
    address user;
    string txType;
    uint256 timestamp;
    bytes32 txHash;
}
```

### Fabric Simulation (index.js)

```javascript
// Company registry (private)
const companies = [
  { id: 'COMP001', name: 'Insurance Company A', role: 'insurer' },
  { id: 'COMP002', name: 'Police Department', role: 'authority' },
  { id: 'COMP003', name: 'Hospital Network', role: 'medical' }
];
```

### Encrypted IPFS Service

```python
# Encrypt user data before IPFS upload
encrypted_data = fernet.encrypt(user_data_json)
cid = await ipfs_service.upload_file(encrypted_data)

# Only user with password can decrypt
decrypted_data = fernet.decrypt(encrypted_data_from_ipfs)
```

## Benefits of Hybrid Architecture

1. **Transparency:** Public blockchain ensures all transactions are visible
2. **Privacy:** Sensitive data encrypted and password-protected
3. **Security:** Private blockchain for company verification
4. **Decentralization:** IPFS for distributed storage
5. **Access Control:** Multi-layer security model

## Summary

✅ **Users** → Public Blockchain (Ethereum) - All transactions visible  
✅ **Companies** → Private Blockchain (Fabric) - Private verification  
✅ **Sensitive Data** → Encrypted IPFS - Password-protected, inaccessible without key  
✅ **Public Data** → IPFS - Accessible via CID  
✅ **Transaction Visibility** → Public Blockchain - All users can see all transactions  

This implementation ensures:
- All blockchain transactions are visible to users (public blockchain)
- Companies operate on private blockchain (not accessible to users)
- Sensitive data (user ID, password) encrypted on IPFS and cannot be accessed by anyone without password

