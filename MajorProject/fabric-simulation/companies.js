// Company management for private blockchain (Fabric simulation)

const companies = [
  {
    id: 'COMP001',
    name: 'Insurance Company A',
    role: 'insurer',
    publicKey: '0x1234567890abcdef',
    permissions: ['verify_claims', 'approve_policies', 'access_private_data'],
    registeredAt: new Date().toISOString()
  },
  {
    id: 'COMP002',
    name: 'Police Department',
    role: 'authority',
    publicKey: '0xabcdef1234567890',
    permissions: ['verify_claims', 'access_private_data'],
    registeredAt: new Date().toISOString()
  },
  {
    id: 'COMP003',
    name: 'Hospital Network',
    role: 'medical',
    publicKey: '0x9876543210fedcba',
    permissions: ['verify_claims', 'access_medical_data'],
    registeredAt: new Date().toISOString()
  },
  {
    id: 'COMP004',
    name: 'Vehicle Inspection Authority',
    role: 'inspection',
    publicKey: '0xfedcba0987654321',
    permissions: ['verify_claims', 'inspect_vehicles'],
    registeredAt: new Date().toISOString()
  }
];

// Company registry in private blockchain
const companyRegistry = new Map();

// Initialize companies
companies.forEach(company => {
  companyRegistry.set(company.id, company);
});

function getCompany(companyId) {
  return companyRegistry.get(companyId);
}

function getAllCompanies() {
  return Array.from(companyRegistry.values());
}

function registerCompany(companyData) {
  const companyId = `COMP${String(companyRegistry.size + 1).padStart(3, '0')}`;
  const company = {
    id: companyId,
    ...companyData,
    registeredAt: new Date().toISOString()
  };
  companyRegistry.set(companyId, company);
  return company;
}

function verifyCompanyPermission(companyId, permission) {
  const company = getCompany(companyId);
  if (!company) return false;
  return company.permissions.includes(permission);
}

module.exports = {
  getCompany,
  getAllCompanies,
  registerCompany,
  verifyCompanyPermission,
  companies
};

