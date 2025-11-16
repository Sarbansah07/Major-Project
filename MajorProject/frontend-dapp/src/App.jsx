import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom'
import { ethers } from 'ethers'
import CreatePolicy from './pages/CreatePolicy'
import UploadClaim from './pages/UploadClaim'
import ClaimStatus from './pages/ClaimStatus'
import Transactions from './pages/Transactions'
import './App.css'

// Contract ABI (simplified - in production, import from artifacts)
import contractABI from './contracts/VehicleInsurance.json'

const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS || '0x5FbDB2315678afecb367f032d93F642f64180aa3'
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'

function App() {
  const [account, setAccount] = useState(null)
  const [provider, setProvider] = useState(null)
  const [contract, setContract] = useState(null)
  const [isConnected, setIsConnected] = useState(false)

  useEffect(() => {
    checkWalletConnection()
  }, [])

  const checkWalletConnection = async () => {
    if (typeof window.ethereum !== 'undefined') {
      const accounts = await window.ethereum.request({ method: 'eth_accounts' })
      if (accounts.length > 0) {
        connectWallet()
      }
    }
  }

  const connectWallet = async () => {
    if (typeof window.ethereum !== 'undefined') {
      try {
        const provider = new ethers.BrowserProvider(window.ethereum)
        const accounts = await provider.send('eth_requestAccounts', [])
        const signer = await provider.getSigner()
        
        const contractInstance = new ethers.Contract(
          CONTRACT_ADDRESS,
          contractABI.abi,
          signer
        )

        setProvider(provider)
        setAccount(accounts[0])
        setContract(contractInstance)
        setIsConnected(true)

        // Listen for account changes
        window.ethereum.on('accountsChanged', (accounts) => {
          if (accounts.length === 0) {
            setIsConnected(false)
            setAccount(null)
          } else {
            connectWallet()
          }
        })
      } catch (error) {
        console.error('Error connecting wallet:', error)
        alert('Failed to connect wallet. Please install MetaMask.')
      }
    } else {
      alert('Please install MetaMask to use this DApp!')
    }
  }

  return (
    <Router>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <nav className="bg-white shadow-lg">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16">
              <div className="flex items-center">
                <h1 className="text-2xl font-bold text-indigo-600">
                  🚗 Vehicle Insurance DApp
                </h1>
              </div>
              <div className="flex items-center space-x-4">
                <Link
                  to="/"
                  className="px-4 py-2 text-gray-700 hover:text-indigo-600"
                >
                  Create Policy
                </Link>
                <Link
                  to="/upload-claim"
                  className="px-4 py-2 text-gray-700 hover:text-indigo-600"
                >
                  Upload Claim
                </Link>
                <Link
                  to="/claim-status"
                  className="px-4 py-2 text-gray-700 hover:text-indigo-600"
                >
                  Claim Status
                </Link>
                <Link
                  to="/transactions"
                  className="px-4 py-2 text-gray-700 hover:text-indigo-600"
                >
                  Transactions
                </Link>
                {isConnected ? (
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-600">
                      {account?.slice(0, 6)}...{account?.slice(-4)}
                    </span>
                    <button
                      onClick={() => {
                        setIsConnected(false)
                        setAccount(null)
                        setContract(null)
                      }}
                      className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
                    >
                      Disconnect
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={connectWallet}
                    className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700"
                  >
                    Connect Wallet
                  </button>
                )}
              </div>
            </div>
          </div>
        </nav>

        <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <Routes>
            <Route
              path="/"
              element={
                <CreatePolicy
                  contract={contract}
                  account={account}
                  isConnected={isConnected}
                />
              }
            />
            <Route
              path="/upload-claim"
              element={
                <UploadClaim
                  contract={contract}
                  account={account}
                  isConnected={isConnected}
                  apiBaseUrl={API_BASE_URL}
                />
              }
            />
            <Route
              path="/claim-status"
              element={
                <ClaimStatus
                  contract={contract}
                  account={account}
                  isConnected={isConnected}
                  apiBaseUrl={API_BASE_URL}
                />
              }
            />
            <Route
              path="/transactions"
              element={
                <Transactions
                  contract={contract}
                  account={account}
                  isConnected={isConnected}
                />
              }
            />
          </Routes>
        </main>
      </div>
    </Router>
  )
}

export default App

