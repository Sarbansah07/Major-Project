const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const level = require('level');
const path = require('path');
const { getCompany, getAllCompanies, registerCompany, verifyCompanyPermission } = require('./companies');

const app = express();
const PORT = process.env.PORT || 3001;

// Initialize LevelDB (simulating Fabric's private ledger)
const dbPath = path.join(__dirname, 'fabric-db');
const db = level(dbPath, { valueEncoding: 'json' });

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Simulate Fabric chaincode validation logic
async function validateClaim(claimId, severity, metadata = {}) {
  /**
   * Mock Fabric chaincode validation
   * In a real Fabric network, this would:
   * 1. Query private data collection
   * 2. Verify with police/hospital records
   * 3. Check against business rules
   * 4. Return verification result
   */
  
  // Business rules for validation
  const rules = {
    minSeverity: 30,  // Minimum severity to be considered
    requirePoliceReport: severity < 60,  // Lower severity needs police verification
    requireHospitalReport: severity >= 70,  // High severity needs hospital report
  };

  // Simulate validation checks
  let verified = false;
  let reason = '';

  // Check severity threshold
  if (severity < rules.minSeverity) {
    verified = false;
    reason = 'Severity too low for claim processing';
    return { verified, reason, claimId, severity };
  }

  // For high severity (>= 60), auto-verify if metadata is present
  if (severity >= 60) {
    // Simulate checking against private data
    // In real Fabric, this would query private data collection
    const hasValidMetadata = metadata.policeReport || metadata.hospitalReport || true;
    
    if (hasValidMetadata) {
      verified = true;
      reason = 'High severity claim with valid metadata';
    } else {
      verified = false;
      reason = 'Missing required documentation for high severity claim';
    }
  } else {
    // For lower severity, require explicit verification
    // Simulate police/hospital verification
    const hasPoliceVerification = metadata.policeReport || Math.random() > 0.3; // 70% chance
    const hasHospitalVerification = severity >= 50 ? (metadata.hospitalReport || Math.random() > 0.4) : true;

    if (hasPoliceVerification && hasHospitalVerification) {
      verified = true;
      reason = 'Verified by police and hospital records';
    } else {
      verified = false;
      reason = 'Insufficient verification from authorities';
    }
  }

  return {
    verified,
    reason,
    claimId,
    severity,
    timestamp: new Date().toISOString(),
    validatedBy: 'Fabric-Chaincode-Simulation'
  };
}

// Routes

app.get('/', (req, res) => {
  res.json({
    message: 'Hyperledger Fabric Simulation API (Private Blockchain)',
    status: 'running',
    blockchain: 'Consortium (Private)',
    endpoints: {
      companies: 'GET /fabric/companies',
      registerCompany: 'POST /fabric/companies/register',
      verify: 'POST /fabric/verify',
      getClaim: 'GET /fabric/claim/:claimId',
      listClaims: 'GET /fabric/claims',
      transactions: 'GET /fabric/transactions'
    }
  });
});

