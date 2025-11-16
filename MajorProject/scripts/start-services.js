const { spawn } = require('child_process');
const path = require('path');

console.log('🚀 Starting Hybrid Blockchain Vehicle Insurance System...\n');

// Start Hardhat node
console.log('📦 Starting Hardhat node...');
const hardhat = spawn('npx', ['hardhat', 'node'], {
  cwd: path.join(__dirname, '..', 'smart-contracts'),
  shell: true,
  stdio: 'inherit'
});

// Wait a bit for Hardhat to start, then deploy contracts
setTimeout(() => {
  console.log('\n📝 Deploying smart contracts...');
  const deploy = spawn('npm', ['run', 'deploy'], {
    cwd: path.join(__dirname, '..', 'smart-contracts'),
    shell: true,
    stdio: 'inherit'
  });
  
  deploy.on('close', () => {
    console.log('✅ Contracts deployed!\n');
  });
}, 5000);

// Start Fabric simulation
setTimeout(() => {
  console.log('🔗 Starting Fabric simulation...');
  const fabric = spawn('npm', ['start'], {
    cwd: path.join(__dirname, '..', 'fabric-simulation'),
    shell: true,
    stdio: 'inherit'
  });
}, 3000);

// Start ML backend
setTimeout(() => {
  console.log('🤖 Starting ML backend...');
  const ml = spawn('python', ['-m', 'uvicorn', 'main:app', '--reload'], {
    cwd: path.join(__dirname, '..', 'ml-backend'),
    shell: true,
    stdio: 'inherit'
  });
}, 6000);

// Start frontend
setTimeout(() => {
  console.log('🌐 Starting frontend DApp...');
  const frontend = spawn('npm', ['run', 'dev'], {
    cwd: path.join(__dirname, '..', 'frontend-dapp'),
    shell: true,
    stdio: 'inherit'
  });
}, 9000);

// Handle process termination
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down all services...');
  process.exit(0);
});

console.log('\n✅ All services starting!');
console.log('🌐 Frontend: http://localhost:3000');
console.log('🤖 ML API: http://localhost:8000');
console.log('🔗 Fabric: http://localhost:3001');
console.log('⛓️  Hardhat: http://localhost:8545');
console.log('\nPress Ctrl+C to stop all services\n');

