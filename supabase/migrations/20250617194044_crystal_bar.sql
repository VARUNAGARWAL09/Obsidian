-- Populate Supabase Database with Sample Data for Obsidian FHE Platform
-- Run these queries in your Supabase SQL Editor

-- First, create a demo user (you may need to do this through Supabase Auth UI)
-- Email: demo@obsidian-fhe.com
-- Password: demo123456
-- Note: Replace 'your-user-id-here' with the actual UUID from auth.users

-- 1. SMART CONTRACTS (5 contracts)
INSERT INTO contracts (name, code, abi, bytecode, address, network, status, gas_estimate, user_id) VALUES
(
  'PrivateVoting',
  '// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "fhevm/lib/TFHE.sol";
import "fhevm/abstracts/EIP712WithModifier.sol";

contract PrivateVoting is EIP712WithModifier {
    using TFHE for euint32;
    
    struct Proposal {
        string description;
        euint32 voteCount;
        bool isActive;
    }
    
    mapping(uint256 => Proposal) public proposals;
    mapping(address => mapping(uint256 => ebool)) private hasVoted;
    mapping(address => ebool) private isRegistered;
    
    uint256 public proposalCount;
    address public owner;
    
    event ProposalCreated(uint256 indexed proposalId, string description);
    event VoteCast(uint256 indexed proposalId, address indexed voter);
    
    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this function");
        _;
    }
    
    constructor() EIP712WithModifier("PrivateVoting", "1") {
        owner = msg.sender;
    }
    
    function registerVoter(address voter, bytes32 publicKey, bytes calldata signature) 
        external 
        onlySignedPublicKey(publicKey, signature) 
    {
        isRegistered[voter] = TFHE.asEbool(true);
    }
    
    function createProposal(string memory description) external onlyOwner {
        proposals[proposalCount] = Proposal({
            description: description,
            voteCount: TFHE.asEuint32(0),
            isActive: true
        });
        
        emit ProposalCreated(proposalCount, description);
        proposalCount++;
    }
    
    function castVote(
        uint256 proposalId, 
        bytes32 publicKey, 
        bytes calldata signature
    ) external onlySignedPublicKey(publicKey, signature) {
        require(proposalId < proposalCount, "Invalid proposal");
        require(proposals[proposalId].isActive, "Proposal not active");
        
        ebool voterRegistered = isRegistered[msg.sender];
        ebool notVoted = TFHE.not(hasVoted[msg.sender][proposalId]);
        ebool canVote = TFHE.and(voterRegistered, notVoted);
        
        euint32 increment = TFHE.cmux(canVote, TFHE.asEuint32(1), TFHE.asEuint32(0));
        proposals[proposalId].voteCount = TFHE.add(proposals[proposalId].voteCount, increment);
        
        hasVoted[msg.sender][proposalId] = TFHE.cmux(canVote, TFHE.asEbool(true), hasVoted[msg.sender][proposalId]);
        
        emit VoteCast(proposalId, msg.sender);
    }
    
    function getVoteCount(
        uint256 proposalId,
        bytes32 publicKey,
        bytes calldata signature
    ) external view onlySignedPublicKey(publicKey, signature) returns (bytes memory) {
        require(msg.sender == owner, "Only owner can view results");
        return TFHE.reencrypt(proposals[proposalId].voteCount, publicKey, 0);
    }
    
    function closeProposal(uint256 proposalId) external onlyOwner {
        require(proposalId < proposalCount, "Invalid proposal");
        proposals[proposalId].isActive = false;
    }
}',
  '[{"inputs": [{"name": "description", "type": "string"}], "name": "createProposal", "outputs": [], "stateMutability": "nonpayable", "type": "function"}, {"inputs": [{"name": "proposalId", "type": "uint256"}, {"name": "publicKey", "type": "bytes32"}, {"name": "signature", "type": "bytes"}], "name": "castVote", "outputs": [], "stateMutability": "nonpayable", "type": "function"}]'::jsonb,
  '0x608060405234801561001057600080fd5b50336000806101000a81548173ffffffffffffffffffffffffffffffffffffffff021916908373ffffffffffffffffffffffffffffffffffffffff160217905550610c8f806100606000396000f3fe',
  '0x742d35Cc6634C0532925a3b8D2541BC100a',
  'fhevm-testnet',
  'deployed',
  2840000,
  'your-user-id-here'
),
(
  'ConfidentialAuction',
  '// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "fhevm/lib/TFHE.sol";
import "fhevm/abstracts/EIP712WithModifier.sol";

contract ConfidentialAuction is EIP712WithModifier {
    using TFHE for euint64;
    
    struct Bid {
        euint64 amount;
        address bidder;
        bool isActive;
    }
    
    mapping(address => Bid) private bids;
    address[] public bidders;
    
    address public auctioneer;
    string public itemDescription;
    uint256 public auctionEndTime;
    bool public auctionEnded;
    
    euint64 private highestBid;
    address public highestBidder;
    
    event BidPlaced(address indexed bidder);
    event AuctionEnded(address winner);
    
    constructor(string memory _itemDescription, uint256 _biddingTime) 
        EIP712WithModifier("ConfidentialAuction", "1") 
    {
        auctioneer = msg.sender;
        itemDescription = _itemDescription;
        auctionEndTime = block.timestamp + _biddingTime;
        highestBid = TFHE.asEuint64(0);
    }
    
    function placeBid(
        bytes32 encryptedAmount,
        bytes32 publicKey,
        bytes calldata signature
    ) external onlySignedPublicKey(publicKey, signature) {
        require(block.timestamp < auctionEndTime, "Auction has ended");
        require(!auctionEnded, "Auction has been finalized");
        
        euint64 bidAmount = TFHE.asEuint64(encryptedAmount);
        
        if (bids[msg.sender].bidder == address(0)) {
            bidders.push(msg.sender);
        }
        
        bids[msg.sender] = Bid({
            amount: bidAmount,
            bidder: msg.sender,
            isActive: true
        });
        
        emit BidPlaced(msg.sender);
    }
    
    function endAuction() external {
        require(msg.sender == auctioneer, "Only auctioneer can end auction");
        require(block.timestamp >= auctionEndTime, "Auction not yet ended");
        require(!auctionEnded, "Auction already ended");
        
        auctionEnded = true;
        
        // Find highest bidder (simplified for demo)
        if (bidders.length > 0) {
            highestBidder = bidders[0];
            highestBid = bids[bidders[0]].amount;
        }
        
        emit AuctionEnded(highestBidder);
    }
    
    function getBidAmount(
        address bidder,
        bytes32 publicKey,
        bytes calldata signature
    ) external view onlySignedPublicKey(publicKey, signature) returns (bytes memory) {
        require(msg.sender == bidder || msg.sender == auctioneer, "Unauthorized");
        return TFHE.reencrypt(bids[bidder].amount, publicKey, 0);
    }
}',
  '[{"inputs": [{"name": "encryptedAmount", "type": "bytes32"}, {"name": "publicKey", "type": "bytes32"}, {"name": "signature", "type": "bytes"}], "name": "placeBid", "outputs": [], "stateMutability": "nonpayable", "type": "function"}]'::jsonb,
  '0x608060405234801561001057600080fd5b50604051610c8f380380610c8f833981810160405281019061002291906100b7565b336000806101000a81548173ffffffffffffffffffffffffffffffffffffffff021916908373ffffffffffffffffffffffffffffffffffffffff160217905550',
  '0x8ba1f109551bD432803012645Hac189451c',
  'fhevm-testnet',
  'deployed',
  3200000,
  'your-user-id-here'
),
(
  'SecretBallot',
  '// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "fhevm/lib/TFHE.sol";
import "fhevm/abstracts/EIP712WithModifier.sol";

contract SecretBallot is EIP712WithModifier {
    using TFHE for euint8;
    using TFHE for ebool;
    
    struct Candidate {
        string name;
        euint32 voteCount;
    }
    
    mapping(uint256 => Candidate) public candidates;
    mapping(address => ebool) private hasVoted;
    mapping(address => ebool) private isEligible;
    
    uint256 public candidateCount;
    address public chairperson;
    bool public votingOpen;
    
    event VoteCast(address indexed voter);
    event CandidateAdded(uint256 indexed candidateId, string name);
    
    constructor() EIP712WithModifier("SecretBallot", "1") {
        chairperson = msg.sender;
        votingOpen = true;
    }
    
    function addCandidate(string memory name) external {
        require(msg.sender == chairperson, "Only chairperson can add candidates");
        
        candidates[candidateCount] = Candidate({
            name: name,
            voteCount: TFHE.asEuint32(0)
        });
        
        emit CandidateAdded(candidateCount, name);
        candidateCount++;
    }
    
    function giveRightToVote(
        address voter,
        bytes32 publicKey,
        bytes calldata signature
    ) external onlySignedPublicKey(publicKey, signature) {
        require(msg.sender == chairperson, "Only chairperson can give voting rights");
        isEligible[voter] = TFHE.asEbool(true);
    }
    
    function vote(
        uint256 candidateId,
        bytes32 publicKey,
        bytes calldata signature
    ) external onlySignedPublicKey(publicKey, signature) {
        require(votingOpen, "Voting is closed");
        require(candidateId < candidateCount, "Invalid candidate");
        
        ebool eligible = isEligible[msg.sender];
        ebool notVoted = TFHE.not(hasVoted[msg.sender]);
        ebool canVote = TFHE.and(eligible, notVoted);
        
        euint32 increment = TFHE.cmux(canVote, TFHE.asEuint32(1), TFHE.asEuint32(0));
        candidates[candidateId].voteCount = TFHE.add(candidates[candidateId].voteCount, increment);
        
        hasVoted[msg.sender] = TFHE.cmux(canVote, TFHE.asEbool(true), hasVoted[msg.sender]);
        
        emit VoteCast(msg.sender);
    }
    
    function closeVoting() external {
        require(msg.sender == chairperson, "Only chairperson can close voting");
        votingOpen = false;
    }
    
    function getResults(
        uint256 candidateId,
        bytes32 publicKey,
        bytes calldata signature
    ) external view onlySignedPublicKey(publicKey, signature) returns (bytes memory) {
        require(msg.sender == chairperson, "Only chairperson can view results");
        require(!votingOpen, "Voting still open");
        return TFHE.reencrypt(candidates[candidateId].voteCount, publicKey, 0);
    }
}',
  '[{"inputs": [{"name": "name", "type": "string"}], "name": "addCandidate", "outputs": [], "stateMutability": "nonpayable", "type": "function"}]'::jsonb,
  '0x608060405234801561001057600080fd5b50336000806101000a81548173ffffffffffffffffffffffffffffffffffffffff021916908373ffffffffffffffffffffffffffffffffffffffff160217905550600160026000819055506110c4806100596000396000f3fe',
  NULL,
  'fhevm-testnet',
  'compiled',
  2650000,
  'your-user-id-here'
),
(
  'PrivateToken',
  '// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "fhevm/lib/TFHE.sol";
import "fhevm/abstracts/EIP712WithModifier.sol";

contract PrivateToken is EIP712WithModifier {
    using TFHE for euint64;
    
    mapping(address => euint64) private balances;
    mapping(address => mapping(address => euint64)) private allowances;
    
    string public name;
    string public symbol;
    uint8 public decimals;
    euint64 private totalSupply;
    address public owner;
    
    event Transfer(address indexed from, address indexed to);
    event Approval(address indexed owner, address indexed spender);
    
    constructor(
        string memory _name,
        string memory _symbol,
        uint8 _decimals,
        uint256 _initialSupply
    ) EIP712WithModifier("PrivateToken", "1") {
        name = _name;
        symbol = _symbol;
        decimals = _decimals;
        owner = msg.sender;
        
        totalSupply = TFHE.asEuint64(_initialSupply);
        balances[msg.sender] = totalSupply;
    }
    
    function transfer(
        address to,
        bytes32 encryptedAmount,
        bytes32 publicKey,
        bytes calldata signature
    ) external onlySignedPublicKey(publicKey, signature) returns (bool) {
        euint64 amount = TFHE.asEuint64(encryptedAmount);
        
        ebool hasEnoughBalance = TFHE.gte(balances[msg.sender], amount);
        
        euint64 newSenderBalance = TFHE.cmux(
            hasEnoughBalance,
            TFHE.sub(balances[msg.sender], amount),
            balances[msg.sender]
        );
        
        euint64 newReceiverBalance = TFHE.cmux(
            hasEnoughBalance,
            TFHE.add(balances[to], amount),
            balances[to]
        );
        
        balances[msg.sender] = newSenderBalance;
        balances[to] = newReceiverBalance;
        
        emit Transfer(msg.sender, to);
        return true;
    }
    
    function balanceOf(
        address account,
        bytes32 publicKey,
        bytes calldata signature
    ) external view onlySignedPublicKey(publicKey, signature) returns (bytes memory) {
        require(msg.sender == account || msg.sender == owner, "Unauthorized");
        return TFHE.reencrypt(balances[account], publicKey, 0);
    }
    
    function mint(
        address to,
        uint256 amount
    ) external {
        require(msg.sender == owner, "Only owner can mint");
        
        euint64 mintAmount = TFHE.asEuint64(amount);
        balances[to] = TFHE.add(balances[to], mintAmount);
        totalSupply = TFHE.add(totalSupply, mintAmount);
        
        emit Transfer(address(0), to);
    }
}',
  '[{"inputs": [{"name": "to", "type": "address"}, {"name": "encryptedAmount", "type": "bytes32"}, {"name": "publicKey", "type": "bytes32"}, {"name": "signature", "type": "bytes"}], "name": "transfer", "outputs": [{"name": "", "type": "bool"}], "stateMutability": "nonpayable", "type": "function"}]'::jsonb,
  '0x608060405234801561001057600080fd5b506040516110c43803806110c4833981810160405281019061002291906101a7565b8360009080519060200190610038929190610085565b50826001908051906020019061004f929190610085565b508160026000819055508060036000819055505050505061025e565b828054610077906101f6565b90600052602060002090601f016020900481019282610099576000855561010a565b82601f106100b257805160ff19168380011785556100e0565b828001600101855582156100e0579182015b828111156100df5782518255916020019190600101906100c4565b5b5090506100ed91906100f1565b5090565b5b8082111561010a5760008160009055506001016100f2565b5090565b600061011f61011a84610243565b61021e565b90508281526020810184848401111561013b5761013a610313565b5b610146848285610274565b509392505050565b600082601f83011261016357610162610309565b5b815161017384826020860161010c565b91505092915050565b60008151905061018b8161024a565b92915050565b6000815190506101a081610261565b92915050565b600080600080608085870312156101c0576101bf61031d565b5b600085015167ffffffffffffffff8111156101de576101dd610318565b5b6101ea8782880161014e565b945050602085015167ffffffffffffffff81111561020b5761020a610318565b5b6102178782880161014e565b93505060406102288782880161017c565b925050606061023987828801610191565b91505092959194509250565b600067ffffffffffffffff82111561026057610260610322565b5b602082029050919050565b600061027682610254565b9050919050565b60005b83811015610292578082015181840152602081019050610277565b838111156102a1576000848401525b50505050565b600060028204905060018216806102bf57607f821691505b602082108114156102d3576102d26102f3565b5b50919050565b7f4e487b7100000000000000000000000000000000000000000000000000000000600052602260045260246000fd5b7f4e487b7100000000000000000000000000000000000000000000000000000000600052604160045260246000fd5b600080fd5b600080fd5b600080fd5b600080fd5b6000601f19601f8301169050919050565b61035381610269565b811461035e57600080fd5b50565b61036a8161027f565b811461037557600080fd5b50565b610e57806103876000396000f3fe',
  NULL,
  'fhevm-devnet',
  'draft',
  3800000,
  'your-user-id-here'
),
(
  'ConfidentialDAO',
  '// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "fhevm/lib/TFHE.sol";
import "fhevm/abstracts/EIP712WithModifier.sol";

contract ConfidentialDAO is EIP712WithModifier {
    using TFHE for euint32;
    using TFHE for ebool;
    
    struct Proposal {
        string description;
        euint32 yesVotes;
        euint32 noVotes;
        uint256 deadline;
        bool executed;
        address proposer;
    }
    
    mapping(uint256 => Proposal) public proposals;
    mapping(address => euint32) private votingPower;
    mapping(uint256 => mapping(address => ebool)) private hasVoted;
    
    uint256 public proposalCount;
    uint256 public constant VOTING_PERIOD = 7 days;
    uint256 public constant QUORUM = 1000; // Minimum votes needed
    
    event ProposalCreated(uint256 indexed proposalId, address indexed proposer);
    event VoteCast(uint256 indexed proposalId, address indexed voter);
    event ProposalExecuted(uint256 indexed proposalId);
    
    constructor() EIP712WithModifier("ConfidentialDAO", "1") {}
    
    function setVotingPower(
        address member,
        uint32 power,
        bytes32 publicKey,
        bytes calldata signature
    ) external onlySignedPublicKey(publicKey, signature) {
        votingPower[member] = TFHE.asEuint32(power);
    }
    
    function createProposal(string memory description) external returns (uint256) {
        uint256 proposalId = proposalCount++;
        
        proposals[proposalId] = Proposal({
            description: description,
            yesVotes: TFHE.asEuint32(0),
            noVotes: TFHE.asEuint32(0),
            deadline: block.timestamp + VOTING_PERIOD,
            executed: false,
            proposer: msg.sender
        });
        
        emit ProposalCreated(proposalId, msg.sender);
        return proposalId;
    }
    
    function vote(
        uint256 proposalId,
        bool support,
        bytes32 publicKey,
        bytes calldata signature
    ) external onlySignedPublicKey(publicKey, signature) {
        require(proposalId < proposalCount, "Invalid proposal");
        require(block.timestamp < proposals[proposalId].deadline, "Voting ended");
        
        ebool alreadyVoted = hasVoted[proposalId][msg.sender];
        ebool canVote = TFHE.not(alreadyVoted);
        
        euint32 memberPower = votingPower[msg.sender];
        euint32 voteWeight = TFHE.cmux(canVote, memberPower, TFHE.asEuint32(0));
        
        if (support) {
            proposals[proposalId].yesVotes = TFHE.add(proposals[proposalId].yesVotes, voteWeight);
        } else {
            proposals[proposalId].noVotes = TFHE.add(proposals[proposalId].noVotes, voteWeight);
        }
        
        hasVoted[proposalId][msg.sender] = TFHE.cmux(canVote, TFHE.asEbool(true), alreadyVoted);
        
        emit VoteCast(proposalId, msg.sender);
    }
    
    function executeProposal(uint256 proposalId) external {
        require(proposalId < proposalCount, "Invalid proposal");
        require(block.timestamp >= proposals[proposalId].deadline, "Voting not ended");
        require(!proposals[proposalId].executed, "Already executed");
        
        proposals[proposalId].executed = true;
        emit ProposalExecuted(proposalId);
    }
    
    function getVoteResults(
        uint256 proposalId,
        bytes32 publicKey,
        bytes calldata signature
    ) external view onlySignedPublicKey(publicKey, signature) returns (bytes memory, bytes memory) {
        require(block.timestamp >= proposals[proposalId].deadline, "Voting not ended");
        
        bytes memory yesVotes = TFHE.reencrypt(proposals[proposalId].yesVotes, publicKey, 0);
        bytes memory noVotes = TFHE.reencrypt(proposals[proposalId].noVotes, publicKey, 0);
        
        return (yesVotes, noVotes);
    }
}',
  '[{"inputs": [{"name": "description", "type": "string"}], "name": "createProposal", "outputs": [{"name": "", "type": "uint256"}], "stateMutability": "nonpayable", "type": "function"}]'::jsonb,
  '0x608060405234801561001057600080fd5b50336000806101000a81548173ffffffffffffffffffffffffffffffffffffffff021916908373ffffffffffffffffffffffffffffffffffffffff160217905550610f8f806100606000396000f3fe',
  NULL,
  'local-fhevm',
  'compiled',
  4200000,
  'your-user-id-here'
);

