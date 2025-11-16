import { useState, useEffect } from 'react'
import { ethers } from 'ethers'

function Transactions({ contract, account, isConnected }) {
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(false)
  const [totalTransactions, setTotalTransactions] = useState(0)

  useEffect(() => {
    if (contract && isConnected) {
      loadTransactions()
      
      // Listen for new transactions
      const filter = contract.filters.TransactionRecorded()
      contract.on(filter, () => {
        loadTransactions()
      })
      
      return () => {
        contract.removeAllListeners()
      }
    }
  }, [contract, isConnected])

  const loadTransactions = async () => {
    if (!contract) return

    setLoading(true)
    try {
      // Get total transaction count
      const total = await contract.getTotalTransactions()
      setTotalTransactions(Number(total))

      // Get all transactions
      const allTxs = await contract.getAllTransactions()
      
      const formattedTxs = allTxs.map((tx, index) => ({
        id: Number(tx.txId),
        user: tx.user,
        type: tx.txType,
        timestamp: new Date(Number(tx.timestamp) * 1000).toLocaleString(),
        txHash: tx.txHash,
        isCurrentUser: tx.user.toLowerCase() === account?.toLowerCase()
      }))

      // Sort by ID (newest first)
      formattedTxs.sort((a, b) => b.id - a.id)
      setTransactions(formattedTxs)
    } catch (error) {
      console.error('Error loading transactions:', error)
      alert('Failed to load transactions: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const getUserTransactions = async () => {
    if (!contract || !account) return

    setLoading(true)
    try {
      const userTxs = await contract.getUserTransactions(account)
      
      const formattedTxs = userTxs.map(tx => ({
        id: Number(tx.txId),
        user: tx.user,
        type: tx.txType,
        timestamp: new Date(Number(tx.timestamp) * 1000).toLocaleString(),
        txHash: tx.txHash,
        isCurrentUser: true
      }))

      formattedTxs.sort((a, b) => b.id - a.id)
      setTransactions(formattedTxs)
    } catch (error) {
      console.error('Error loading user transactions:', error)
      alert('Failed to load user transactions: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const getTransactionTypeColor = (type) => {
    const colors = {
      'USER_REGISTERED': 'bg-blue-100 text-blue-800',
      'POLICY_REGISTERED': 'bg-green-100 text-green-800',
      'CLAIM_SUBMITTED': 'bg-yellow-100 text-yellow-800',
      'CLAIM_EVALUATED': 'bg-purple-100 text-purple-800',
      'CLAIM_APPROVED': 'bg-emerald-100 text-emerald-800',
      'CLAIM_REJECTED': 'bg-red-100 text-red-800',
      'PAYOUT_RELEASED': 'bg-indigo-100 text-indigo-800'
    }
    return colors[type] || 'bg-gray-100 text-gray-800'
  }

  return (
    <div className="max-w-6xl mx-auto mt-8">
      <div className="bg-white rounded-lg shadow-xl p-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-3xl font-bold text-gray-800">
            Public Blockchain Transactions
          </h2>
          <div className="flex gap-2">
            <button
              onClick={loadTransactions}
              disabled={loading || !isConnected}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:bg-gray-400"
            >
              All Transactions
            </button>
            <button
              onClick={getUserTransactions}
              disabled={loading || !isConnected}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
            >
              My Transactions
            </button>
          </div>
        </div>

        {!isConnected && (
          <div className="bg-yellow-50 border border-yellow-200 rounded p-4 mb-4">
            <p className="text-yellow-800">
              Please connect your MetaMask wallet to view transactions.
            </p>
          </div>
        )}

        <div className="mb-4">
          <p className="text-sm text-gray-600">
            Total Transactions on Public Blockchain: <span className="font-semibold">{totalTransactions}</span>
          </p>
          <p className="text-xs text-gray-500 mt-1">
            All transactions are visible on the public blockchain (Ethereum). 
            Sensitive data is encrypted and stored on IPFS.
          </p>
        </div>

        {loading ? (
          <div className="text-center py-8">
            <p className="text-gray-600">Loading transactions...</p>
          </div>
        ) : transactions.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-600">No transactions found.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    TX ID
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    User Address
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Timestamp
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Transaction Hash
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {transactions.map((tx) => (
                  <tr
                    key={tx.id}
                    className={tx.isCurrentUser ? 'bg-blue-50' : ''}
                  >
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      #{tx.id}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getTransactionTypeColor(
                          tx.type
                        )}`}
                      >
                        {tx.type}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <span className={tx.isCurrentUser ? 'font-semibold text-blue-600' : ''}>
                        {tx.user.slice(0, 6)}...{tx.user.slice(-4)}
                      </span>
                      {tx.isCurrentUser && (
                        <span className="ml-2 text-xs text-blue-600">(You)</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {tx.timestamp}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-500">
                      {tx.txHash.slice(0, 10)}...{tx.txHash.slice(-8)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export default Transactions

