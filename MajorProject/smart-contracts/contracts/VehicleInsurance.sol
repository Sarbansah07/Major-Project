// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract VehicleInsurance {
    // Enums
    enum ClaimStatus {
        PENDING,
        APPROVED,
        REJECTED,
        PAID
    }

    // Structs
    struct Policy {
        uint256 policyId;
        address user;
        uint256 vehicleId;
        uint256 startDate;
        uint256 endDate;
        uint256 premium;
        bool active;
    }

    struct Claim {
        uint256 id;
        uint256 policyId;
        string ipfsEvidenceCID;
        string mlReportCID;
        ClaimStatus status;
        uint256 payout;
        uint256 severity;
        bool fabricVerified;
        uint256 timestamp;
    }

    // State Variables
    mapping(uint256 => Policy) public policies;
    mapping(uint256 => Claim) public claims;
    mapping(address => uint256[]) public userPolicies;
    mapping(uint256 => uint256[]) public policyClaims;
    
    // User management (Public Blockchain)
    struct User {
        address userAddress;
        string encryptedUserDataCID; // IPFS CID for encrypted user data (ID, password, etc.)
        bool registered;
        uint256 registrationDate;
    }
    
    mapping(address => User) public users;
    address[] public registeredUsers;
    
    // Transaction visibility (Public Blockchain - all transactions visible)
    struct Transaction {
        uint256 txId;
        address user;
        string txType; // "POLICY_REGISTERED", "CLAIM_SUBMITTED", "CLAIM_APPROVED", etc.
        uint256 timestamp;
        bytes32 txHash;
    }
    
    Transaction[] public transactions;
    mapping(address => uint256[]) public userTransactions;

    uint256 public policyCounter;
    uint256 public claimCounter;
    uint256 public transactionCounter;
    address public owner;

    // Events (All visible on public blockchain)
    event UserRegistered(
        address indexed user,
        string encryptedUserDataCID,
        uint256 timestamp
    );
    
    event PolicyRegistered(
        uint256 indexed policyId,
        address indexed user,
        uint256 vehicleId,
        uint256 startDate,
        uint256 endDate,
        uint256 premium,
        bytes32 txHash
    );

    event ClaimSubmitted(
        uint256 indexed claimId,
        uint256 indexed policyId,
        string ipfsEvidenceCID,
        string mlReportCID,
        uint256 severity,
        bytes32 txHash
    );

    event ClaimEvaluated(
        uint256 indexed claimId,
        uint256 severity,
        bool fabricVerified,
        bytes32 txHash
    );

    event ClaimApproved(
        uint256 indexed claimId,
        uint256 indexed policyId,
        uint256 payout,
        bytes32 txHash
    );

    event ClaimRejected(
        uint256 indexed claimId,
        uint256 indexed policyId,
        string reason,
        bytes32 txHash
    );

    event PayoutReleased(
        uint256 indexed claimId,
        address indexed recipient,
        uint256 amount,
        bytes32 txHash
    );
    
    event TransactionRecorded(
        uint256 indexed txId,
        address indexed user,
        string txType,
        bytes32 txHash
    );

    // Modifiers
    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this");
        _;
    }

    modifier validPolicy(uint256 _policyId) {
        require(policies[_policyId].policyId != 0, "Policy does not exist");
        require(policies[_policyId].active, "Policy is not active");
        _;
    }

    // Constructor
    constructor() {
        owner = msg.sender;
        policyCounter = 0;
        claimCounter = 0;
        transactionCounter = 0;
    }
    
    // User registration (Public Blockchain)
    function registerUser(string memory _encryptedUserDataCID) external returns (bool) {
        require(!users[msg.sender].registered, "User already registered");
        
        users[msg.sender] = User({
            userAddress: msg.sender,
            encryptedUserDataCID: _encryptedUserDataCID,
            registered: true,
            registrationDate: block.timestamp
        });
        
        registeredUsers.push(msg.sender);
        
        bytes32 txHash = keccak256(abi.encodePacked(msg.sender, block.timestamp, "USER_REGISTERED"));
        _recordTransaction(msg.sender, "USER_REGISTERED", txHash);
        
        emit UserRegistered(msg.sender, _encryptedUserDataCID, block.timestamp);
        
        return true;
    }
    
    // Internal function to record transactions (Public Blockchain - visible to all)
    function _recordTransaction(address _user, string memory _txType, bytes32 _txHash) internal {
        transactionCounter++;
        Transaction memory newTx = Transaction({
            txId: transactionCounter,
            user: _user,
            txType: _txType,
            timestamp: block.timestamp,
            txHash: _txHash
        });
        
        transactions.push(newTx);
        userTransactions[_user].push(transactionCounter);
        
        emit TransactionRecorded(transactionCounter, _user, _txType, _txHash);
    }

    // Functions
    function registerPolicy(
        uint256 _vehicleId,
        uint256 _startDate,
        uint256 _endDate,
        uint256 _premium
    ) external returns (uint256) {
        require(_endDate > _startDate, "Invalid date range");
        require(_premium > 0, "Premium must be greater than 0");
        require(users[msg.sender].registered, "User must be registered first");

        policyCounter++;
        uint256 newPolicyId = policyCounter;

        policies[newPolicyId] = Policy({
            policyId: newPolicyId,
            user: msg.sender,
            vehicleId: _vehicleId,
            startDate: _startDate,
            endDate: _endDate,
            premium: _premium,
            active: true
        });

        userPolicies[msg.sender].push(newPolicyId);
        
        bytes32 txHash = keccak256(abi.encodePacked(msg.sender, newPolicyId, block.timestamp, "POLICY_REGISTERED"));
        _recordTransaction(msg.sender, "POLICY_REGISTERED", txHash);

        emit PolicyRegistered(
            newPolicyId,
            msg.sender,
            _vehicleId,
            _startDate,
            _endDate,
            _premium,
            txHash
        );

        return newPolicyId;
    }

    function submitClaim(
        uint256 _policyId,
        string memory _ipfsEvidenceCID,
        string memory _mlReportCID,
        uint256 _severity
    ) external validPolicy(_policyId) returns (uint256) {
        Policy memory policy = policies[_policyId];
        require(policy.user == msg.sender, "Only policy owner can submit claim");
        require(
            block.timestamp >= policy.startDate && block.timestamp <= policy.endDate,
            "Claim outside policy period"
        );

        claimCounter++;
        uint256 newClaimId = claimCounter;

        claims[newClaimId] = Claim({
            id: newClaimId,
            policyId: _policyId,
            ipfsEvidenceCID: _ipfsEvidenceCID,
            mlReportCID: _mlReportCID,
            status: ClaimStatus.PENDING,
            payout: 0,
            severity: _severity,
            fabricVerified: false,
            timestamp: block.timestamp
        });

        policyClaims[_policyId].push(newClaimId);
        
        bytes32 txHash = keccak256(abi.encodePacked(msg.sender, newClaimId, block.timestamp, "CLAIM_SUBMITTED"));
        _recordTransaction(msg.sender, "CLAIM_SUBMITTED", txHash);

        emit ClaimSubmitted(
            newClaimId,
            _policyId,
            _ipfsEvidenceCID,
            _mlReportCID,
            _severity,
            txHash
        );

        return newClaimId;
    }

    function attachEvidenceCID(
        uint256 _claimId,
        string memory _ipfsEvidenceCID
    ) external {
        require(claims[_claimId].id != 0, "Claim does not exist");
        claims[_claimId].ipfsEvidenceCID = _ipfsEvidenceCID;
    }

    function attachMLReportCID(
        uint256 _claimId,
        string memory _mlReportCID
    ) external {
        require(claims[_claimId].id != 0, "Claim does not exist");
        claims[_claimId].mlReportCID = _mlReportCID;
    }

    function evaluateClaim(
        uint256 _claimId,
        bool _fabricVerified
    ) external onlyOwner {
        require(claims[_claimId].id != 0, "Claim does not exist");
        require(
            claims[_claimId].status == ClaimStatus.PENDING,
            "Claim already evaluated"
        );

        Claim storage claim = claims[_claimId];
        claim.fabricVerified = _fabricVerified;
        
        bytes32 txHash = keccak256(abi.encodePacked(_claimId, block.timestamp, "CLAIM_EVALUATED"));
        _recordTransaction(policies[claim.policyId].user, "CLAIM_EVALUATED", txHash);

        emit ClaimEvaluated(_claimId, claim.severity, _fabricVerified, txHash);

        // Auto-approve if severity >= 60
        if (claim.severity >= 60) {
            _approveClaim(_claimId);
        } else {
            // Require Fabric verification for lower severity
            if (_fabricVerified) {
                _approveClaim(_claimId);
            } else {
                _rejectClaim(_claimId, "Severity too low and not verified by Fabric");
            }
        }
    }

    function approveClaim(uint256 _claimId, uint256 _payout) external onlyOwner {
        require(claims[_claimId].id != 0, "Claim does not exist");
        require(
            claims[_claimId].status == ClaimStatus.PENDING,
            "Claim already evaluated"
        );

        _approveClaim(_claimId);
        claims[_claimId].payout = _payout;
    }

    function rejectClaim(
        uint256 _claimId,
        string memory _reason
    ) external onlyOwner {
        require(claims[_claimId].id != 0, "Claim does not exist");
        require(
            claims[_claimId].status == ClaimStatus.PENDING,
            "Claim already evaluated"
        );

        _rejectClaim(_claimId, _reason);
    }

    function releasePayout(uint256 _claimId) external onlyOwner {
        Claim storage claim = claims[_claimId];
        require(
            claim.status == ClaimStatus.APPROVED,
            "Claim must be approved first"
        );
        require(claim.payout > 0, "Payout amount not set");

        claim.status = ClaimStatus.PAID;
        address recipient = policies[claim.policyId].user;
        
        bytes32 txHash = keccak256(abi.encodePacked(_claimId, recipient, block.timestamp, "PAYOUT_RELEASED"));
        _recordTransaction(recipient, "PAYOUT_RELEASED", txHash);

        // In a real implementation, transfer ERC20 tokens or Ether here
        // payable(recipient).transfer(claim.payout);

        emit PayoutReleased(_claimId, recipient, claim.payout, txHash);
    }

    // Internal functions
    function _approveClaim(uint256 _claimId) internal {
        Claim storage claim = claims[_claimId];
        claim.status = ClaimStatus.APPROVED;
        
        bytes32 txHash = keccak256(abi.encodePacked(_claimId, block.timestamp, "CLAIM_APPROVED"));
        _recordTransaction(policies[claim.policyId].user, "CLAIM_APPROVED", txHash);

        emit ClaimApproved(_claimId, claim.policyId, claim.payout, txHash);
    }

    function _rejectClaim(uint256 _claimId, string memory _reason) internal {
        Claim storage claim = claims[_claimId];
        claim.status = ClaimStatus.REJECTED;
        
        bytes32 txHash = keccak256(abi.encodePacked(_claimId, block.timestamp, "CLAIM_REJECTED"));
        _recordTransaction(policies[claim.policyId].user, "CLAIM_REJECTED", txHash);

        emit ClaimRejected(_claimId, claim.policyId, _reason, txHash);
    }

    // View functions
    function getPolicy(uint256 _policyId) external view returns (Policy memory) {
        require(policies[_policyId].policyId != 0, "Policy does not exist");
        return policies[_policyId];
    }

    function getClaim(uint256 _claimId) external view returns (Claim memory) {
        return claims[_claimId];
    }

    function getUserPolicies(
        address _user
    ) external view returns (uint256[] memory) {
        return userPolicies[_user];
    }

    function getPolicyClaims(
        uint256 _policyId
    ) external view returns (uint256[] memory) {
        return policyClaims[_policyId];
    }
    
    // View functions for transaction visibility (Public Blockchain)
    function getTransaction(uint256 _txId) external view returns (Transaction memory) {
        require(_txId > 0 && _txId <= transactionCounter, "Transaction does not exist");
        return transactions[_txId - 1];
    }
    
    function getAllTransactions() external view returns (Transaction[] memory) {
        return transactions;
    }
    
    function getUserTransactions(address _user) external view returns (Transaction[] memory) {
        uint256[] memory userTxIds = userTransactions[_user];
        Transaction[] memory userTxs = new Transaction[](userTxIds.length);
        
        for (uint256 i = 0; i < userTxIds.length; i++) {
            userTxs[i] = transactions[userTxIds[i] - 1];
        }
        
        return userTxs;
    }
    
    function getTotalTransactions() external view returns (uint256) {
        return transactionCounter;
    }
    
    function getUser(address _user) external view returns (User memory) {
        return users[_user];
    }
    
    function getAllUsers() external view returns (address[] memory) {
        return registeredUsers;
    }
}