-- 2. DEPLOYMENTS (5 deployments) - Link to contracts
INSERT INTO deployments (contract_id, network, address, transaction_hash, block_number, gas_used, status, user_id)
SELECT 
  c.id,
  d.network,
  d.address,
  d.transaction_hash,
  d.block_number,
  d.gas_used,
  d.status,
  'your-user-id-here'
FROM contracts c
CROSS JOIN (
  VALUES 
    ('fhevm-testnet', '0x742d35Cc6634C0532925a3b8D2541BC100a', '0xa1b2c3d4e5f6789012345678901234567890abcdef1234567890abcdef123456', 1234567, 2840000, 'confirmed'),
    ('fhevm-testnet', '0x8ba1f109551bD432803012645Hac189451c', '0xb2c3d4e5f6789012345678901234567890abcdef1234567890abcdef1234567', 1234890, 3200000, 'confirmed'),
    ('fhevm-devnet', '0x9cb2e210662bE543814012756Ibd290562d', '0xc3d4e5f6789012345678901234567890abcdef1234567890abcdef12345678', 987654, 2650000, 'pending'),
    ('local-fhevm', '0xadc3f321773cF654925013867Jce391673e', '0xd4e5f6789012345678901234567890abcdef1234567890abcdef123456789', 456789, 3800000, 'confirmed'),
    ('fhevm-testnet', '0xbed4g432884dG765036014978Kdf492784f', '0xe5f6789012345678901234567890abcdef1234567890abcdef1234567890', 1235123, 4200000, 'failed')
) AS d(network, address, transaction_hash, block_number, gas_used, status)
WHERE c.name IN ('PrivateVoting', 'ConfidentialAuction', 'SecretBallot', 'PrivateToken', 'ConfidentialDAO')
ORDER BY c.name
LIMIT 5;

