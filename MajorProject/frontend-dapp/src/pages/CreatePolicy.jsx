import { useState } from 'react'
import { ethers } from 'ethers'

function CreatePolicy({ contract, account, isConnected }) {
  const [formData, setFormData] = useState({
    vehicleId: '',
    startDate: '',
    endDate: '',
    premium: ''
  })
  const [loading, setLoading] = useState(false)
  const [txHash, setTxHash] = useState(null)
  const [policyId, setPolicyId] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!isConnected || !contract) {
      alert('Please connect your wallet first!')
      return
    }

    setLoading(true)
    try {
      const startTimestamp = Math.floor(new Date(formData.startDate).getTime() / 1000)
      const endTimestamp = Math.floor(new Date(formData.endDate).getTime() / 1000)
      const premiumWei = ethers.parseEther(formData.premium)

      const tx = await contract.registerPolicy(
        formData.vehicleId,
        startTimestamp,
        endTimestamp,
        premiumWei
      )

      setTxHash(tx.hash)
      const receipt = await tx.wait()

      // Listen for PolicyRegistered event
      const event = receipt.logs.find(
        log => {
          try {
            const parsed = contract.interface.parseLog(log)
            return parsed.name === 'PolicyRegistered'
          } catch {
            return false
          }
        }
      )

      if (event) {
        const parsed = contract.interface.parseLog(event)
        const newPolicyId = parsed.args.policyId.toString()
        setPolicyId(newPolicyId)
      }

      alert('Policy created successfully!')
      setFormData({ vehicleId: '', startDate: '', endDate: '', premium: '' })
    } catch (error) {
      console.error('Error creating policy:', error)
      alert('Failed to create policy: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto mt-8">
      <div className="bg-white rounded-lg shadow-xl p-8">
        <h2 className="text-3xl font-bold text-gray-800 mb-6">
          Create New Insurance Policy
        </h2>

        {!isConnected && (
          <div className="bg-yellow-50 border border-yellow-200 rounded p-4 mb-4">
            <p className="text-yellow-800">
              Please connect your MetaMask wallet to create a policy.
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Vehicle ID
            </label>
            <input
              type="text"
              value={formData.vehicleId}
              onChange={(e) =>
                setFormData({ ...formData, vehicleId: e.target.value })
              }
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              placeholder="Enter vehicle ID"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Start Date
            </label>
            <input
              type="date"
              value={formData.startDate}
              onChange={(e) =>
                setFormData({ ...formData, startDate: e.target.value })
              }
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              End Date
            </label>
            <input
              type="date"
              value={formData.endDate}
              onChange={(e) =>
                setFormData({ ...formData, endDate: e.target.value })
              }
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Premium (ETH)
            </label>
            <input
              type="number"
              step="0.001"
              value={formData.premium}
              onChange={(e) =>
                setFormData({ ...formData, premium: e.target.value })
              }
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              placeholder="0.1"
            />
          </div>

          <button
            type="submit"
            disabled={loading || !isConnected}
            className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition"
          >
            {loading ? 'Creating Policy...' : 'Create Policy'}
          </button>
        </form>

        {txHash && (
          <div className="mt-6 p-4 bg-green-50 rounded-lg">
            <p className="text-sm text-gray-600">Transaction Hash:</p>
            <p className="text-xs font-mono text-green-800 break-all">{txHash}</p>
          </div>
        )}

        {policyId && (
          <div className="mt-4 p-4 bg-blue-50 rounded-lg">
            <p className="text-sm font-semibold text-blue-800">
              Policy ID: {policyId}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

export default CreatePolicy

