# ⚡ Quick Start Guide

Get the Vehicle Insurance System running in 5 minutes!

## Prerequisites Check

```bash
node --version  # Should be v18+
python --version  # Should be v3.9+
npm --version
```

## Installation (One Command)

```bash
# Install all dependencies
npm run install-all && cd ml-backend && pip install -r requirements.txt && cd ..
```

## Start Everything

### Windows:
```powershell
.\scripts\start-all.ps1
```

### Linux/Mac:
```bash
chmod +x scripts/start-all.sh
./scripts/start-all.sh
```

## Manual Start (If Scripts Don't Work)

**Terminal 1 - Blockchain:**
```bash
cd smart-contracts
npx hardhat node
# Wait for "Started HTTP and WebSocket JSON-RPC server"
# Then in new terminal:
npm run deploy
```

**Terminal 2 - Fabric:**
```bash
cd fabric-simulation
npm start
```

**Terminal 3 - ML Backend:**
```bash
cd ml-backend
uvicorn main:app --reload
```

**Terminal 4 - Frontend:**
```bash
cd frontend-dapp
npm run dev
```

## First Steps

1. **Open Browser:** `http://localhost:3000`

2. **Connect MetaMask:**
   - Install MetaMask extension
   - Add network:
     - Name: `Hardhat Local`
     - RPC: `http://localhost:8545`
     - Chain ID: `31337`
     - Currency: `ETH`
   - Import test account (use private key from Hardhat output)

3. **Create Policy:**
   - Click "Create Policy"
   - Fill form and submit
   - Approve in MetaMask

4. **Submit Claim:**
   - Go to "Upload Claim"
   - Enter Policy ID
   - Upload any image
   - Watch the magic happen! ✨

## Troubleshooting

**"Cannot connect to wallet"**
- Ensure Hardhat node is running
- Check MetaMask network is set to `localhost:8545`

**"Contract not found"**
- Run `npm run deploy` in smart-contracts
- Copy address to `frontend-dapp/.env`

**"ML backend error"**
- Install Python dependencies: `pip install -r ml-backend/requirements.txt`
- Check Python version: `python --version` (needs 3.9+)

**Port already in use**
- Change ports in config files
- Or kill processes using ports 3000, 8000, 3001, 8545

## Test the System

```bash
# Health checks
curl http://localhost:8000/health
curl http://localhost:3001/fabric/health
```

## Next Steps

- Read full [README.md](README.md) for detailed documentation
- Check [DEPLOYMENT.md](DEPLOYMENT.md) for production setup
- Explore the code to understand the architecture

Happy coding! 🚀