-- 3. FHE KEYS (5 keys)
INSERT INTO fhe_keys (name, key_type, public_key, encrypted_private_key, salt, iv, auth_tag, status, last_used, user_id) VALUES
(
  'Development Key',
  'RSA-2048',
  '-----BEGIN PUBLIC KEY-----
MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA2rK8VqK9VqK9VqK9VqK9
VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9
VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9
VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9
VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9
VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9
QIDAQAB
-----END PUBLIC KEY-----',
  'aGVsbG93b3JsZGVuY3J5cHRlZGtleWRhdGE=',
  'c2FsdGRhdGE=',
  'aXZkYXRh',
  'YXV0aHRhZw==',
  'active',
  NOW() - INTERVAL '2 hours',
  'your-user-id-here'
),
(
  'Production Key',
  'RSA-4096',
  '-----BEGIN PUBLIC KEY-----
MIICIjANBgkqhkiG9w0BAQEFAAOCAg8AMIICCgKCAgEA3sL9WrL9WrL9WrL9WrL9
WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9
WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9
WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9
WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9
WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9
WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9
WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9
QIDAQAB
-----END PUBLIC KEY-----',
  'cHJvZHVjdGlvbmVuY3J5cHRlZGtleWRhdGE=',
  'cHJvZHNhbHQ=',
  'cHJvZGl2',
  'cHJvZGF1dGg=',
  'inactive',
  NULL,
  'your-user-id-here'
),
(
  'Test Key',
  'RSA-2048',
  '-----BEGIN PUBLIC KEY-----
MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA4tM0XsM0XsM0XsM0XsM0
XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0
XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0
XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0
XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0
XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0
QIDAQAB
-----END PUBLIC KEY-----',
  'dGVzdGVuY3J5cHRlZGtleWRhdGE=',
  'dGVzdHNhbHQ=',
  'dGVzdGl2',
  'dGVzdGF1dGg=',
  'active',
  NOW() - INTERVAL '30 minutes',
  'your-user-id-here'
),
(
  'Backup Key',
  'ECDSA-P256',
  '-----BEGIN PUBLIC KEY-----
MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAE5uN1YuN1YuN1YuN1YuN1YuN1YuN1
YuN1YuN1YuN1YuN1YuN1YuN1YuN1YuN1YuN1YuN1YuN1YuN1YuN1YuN1YuN1Yg==
-----END PUBLIC KEY-----',
  'YmFja3VwZW5jcnlwdGVka2V5ZGF0YQ==',
  'YmFja3Vwc2FsdA==',
  'YmFja3VwaXY=',
  'YmFja3VwYXV0aA==',
  'inactive',
  NULL,
  'your-user-id-here'
),
(
  'Emergency Key',
  'RSA-4096',
  '-----BEGIN PUBLIC KEY-----
MIICIjANBgkqhkiG9w0BAQEFAAOCAg8AMIICCgKCAgEA6vO2ZvO2ZvO2ZvO2ZvO2
ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2
ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2
ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2
ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2
ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2
ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2
ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2
QIDAQAB
-----END PUBLIC KEY-----',
  'ZW1lcmdlbmN5ZW5jcnlwdGVka2V5ZGF0YQ==',
  'ZW1lcmdlbmN5c2FsdA==',
  'ZW1lcmdlbmN5aXY=',
  'ZW1lcmdlbmN5YXV0aA==',
  'revoked',
  NULL,
  'your-user-id-here'
);

