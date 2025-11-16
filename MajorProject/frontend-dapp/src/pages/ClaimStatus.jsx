import { useState, useEffect } from 'react'
import { ethers } from 'ethers'
import axios from 'axios'

function ClaimStatus({ contract, account, isConnected, apiBaseUrl }) {
  const [claimId, setClaimId] = useState('')
  const [claimData, setClaimData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [fabricStatus, setFabricStatus] = useState(null)

  useEffect(() => {
    if (contract && claimData) {
      // Listen for claim events
      const filter = contract.filters.ClaimEvaluated(claimData.id)
      contract.on(filter, (claimId, severity, fabricVerified) => {
        loadClaimData()
      })

      const filterApproved = contract.filters.ClaimApproved(claimData.id)
      contract.on(filterApproved, (claimId, policyId, payout) => {
        loadClaimData()
      })

      const filterRejected = contract.filters.ClaimRejected(claimData.id)
      contract.on(filterRejected, (claimId, policyId, reason) => {
        loadClaimData()
      })

      return () => {
        contract.removeAllListeners()
      }
    }
  }, [contract, claimData])

  const loadClaimData = async () => {
    if (!contract || !claimId) {
      alert('Please connect wallet and enter a claim ID')
      return
    }

    setLoading(true)
    try {
      const claim = await contract.getClaim(claimId)
      
      // Check if claim exists
      if (claim.id.toString() === '0') {
        alert('Claim not found')
        setLoading(false)
        return
      }
      
      const statusMap = {
        0: 'PENDING',
        1: 'APPROVED',
        2: 'REJECTED',
        3: 'PAID'
      }

      const claimInfo = {
        id: claim.id.toString(),
        policyId: claim.policyId.toString(),
        ipfsEvidenceCID: claim.ipfsEvidenceCID,
        mlReportCID: claim.mlReportCID,
        status: statusMap[claim.status],
        payout: ethers.formatEther(claim.payout),
        severity: claim.severity.toString(),
        fabricVerified: claim.fabricVerified,
        timestamp: new Date(Number(claim.timestamp) * 1000).toLocaleString()
      }

      setClaimData(claimInfo)

      // Fetch Fabric verification status
      try {
        const fabricResponse = await axios.post(
          `${apiBaseUrl}/fabric-verify`,
          {
            claimId: claimId,
            severity: claimInfo.severity
          }
        )
        setFabricStatus(fabricResponse.data)
      } catch (error) {
        console.error('Error fetching Fabric status:', error)
      }
    } catch (error) {
      console.error('Error loading claim:', error)
      alert('Failed to load claim: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (e) => {
    e.preventDefault()
    loadClaimData()
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'APPROVED':
        return 'bg-green-100 text-green-800'
      case 'REJECTED':
        return 'bg-red-100 text-red-800'
      case 'PAID':
        return 'bg-blue-100 text-blue-800'
      default:
        return 'bg-yellow-100 text-yellow-800'
    }
  }

  return (
    <div className="max-w-4xl mx-auto mt-8">
      <div className="bg-white rounded-lg shadow-xl p-8">
        <h2 className="text-3xl font-bold text-gray-800 mb-6">
          Check Claim Status
        </h2>

        {!isConnected && (
          <div className="bg-yellow-50 border border-yellow-200 rounded p-4 mb-4">
            <p className="text-yellow-800">
              Please connect your MetaMask wallet to check claim status.
            </p>
          </div>
        )}

        <form onSubmit={handleSearch} className="mb-6">
          <div className="flex gap-4">
            <input
              type="text"
              value={claimId}
              onChange={(e) => setClaimId(e.target.value)}
              placeholder="Enter Claim ID"
              required
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
            <button
              type="submit"
              disabled={loading || !isConnected}
              className="px-6 py-2 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {loading ? 'Loading...' : 'Search'}
            </button>
          </div>
        </form>

        {claimData && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600">Claim ID</p>
                <p className="text-lg font-semibold">{claimData.id}</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600">Policy ID</p>
                <p className="text-lg font-semibold">{claimData.policyId}</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600">Status</p>
                <span
                  className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(
                    claimData.status
                  )}`}
                >
                  {claimData.status}
                </span>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600">Severity</p>
                <p className="text-lg font-semibold">{claimData.severity}/100</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600">Payout</p>
                <p className="text-lg font-semibold">{claimData.payout} ETH</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600">Fabric Verified</p>
                <p className="text-lg font-semibold">
                  {claimData.fabricVerified ? '✅ Yes' : '❌ No'}
                </p>
              </div>
            </div>

            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-2">IPFS Evidence CID</p>
              <p className="text-xs font-mono break-all">{claimData.ipfsEvidenceCID}</p>
            </div>

            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-2">IPFS ML Report CID</p>
              <p className="text-xs font-mono break-all">{claimData.mlReportCID}</p>
            </div>

            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600">Submitted At</p>
              <p className="text-sm font-semibold">{claimData.timestamp}</p>
            </div>

            {fabricStatus && (
              <div className="p-4 bg-indigo-50 rounded-lg">
                <p className="text-sm font-semibold text-indigo-800">
                  Fabric Verification Status:
                </p>
                <pre className="text-xs text-indigo-800 mt-2 overflow-auto">
                  {JSON.stringify(fabricStatus, null, 2)}
                </pre>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default ClaimStatus

