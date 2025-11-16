import { useState } from 'react'
import { ethers } from 'ethers'
import axios from 'axios'

function UploadClaim({ contract, account, isConnected, apiBaseUrl }) {
  const [formData, setFormData] = useState({
    policyId: '',
    image: null
  })
  const [loading, setLoading] = useState(false)
  const [progress, setProgress] = useState('')
  const [claimId, setClaimId] = useState(null)
  const [txHash, setTxHash] = useState(null)
  const [ipfsEvidenceCID, setIpfsEvidenceCID] = useState(null)
  const [mlReportCID, setMlReportCID] = useState(null)
  const [mlReport, setMlReport] = useState(null)

  const handleImageChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFormData({ ...formData, image: e.target.files[0] })
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!isConnected || !contract) {
      alert('Please connect your wallet first!')
      return
    }

    if (!formData.image) {
      alert('Please select an image!')
      return
    }

    setLoading(true)
    setProgress('Uploading image to IPFS...')

    try {
      // Step 1: Upload image to IPFS
      const imageFormData = new FormData()
      imageFormData.append('file', formData.image)

      const ipfsResponse = await axios.post(
        `${apiBaseUrl}/upload-ipfs`,
        imageFormData,
        {
          headers: { 'Content-Type': 'multipart/form-data' }
        }
      )

      const evidenceCID = ipfsResponse.data.cid
      setIpfsEvidenceCID(evidenceCID)
      setProgress('Image uploaded to IPFS. Running ML analysis...')

      // Step 2: Run ML analysis
      const mlResponse = await axios.post(`${apiBaseUrl}/run-ml`, {
        ipfs_cid: evidenceCID
      })

      const mlData = mlResponse.data
      setMlReport(mlData)
      setProgress('ML analysis complete. Uploading ML report to IPFS...')

      // Step 3: Upload ML report to IPFS
      const mlReportBlob = new Blob([JSON.stringify(mlData)], {
        type: 'application/json'
      })
      const mlReportFormData = new FormData()
      mlReportFormData.append('file', mlReportBlob, 'ml-report.json')

      const mlReportIpfsResponse = await axios.post(
        `${apiBaseUrl}/upload-ipfs`,
        mlReportFormData,
        {
          headers: { 'Content-Type': 'multipart/form-data' }
        }
      )

      const mlReportCID = mlReportIpfsResponse.data.cid
      setMlReportCID(mlReportCID)
      setProgress('Submitting claim to blockchain...')

      // Step 4: Submit claim to smart contract
      const tx = await contract.submitClaim(
        formData.policyId,
        evidenceCID,
        mlReportCID,
        mlData.severity
      )

      setTxHash(tx.hash)
      setProgress('Waiting for transaction confirmation...')

      const receipt = await tx.wait()

      // Extract claim ID from event
      const event = receipt.logs.find(
        log => {
          try {
            const parsed = contract.interface.parseLog(log)
            return parsed.name === 'ClaimSubmitted'
          } catch {
            return false
          }
        }
      )

      if (event) {
        const parsed = contract.interface.parseLog(event)
        const newClaimId = parsed.args.claimId.toString()
        setClaimId(newClaimId)
      }

      setProgress('Claim submitted successfully!')
      alert('Claim submitted successfully!')

      // Step 5: Trigger backend evaluation (which calls Fabric)
      try {
        await axios.post(`${apiBaseUrl}/evaluate-claim`, {
          claim_id: claimId || receipt.logs.length,
          policy_id: formData.policyId,
          severity: mlData.severity,
          ipfs_evidence_cid: evidenceCID,
          ml_report_cid: mlReportCID
        })
      } catch (error) {
        console.error('Error triggering evaluation:', error)
      }

      // Reset form
      setFormData({ policyId: '', image: null })
    } catch (error) {
      console.error('Error submitting claim:', error)
      alert('Failed to submit claim: ' + error.message)
      setProgress('')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto mt-8">
      <div className="bg-white rounded-lg shadow-xl p-8">
        <h2 className="text-3xl font-bold text-gray-800 mb-6">
          Submit Insurance Claim
        </h2>

        {!isConnected && (
          <div className="bg-yellow-50 border border-yellow-200 rounded p-4 mb-4">
            <p className="text-yellow-800">
              Please connect your MetaMask wallet to submit a claim.
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Policy ID
            </label>
            <input
              type="text"
              value={formData.policyId}
              onChange={(e) =>
                setFormData({ ...formData, policyId: e.target.value })
              }
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              placeholder="Enter your policy ID"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Accident Image
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
            {formData.image && (
              <div className="mt-2">
                <img
                  src={URL.createObjectURL(formData.image)}
                  alt="Preview"
                  className="max-w-xs rounded-lg shadow"
                />
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={loading || !isConnected}
            className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition"
          >
            {loading ? 'Processing...' : 'Submit Claim'}
          </button>
        </form>

        {progress && (
          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <p className="text-sm text-blue-800">{progress}</p>
          </div>
        )}

        {ipfsEvidenceCID && (
          <div className="mt-4 p-4 bg-green-50 rounded-lg">
            <p className="text-sm font-semibold text-gray-700">IPFS Evidence CID:</p>
            <p className="text-xs font-mono text-green-800 break-all">{ipfsEvidenceCID}</p>
          </div>
        )}

        {mlReport && (
          <div className="mt-4 p-4 bg-purple-50 rounded-lg">
            <p className="text-sm font-semibold text-gray-700">ML Analysis Report:</p>
            <pre className="text-xs text-purple-800 mt-2 overflow-auto">
              {JSON.stringify(mlReport, null, 2)}
            </pre>
          </div>
        )}

        {mlReportCID && (
          <div className="mt-4 p-4 bg-indigo-50 rounded-lg">
            <p className="text-sm font-semibold text-gray-700">IPFS ML Report CID:</p>
            <p className="text-xs font-mono text-indigo-800 break-all">{mlReportCID}</p>
          </div>
        )}

        {txHash && (
          <div className="mt-4 p-4 bg-green-50 rounded-lg">
            <p className="text-sm font-semibold text-gray-700">Transaction Hash:</p>
            <p className="text-xs font-mono text-green-800 break-all">{txHash}</p>
          </div>
        )}

        {claimId && (
          <div className="mt-4 p-4 bg-blue-50 rounded-lg">
            <p className="text-sm font-semibold text-blue-800">
              Claim ID: {claimId}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

export default UploadClaim