-- 4. TRANSACTIONS (10 transactions) - Link to contracts
INSERT INTO transactions (contract_id, function_name, parameters, transaction_hash, block_number, gas_used, status, error_message, is_encrypted, network, user_id)
SELECT 
  c.id,
  t.function_name,
  t.parameters::jsonb,
  t.transaction_hash,
  t.block_number,
  t.gas_used,
  t.status,
  t.error_message,
  t.is_encrypted,
  t.network,
  'your-user-id-here'
FROM contracts c
CROSS JOIN (
  VALUES 
    ('castVote', '[0, "0x1234567890abcdef", "0xabcdef1234567890"]', '0x1a2b3c4d5e6f789012345678901234567890abcdef1234567890abcdef123456', 1234567, 125000, 'confirmed', NULL, true, 'fhevm-testnet'),
    ('createProposal', '["Increase block size limit"]', '0x2b3c4d5e6f789012345678901234567890abcdef1234567890abcdef1234567', 1234568, 180000, 'confirmed', NULL, false, 'fhevm-testnet'),
    ('placeBid', '["0xencryptedamount123", "0x1234567890abcdef", "0xabcdef1234567890"]', '0x3c4d5e6f789012345678901234567890abcdef1234567890abcdef12345678', 1234890, 220000, 'confirmed', NULL, true, 'fhevm-testnet'),
    ('vote', '[1, true, "0x1234567890abcdef", "0xabcdef1234567890"]', '0x4d5e6f789012345678901234567890abcdef1234567890abcdef123456789', 987654, 165000, 'pending', NULL, true, 'fhevm-devnet'),
    ('transfer', '["0x742d35Cc6634C0532925a3b8D2541BC100a", "0xencryptedamount456", "0x1234567890abcdef", "0xabcdef1234567890"]', '0x5e6f789012345678901234567890abcdef1234567890abcdef1234567890', 456789, 95000, 'confirmed', NULL, true, 'local-fhevm'),
    ('addCandidate', '["Alice Johnson"]', '0x6f789012345678901234567890abcdef1234567890abcdef12345678901', 1235123, 85000, 'failed', 'Insufficient gas', false, 'fhevm-testnet'),
    ('getVoteCount', '[0, "0x1234567890abcdef", "0xabcdef1234567890"]', '0x789012345678901234567890abcdef1234567890abcdef123456789012', 1234570, 45000, 'confirmed', NULL, true, 'fhevm-testnet'),
    ('endAuction', '[]', '0x89012345678901234567890abcdef1234567890abcdef1234567890123', 1234891, 75000, 'confirmed', NULL, false, 'fhevm-testnet'),
    ('mint', '["0x8ba1f109551bD432803012645Hac189451c", 1000000]', '0x9012345678901234567890abcdef1234567890abcdef12345678901234', 456790, 120000, 'confirmed', NULL, false, 'local-fhevm'),
    ('executeProposal', '[2]', '0xa012345678901234567890abcdef1234567890abcdef123456789012345', 1235124, 200000, 'confirmed', NULL, false, 'fhevm-testnet')
) AS t(function_name, parameters, transaction_hash, block_number, gas_used, status, error_message, is_encrypted, network)
WHERE c.name IN ('PrivateVoting', 'ConfidentialAuction', 'SecretBallot', 'PrivateToken', 'ConfidentialDAO')
ORDER BY c.name
LIMIT 10;