// Company management endpoints (Private Blockchain)
app.get('/fabric/companies', (req, res) => {
  try {
    const companies = getAllCompanies();
    res.json({
      total: companies.length,
      companies: companies.map(c => ({
        id: c.id,
        name: c.name,
        role: c.role,
        registeredAt: c.registeredAt
        // Don't expose publicKey and permissions to unauthorized requests
      }))
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/fabric/companies/register', (req, res) => {
  try {
    const { name, role, publicKey, permissions } = req.body;
    const company = registerCompany({ name, role, publicKey, permissions });
    res.json({
      success: true,
      company: {
        id: company.id,
        name: company.name,
        role: company.role,
        registeredAt: company.registeredAt
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/fabric/companies/:companyId', (req, res) => {
  try {
    const company = getCompany(req.params.companyId);
    if (!company) {
      return res.status(404).json({ error: 'Company not found' });
    }
    res.json(company);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/fabric/verify', async (req, res) => {
  try {
    const { claimId, severity, metadata = {}, companyId } = req.body;

    if (!claimId || severity === undefined) {
      return res.status(400).json({
        verified: false,
        error: 'Missing required fields: claimId and severity'
      });
    }

    // Verify company has permission (if companyId provided)
    if (companyId && !verifyCompanyPermission(companyId, 'verify_claims')) {
      return res.status(403).json({
        verified: false,
        error: 'Company does not have permission to verify claims'
      });
    }

    // Validate claim
    const validationResult = await validateClaim(claimId, severity, metadata);
    
    // Add company info if provided
    if (companyId) {
      const company = getCompany(companyId);
      validationResult.validatedBy = company ? company.name : 'Fabric-Chaincode-Simulation';
      validationResult.companyId = companyId;
    }

    // Store in LevelDB (simulating Fabric's private ledger)
    const claimKey = `claim:${claimId}`;
    const transactionData = {
      claimId,
      severity,
      verified: validationResult.verified,
      reason: validationResult.reason,
      timestamp: validationResult.timestamp,
      metadata,
      companyId: companyId || null,
      transactionType: 'CLAIM_VERIFICATION'
    };
    
    await db.put(claimKey, transactionData);

    // Store transaction in transaction log
    const txKey = `tx:${Date.now()}:${claimId}`;
    await db.put(txKey, {
      ...transactionData,
      transactionId: txKey,
      blockchain: 'private'
    });

    // Also store in verification index
    const verifyKey = `verify:${claimId}`;
    await db.put(verifyKey, {
      verified: validationResult.verified,
      timestamp: validationResult.timestamp
    });

    res.json(validationResult);
  } catch (error) {
    console.error('Fabric verification error:', error);
    res.status(500).json({
      verified: false,
      error: 'Internal server error',
      message: error.message
    });
  }
});

app.get('/fabric/claim/:claimId', async (req, res) => {
  try {
    const { claimId } = req.params;
    const claimKey = `claim:${claimId}`;

    try {
      const claimData = await db.get(claimKey);
      res.json(claimData);
    } catch (error) {
      if (error.notFound) {
        res.status(404).json({
          error: 'Claim not found in Fabric ledger',
          claimId
        });
      } else {
        throw error;
      }
    }
  } catch (error) {
    console.error('Error fetching claim:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
});

app.get('/fabric/claims', async (req, res) => {
  try {
    const claims = [];
    
    // Iterate through all claim records
    for await (const [key, value] of db.iterator({ gt: 'claim:', lt: 'claim:\xff' })) {
      claims.push(value);
    }

    res.json({
      total: claims.length,
      claims
    });
  } catch (error) {
    console.error('Error listing claims:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
});

app.get('/fabric/transactions', async (req, res) => {
  try {
    const transactions = [];
    
    // Iterate through all transaction records
    for await (const [key, value] of db.iterator({ gt: 'tx:', lt: 'tx:\xff' })) {
      transactions.push(value);
    }

    res.json({
      total: transactions.length,
      blockchain: 'private',
      transactions: transactions.sort((a, b) => b.timestamp.localeCompare(a.timestamp))
    });
  } catch (error) {
    console.error('Error listing transactions:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
});

app.get('/fabric/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'Fabric Simulation',
    blockchain: 'Consortium (Private)',
    db: 'LevelDB',
    companies: getAllCompanies().length,
    timestamp: new Date().toISOString()
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    error: 'Internal server error',
    message: err.message
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Fabric Simulation API (Private Blockchain) running on http://localhost:${PORT}`);
  console.log(`📦 LevelDB storage: ${dbPath}`);
  console.log(`🏢 Registered companies: ${getAllCompanies().length}`);
  console.log(`✅ Ready to validate claims`);
  console.log(`🔒 Private blockchain - Companies only`);
});

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🛑 Shutting down Fabric Simulation...');
  await db.close();
  process.exit(0);
});