-- 5. NETWORK METRICS (25 metrics)
INSERT INTO network_metrics (metric_type, value, network, timestamp) VALUES
-- Recent metrics (last hour)
('cpu_usage', 23.5, 'fhevm-testnet', NOW() - INTERVAL '5 minutes'),
('memory_usage', 67.2, 'fhevm-testnet', NOW() - INTERVAL '5 minutes'),
('network_latency', 45.8, 'fhevm-testnet', NOW() - INTERVAL '5 minutes'),
('fhe_throughput', 1250.0, 'fhevm-testnet', NOW() - INTERVAL '5 minutes'),
('security_score', 96.5, 'fhevm-testnet', NOW() - INTERVAL '5 minutes'),

('cpu_usage', 28.1, 'fhevm-testnet', NOW() - INTERVAL '10 minutes'),
('memory_usage', 71.8, 'fhevm-testnet', NOW() - INTERVAL '10 minutes'),
('network_latency', 52.3, 'fhevm-testnet', NOW() - INTERVAL '10 minutes'),
('fhe_throughput', 1180.5, 'fhevm-testnet', NOW() - INTERVAL '10 minutes'),
('security_score', 94.2, 'fhevm-testnet', NOW() - INTERVAL '10 minutes'),

('cpu_usage', 35.7, 'fhevm-devnet', NOW() - INTERVAL '15 minutes'),
('memory_usage', 58.4, 'fhevm-devnet', NOW() - INTERVAL '15 minutes'),
('network_latency', 38.9, 'fhevm-devnet', NOW() - INTERVAL '15 minutes'),
('fhe_throughput', 1420.3, 'fhevm-devnet', NOW() - INTERVAL '15 minutes'),
('security_score', 98.1, 'fhevm-devnet', NOW() - INTERVAL '15 minutes'),

-- Historical data (last 24 hours)
('cpu_usage', 42.3, 'fhevm-testnet', NOW() - INTERVAL '2 hours'),
('memory_usage', 78.9, 'fhevm-testnet', NOW() - INTERVAL '2 hours'),
('network_latency', 89.4, 'fhevm-testnet', NOW() - INTERVAL '2 hours'),
('fhe_throughput', 950.7, 'fhevm-testnet', NOW() - INTERVAL '2 hours'),
('security_score', 91.8, 'fhevm-testnet', NOW() - INTERVAL '2 hours'),

('cpu_usage', 18.6, 'local-fhevm', NOW() - INTERVAL '6 hours'),
('memory_usage', 45.2, 'local-fhevm', NOW() - INTERVAL '6 hours'),
('network_latency', 12.7, 'local-fhevm', NOW() - INTERVAL '6 hours'),
('fhe_throughput', 1680.9, 'local-fhevm', NOW() - INTERVAL '6 hours'),
('security_score', 99.3, 'local-fhevm', NOW() - INTERVAL '6 hours');

-- 6. ANOMALIES (10 anomalies)
INSERT INTO anomalies (type, severity, metric, description, confidence, value, threshold, network, detected_at, resolved_at) VALUES
('spike', 'high', 'Network Latency', 'High latency detected: 89ms', 88.5, 89.4, 80.0, 'fhevm-testnet', NOW() - INTERVAL '2 hours', NULL),
('drop', 'medium', 'FHE Throughput', 'Low throughput detected: 950 ops/sec', 82.3, 950.7, 1000.0, 'fhevm-testnet', NOW() - INTERVAL '2 hours', NULL),
('trend', 'medium', 'Memory Usage', 'Consistent memory usage increase trend detected', 75.8, 78.9, 75.0, 'fhevm-testnet', NOW() - INTERVAL '90 minutes', NULL),
('spike', 'critical', 'CPU Usage', 'Critical CPU usage: 95%', 98.2, 95.0, 95.0, 'fhevm-devnet', NOW() - INTERVAL '4 hours', NOW() - INTERVAL '3 hours'),
('pattern', 'low', 'Security Score', 'Minor security score fluctuation pattern', 65.4, 91.8, 95.0, 'fhevm-testnet', NOW() - INTERVAL '6 hours', NULL),
('drop', 'critical', 'FHE Throughput', 'Critical throughput drop: 450 ops/sec', 95.7, 450.0, 600.0, 'fhevm-devnet', NOW() - INTERVAL '8 hours', NOW() - INTERVAL '7 hours'),
('spike', 'medium', 'Network Latency', 'Moderate latency spike: 125ms', 79.1, 125.0, 100.0, 'fhevm-testnet', NOW() - INTERVAL '12 hours', NOW() - INTERVAL '11 hours'),
('trend', 'high', 'Security Score', 'Consistent security score degradation detected', 85.9, 88.5, 90.0, 'fhevm-testnet', NOW() - INTERVAL '18 hours', NULL),
('spike', 'low', 'Memory Usage', 'Minor memory usage increase: 82%', 68.3, 82.0, 80.0, 'local-fhevm', NOW() - INTERVAL '24 hours', NOW() - INTERVAL '23 hours'),
('pattern', 'medium', 'FHE Throughput', 'Unusual throughput pattern detected during peak hours', 73.6, 1150.0, 1200.0, 'fhevm-testnet', NOW() - INTERVAL '30 hours', NULL);

-- Verification queries to check the data
SELECT 'Contracts' as table_name, COUNT(*) as count FROM contracts
UNION ALL
SELECT 'Deployments', COUNT(*) FROM deployments
UNION ALL
SELECT 'FHE Keys', COUNT(*) FROM fhe_keys
UNION ALL
SELECT 'Transactions', COUNT(*) FROM transactions
UNION ALL
SELECT 'Network Metrics', COUNT(*) FROM network_metrics
UNION ALL
SELECT 'Anomalies', COUNT(*) FROM anomalies;