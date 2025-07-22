import { supabase } from '../lib/supabase';

// Sample data for populating the database
const sampleContracts = [
  {
    name: 'PrivateVoting',
    code: `// SPDX-License-Identifier: MIT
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
}`,
    abi: [
      {
        "inputs": [{"name": "description", "type": "string"}],
        "name": "createProposal",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
      },
      {
        "inputs": [
          {"name": "proposalId", "type": "uint256"},
          {"name": "publicKey", "type": "bytes32"},
          {"name": "signature", "type": "bytes"}
        ],
        "name": "castVote",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
      }
    ],
    bytecode: '0x608060405234801561001057600080fd5b50336000806101000a81548173ffffffffffffffffffffffffffffffffffffffff021916908373ffffffffffffffffffffffffffffffffffffffff160217905550610c8f806100606000396000f3fe',
    address: '0x742d35Cc6634C0532925a3b8D2541BC100a',
    network: 'fhevm-testnet',
    status: 'deployed',
    gas_estimate: 2840000
  },
  {
    name: 'ConfidentialAuction',
    code: `// SPDX-License-Identifier: MIT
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
}`,
    abi: [
      {
        "inputs": [
          {"name": "encryptedAmount", "type": "bytes32"},
          {"name": "publicKey", "type": "bytes32"},
          {"name": "signature", "type": "bytes"}
        ],
        "name": "placeBid",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
      }
    ],
    bytecode: '0x608060405234801561001057600080fd5b50604051610c8f380380610c8f833981810160405281019061002291906100b7565b336000806101000a81548173ffffffffffffffffffffffffffffffffffffffff021916908373ffffffffffffffffffffffffffffffffffffffff160217905550',
    address: '0x8ba1f109551bD432803012645Hac189451c',
    network: 'fhevm-testnet',
    status: 'deployed',
    gas_estimate: 3200000
  },
  {
    name: 'SecretBallot',
    code: `// SPDX-License-Identifier: MIT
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
}`,
    abi: [
      {
        "inputs": [{"name": "name", "type": "string"}],
        "name": "addCandidate",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
      }
    ],
    bytecode: '0x608060405234801561001057600080fd5b50336000806101000a81548173ffffffffffffffffffffffffffffffffffffffff021916908373ffffffffffffffffffffffffffffffffffffffff160217905550600160026000819055506110c4806100596000396000f3fe',
    network: 'fhevm-testnet',
    status: 'compiled',
    gas_estimate: 2650000
  },
  {
    name: 'PrivateToken',
    code: `// SPDX-License-Identifier: MIT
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
}`,
    abi: [
      {
        "inputs": [
          {"name": "to", "type": "address"},
          {"name": "encryptedAmount", "type": "bytes32"},
          {"name": "publicKey", "type": "bytes32"},
          {"name": "signature", "type": "bytes"}
        ],
        "name": "transfer",
        "outputs": [{"name": "", "type": "bool"}],
        "stateMutability": "nonpayable",
        "type": "function"
      }
    ],
    bytecode: '0x608060405234801561001057600080fd5b506040516110c43803806110c4833981810160405281019061002291906101a7565b8360009080519060200190610038929190610085565b50826001908051906020019061004f929190610085565b508160026000819055508060036000819055505050505061025e565b828054610077906101f6565b90600052602060002090601f016020900481019282610099576000855561010a565b82601f106100b257805160ff19168380011785556100e0565b828001600101855582156100e0579182015b828111156100df5782518255916020019190600101906100c4565b5b5090506100ed91906100f1565b5090565b5b8082111561010a5760008160009055506001016100f2565b5090565b600061011f61011a84610243565b61021e565b90508281526020810184848401111561013b5761013a610313565b5b610146848285610274565b509392505050565b600082601f83011261016357610162610309565b5b815161017384826020860161010c565b91505092915050565b60008151905061018b8161024a565b92915050565b6000815190506101a081610261565b92915050565b600080600080608085870312156101c0576101bf61031d565b5b600085015167ffffffffffffffff8111156101de576101dd610318565b5b6101ea8782880161014e565b945050602085015167ffffffffffffffff81111561020b5761020a610318565b5b6102178782880161014e565b93505060406102288782880161017c565b925050606061023987828801610191565b91505092959194509250565b600067ffffffffffffffff82111561026057610260610322565b5b602082029050919050565b600061027682610254565b9050919050565b60005b83811015610292578082015181840152602081019050610277565b838111156102a1576000848401525b50505050565b600060028204905060018216806102bf57607f821691505b602082108114156102d3576102d26102f3565b5b50919050565b7f4e487b7100000000000000000000000000000000000000000000000000000000600052602260045260246000fd5b7f4e487b7100000000000000000000000000000000000000000000000000000000600052604160045260246000fd5b600080fd5b600080fd5b600080fd5b600080fd5b6000601f19601f8301169050919050565b61035381610269565b811461035e57600080fd5b50565b61036a8161027f565b811461037557600080fd5b50565b610e57806103876000396000f3fe',
    network: 'fhevm-devnet',
    status: 'draft',
    gas_estimate: 3800000
  },
  {
    name: 'ConfidentialDAO',
    code: `// SPDX-License-Identifier: MIT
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
}`,
    abi: [
      {
        "inputs": [{"name": "description", "type": "string"}],
        "name": "createProposal",
        "outputs": [{"name": "", "type": "uint256"}],
        "stateMutability": "nonpayable",
        "type": "function"
      }
    ],
    bytecode: '0x608060405234801561001057600080fd5b50336000806101000a81548173ffffffffffffffffffffffffffffffffffffffff021916908373ffffffffffffffffffffffffffffffffffffffff160217905550610f8f806100606000396000f3fe',
    network: 'local-fhevm',
    status: 'compiled',
    gas_estimate: 4200000
  }
];

const sampleDeployments = [
  {
    network: 'fhevm-testnet',
    address: '0x742d35Cc6634C0532925a3b8D2541BC100a',
    transaction_hash: '0xa1b2c3d4e5f6789012345678901234567890abcdef1234567890abcdef123456',
    block_number: 1234567,
    gas_used: 2840000,
    status: 'confirmed'
  },
  {
    network: 'fhevm-testnet',
    address: '0x8ba1f109551bD432803012645Hac189451c',
    transaction_hash: '0xb2c3d4e5f6789012345678901234567890abcdef1234567890abcdef1234567',
    block_number: 1234890,
    gas_used: 3200000,
    status: 'confirmed'
  },
  {
    network: 'fhevm-devnet',
    address: '0x9cb2e210662bE543814012756Ibd290562d',
    transaction_hash: '0xc3d4e5f6789012345678901234567890abcdef1234567890abcdef12345678',
    block_number: 987654,
    gas_used: 2650000,
    status: 'pending'
  },
  {
    network: 'local-fhevm',
    address: '0xadc3f321773cF654925013867Jce391673e',
    transaction_hash: '0xd4e5f6789012345678901234567890abcdef1234567890abcdef123456789',
    block_number: 456789,
    gas_used: 3800000,
    status: 'confirmed'
  },
  {
    network: 'fhevm-testnet',
    address: '0xbed4g432884dG765036014978Kdf492784f',
    transaction_hash: '0xe5f6789012345678901234567890abcdef1234567890abcdef1234567890',
    block_number: 1235123,
    gas_used: 4200000,
    status: 'failed'
  }
];

const sampleFHEKeys = [
  {
    name: 'Development Key',
    key_type: 'RSA-2048',
    public_key: `-----BEGIN PUBLIC KEY-----
MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA2rK8VqK9VqK9VqK9VqK9
VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9
VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9
VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9
VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9
VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9
QIDAQAB
-----END PUBLIC KEY-----`,
    encrypted_private_key: 'aGVsbG93b3JsZGVuY3J5cHRlZGtleWRhdGE=',
    salt: 'c2FsdGRhdGE=',
    iv: 'aXZkYXRh',
    auth_tag: 'YXV0aHRhZw==',
    status: 'active',
    last_used: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString() // 2 hours ago
  },
  {
    name: 'Production Key',
    key_type: 'RSA-4096',
    public_key: `-----BEGIN PUBLIC KEY-----
MIICIjANBgkqhkiG9w0BAQEFAAOCAg8AMIICCgKCAgEA3sL9WrL9WrL9WrL9WrL9
WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9
WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9
WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9
WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9
WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9
WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9
WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9
QIDAQAB
-----END PUBLIC KEY-----`,
    encrypted_private_key: 'cHJvZHVjdGlvbmVuY3J5cHRlZGtleWRhdGE=',
    salt: 'cHJvZHNhbHQ=',
    iv: 'cHJvZGl2',
    auth_tag: 'cHJvZGF1dGg=',
    status: 'inactive'
  },
  {
    name: 'Test Key',
    key_type: 'RSA-2048',
    public_key: `-----BEGIN PUBLIC KEY-----
MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA4tM0XsM0XsM0XsM0XsM0
XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0
XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0
XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0
XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0
XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0XsM0
QIDAQAB
-----END PUBLIC KEY-----`,
    encrypted_private_key: 'dGVzdGVuY3J5cHRlZGtleWRhdGE=',
    salt: 'dGVzdHNhbHQ=',
    iv: 'dGVzdGl2',
    auth_tag: 'dGVzdGF1dGg=',
    status: 'active',
    last_used: new Date(Date.now() - 30 * 60 * 1000).toISOString() // 30 minutes ago
  },
  {
    name: 'Backup Key',
    key_type: 'ECDSA-P256',
    public_key: `-----BEGIN PUBLIC KEY-----
MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAE5uN1YuN1YuN1YuN1YuN1YuN1YuN1
YuN1YuN1YuN1YuN1YuN1YuN1YuN1YuN1YuN1YuN1YuN1YuN1YuN1YuN1YuN1Yg==
-----END PUBLIC KEY-----`,
    encrypted_private_key: 'YmFja3VwZW5jcnlwdGVka2V5ZGF0YQ==',
    salt: 'YmFja3Vwc2FsdA==',
    iv: 'YmFja3VwaXY=',
    auth_tag: 'YmFja3VwYXV0aA==',
    status: 'inactive'
  },
  {
    name: 'Emergency Key',
    key_type: 'RSA-4096',
    public_key: `-----BEGIN PUBLIC KEY-----
MIICIjANBgkqhkiG9w0BAQEFAAOCAg8AMIICCgKCAgEA6vO2ZvO2ZvO2ZvO2ZvO2
ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2
ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2
ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2
ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2
ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2
ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2
ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2ZvO2
QIDAQAB
-----END PUBLIC KEY-----`,
    encrypted_private_key: 'ZW1lcmdlbmN5ZW5jcnlwdGVka2V5ZGF0YQ==',
    salt: 'ZW1lcmdlbmN5c2FsdA==',
    iv: 'ZW1lcmdlbmN5aXY=',
    auth_tag: 'ZW1lcmdlbmN5YXV0aA==',
    status: 'revoked'
  }
];

const sampleTransactions = [
  {
    function_name: 'castVote',
    parameters: [0, '0x1234567890abcdef', '0xabcdef1234567890'],
    transaction_hash: '0x1a2b3c4d5e6f789012345678901234567890abcdef1234567890abcdef123456',
    block_number: 1234567,
    gas_used: 125000,
    status: 'confirmed',
    is_encrypted: true,
    network: 'fhevm-testnet'
  },
  {
    function_name: 'createProposal',
    parameters: ['Increase block size limit'],
    transaction_hash: '0x2b3c4d5e6f789012345678901234567890abcdef1234567890abcdef1234567',
    block_number: 1234568,
    gas_used: 180000,
    status: 'confirmed',
    is_encrypted: false,
    network: 'fhevm-testnet'
  },
  {
    function_name: 'placeBid',
    parameters: ['0xencryptedamount123', '0x1234567890abcdef', '0xabcdef1234567890'],
    transaction_hash: '0x3c4d5e6f789012345678901234567890abcdef1234567890abcdef12345678',
    block_number: 1234890,
    gas_used: 220000,
    status: 'confirmed',
    is_encrypted: true,
    network: 'fhevm-testnet'
  },
  {
    function_name: 'vote',
    parameters: [1, true, '0x1234567890abcdef', '0xabcdef1234567890'],
    transaction_hash: '0x4d5e6f789012345678901234567890abcdef1234567890abcdef123456789',
    block_number: 987654,
    gas_used: 165000,
    status: 'pending',
    is_encrypted: true,
    network: 'fhevm-devnet'
  },
  {
    function_name: 'transfer',
    parameters: ['0x742d35Cc6634C0532925a3b8D2541BC100a', '0xencryptedamount456', '0x1234567890abcdef', '0xabcdef1234567890'],
    transaction_hash: '0x5e6f789012345678901234567890abcdef1234567890abcdef1234567890',
    block_number: 456789,
    gas_used: 95000,
    status: 'confirmed',
    is_encrypted: true,
    network: 'local-fhevm'
  },
  {
    function_name: 'addCandidate',
    parameters: ['Alice Johnson'],
    transaction_hash: '0x6f789012345678901234567890abcdef1234567890abcdef12345678901',
    block_number: 1235123,
    gas_used: 85000,
    status: 'failed',
    error_message: 'Insufficient gas',
    is_encrypted: false,
    network: 'fhevm-testnet'
  },
  {
    function_name: 'getVoteCount',
    parameters: [0, '0x1234567890abcdef', '0xabcdef1234567890'],
    transaction_hash: '0x789012345678901234567890abcdef1234567890abcdef123456789012',
    block_number: 1234570,
    gas_used: 45000,
    status: 'confirmed',
    is_encrypted: true,
    network: 'fhevm-testnet'
  },
  {
    function_name: 'endAuction',
    parameters: [],
    transaction_hash: '0x89012345678901234567890abcdef1234567890abcdef1234567890123',
    block_number: 1234891,
    gas_used: 75000,
    status: 'confirmed',
    is_encrypted: false,
    network: 'fhevm-testnet'
  },
  {
    function_name: 'mint',
    parameters: ['0x8ba1f109551bD432803012645Hac189451c', 1000000],
    transaction_hash: '0x9012345678901234567890abcdef1234567890abcdef12345678901234',
    block_number: 456790,
    gas_used: 120000,
    status: 'confirmed',
    is_encrypted: false,
    network: 'local-fhevm'
  },
  {
    function_name: 'executeProposal',
    parameters: [2],
    transaction_hash: '0xa012345678901234567890abcdef1234567890abcdef123456789012345',
    block_number: 1235124,
    gas_used: 200000,
    status: 'confirmed',
    is_encrypted: false,
    network: 'fhevm-testnet'
  }
];

const sampleNetworkMetrics = [
  // Recent metrics (last hour)
  { metric_type: 'cpu_usage', value: 23.5, network: 'fhevm-testnet', timestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString() },
  { metric_type: 'memory_usage', value: 67.2, network: 'fhevm-testnet', timestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString() },
  { metric_type: 'network_latency', value: 45.8, network: 'fhevm-testnet', timestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString() },
  { metric_type: 'fhe_throughput', value: 1250.0, network: 'fhevm-testnet', timestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString() },
  { metric_type: 'security_score', value: 96.5, network: 'fhevm-testnet', timestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString() },
  
  { metric_type: 'cpu_usage', value: 28.1, network: 'fhevm-testnet', timestamp: new Date(Date.now() - 10 * 60 * 1000).toISOString() },
  { metric_type: 'memory_usage', value: 71.8, network: 'fhevm-testnet', timestamp: new Date(Date.now() - 10 * 60 * 1000).toISOString() },
  { metric_type: 'network_latency', value: 52.3, network: 'fhevm-testnet', timestamp: new Date(Date.now() - 10 * 60 * 1000).toISOString() },
  { metric_type: 'fhe_throughput', value: 1180.5, network: 'fhevm-testnet', timestamp: new Date(Date.now() - 10 * 60 * 1000).toISOString() },
  { metric_type: 'security_score', value: 94.2, network: 'fhevm-testnet', timestamp: new Date(Date.now() - 10 * 60 * 1000).toISOString() },
  
  { metric_type: 'cpu_usage', value: 35.7, network: 'fhevm-devnet', timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString() },
  { metric_type: 'memory_usage', value: 58.4, network: 'fhevm-devnet', timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString() },
  { metric_type: 'network_latency', value: 38.9, network: 'fhevm-devnet', timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString() },
  { metric_type: 'fhe_throughput', value: 1420.3, network: 'fhevm-devnet', timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString() },
  { metric_type: 'security_score', value: 98.1, network: 'fhevm-devnet', timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString() },
  
  // Historical data (last 24 hours)
  { metric_type: 'cpu_usage', value: 42.3, network: 'fhevm-testnet', timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString() },
  { metric_type: 'memory_usage', value: 78.9, network: 'fhevm-testnet', timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString() },
  { metric_type: 'network_latency', value: 89.4, network: 'fhevm-testnet', timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString() },
  { metric_type: 'fhe_throughput', value: 950.7, network: 'fhevm-testnet', timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString() },
  { metric_type: 'security_score', value: 91.8, network: 'fhevm-testnet', timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString() },
  
  { metric_type: 'cpu_usage', value: 18.6, network: 'local-fhevm', timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString() },
  { metric_type: 'memory_usage', value: 45.2, network: 'local-fhevm', timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString() },
  { metric_type: 'network_latency', value: 12.7, network: 'local-fhevm', timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString() },
  { metric_type: 'fhe_throughput', value: 1680.9, network: 'local-fhevm', timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString() },
  { metric_type: 'security_score', value: 99.3, network: 'local-fhevm', timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString() }
];

const sampleAnomalies = [
  {
    type: 'spike',
    severity: 'high',
    metric: 'Network Latency',
    description: 'High latency detected: 89ms',
    confidence: 88.5,
    value: 89.4,
    threshold: 80.0,
    network: 'fhevm-testnet',
    detected_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
  },
  {
    type: 'drop',
    severity: 'medium',
    metric: 'FHE Throughput',
    description: 'Low throughput detected: 950 ops/sec',
    confidence: 82.3,
    value: 950.7,
    threshold: 1000.0,
    network: 'fhevm-testnet',
    detected_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
  },
  {
    type: 'trend',
    severity: 'medium',
    metric: 'Memory Usage',
    description: 'Consistent memory usage increase trend detected',
    confidence: 75.8,
    value: 78.9,
    threshold: 75.0,
    network: 'fhevm-testnet',
    detected_at: new Date(Date.now() - 90 * 60 * 1000).toISOString()
  },
  {
    type: 'spike',
    severity: 'critical',
    metric: 'CPU Usage',
    description: 'Critical CPU usage: 95%',
    confidence: 98.2,
    value: 95.0,
    threshold: 95.0,
    network: 'fhevm-devnet',
    detected_at: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
    resolved_at: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString()
  },
  {
    type: 'pattern',
    severity: 'low',
    metric: 'Security Score',
    description: 'Minor security score fluctuation pattern',
    confidence: 65.4,
    value: 91.8,
    threshold: 95.0,
    network: 'fhevm-testnet',
    detected_at: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString()
  },
  {
    type: 'drop',
    severity: 'critical',
    metric: 'FHE Throughput',
    description: 'Critical throughput drop: 450 ops/sec',
    confidence: 95.7,
    value: 450.0,
    threshold: 600.0,
    network: 'fhevm-devnet',
    detected_at: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
    resolved_at: new Date(Date.now() - 7 * 60 * 60 * 1000).toISOString()
  },
  {
    type: 'spike',
    severity: 'medium',
    metric: 'Network Latency',
    description: 'Moderate latency spike: 125ms',
    confidence: 79.1,
    value: 125.0,
    threshold: 100.0,
    network: 'fhevm-testnet',
    detected_at: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
    resolved_at: new Date(Date.now() - 11 * 60 * 60 * 1000).toISOString()
  },
  {
    type: 'trend',
    severity: 'high',
    metric: 'Security Score',
    description: 'Consistent security score degradation detected',
    confidence: 85.9,
    value: 88.5,
    threshold: 90.0,
    network: 'fhevm-testnet',
    detected_at: new Date(Date.now() - 18 * 60 * 60 * 1000).toISOString()
  },
  {
    type: 'spike',
    severity: 'low',
    metric: 'Memory Usage',
    description: 'Minor memory usage increase: 82%',
    confidence: 68.3,
    value: 82.0,
    threshold: 80.0,
    network: 'local-fhevm',
    detected_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    resolved_at: new Date(Date.now() - 23 * 60 * 60 * 1000).toISOString()
  },
  {
    type: 'pattern',
    severity: 'medium',
    metric: 'FHE Throughput',
    description: 'Unusual throughput pattern detected during peak hours',
    confidence: 73.6,
    value: 1150.0,
    threshold: 1200.0,
    network: 'fhevm-testnet',
    detected_at: new Date(Date.now() - 30 * 60 * 60 * 1000).toISOString()
  }
];

async function populateDatabase() {
  console.log('🚀 Starting database population...');

  try {
    // Create a temporary user for demo purposes
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: 'demo@obsidian-fhe.com',
      password: 'demo123456',
    });

    if (authError && authError.message !== 'User already registered') {
      console.error('Auth error:', authError);
      return;
    }

    const userId = authData.user?.id;
    console.log('👤 Demo user created/found:', userId);

    // 1. Populate Contracts
    console.log('📄 Populating contracts...');
    const contractsWithUserId = sampleContracts.map(contract => ({
      ...contract,
      user_id: userId
    }));

    const { data: insertedContracts, error: contractsError } = await supabase
      .from('contracts')
      .insert(contractsWithUserId)
      .select();

    if (contractsError) {
      console.error('Error inserting contracts:', contractsError);
    } else {
      console.log(`✅ Inserted ${insertedContracts.length} contracts`);
    }

    // 2. Populate Deployments (link to contracts)
    console.log('🚀 Populating deployments...');
    const deploymentsWithRefs = sampleDeployments.map((deployment, index) => ({
      ...deployment,
      contract_id: insertedContracts?.[index % insertedContracts.length]?.id,
      user_id: userId
    }));

    const { data: insertedDeployments, error: deploymentsError } = await supabase
      .from('deployments')
      .insert(deploymentsWithRefs)
      .select();

    if (deploymentsError) {
      console.error('Error inserting deployments:', deploymentsError);
    } else {
      console.log(`✅ Inserted ${insertedDeployments.length} deployments`);
    }

    // 3. Populate FHE Keys
    console.log('🔐 Populating FHE keys...');
    const keysWithUserId = sampleFHEKeys.map(key => ({
      ...key,
      user_id: userId
    }));

    const { data: insertedKeys, error: keysError } = await supabase
      .from('fhe_keys')
      .insert(keysWithUserId)
      .select();

    if (keysError) {
      console.error('Error inserting FHE keys:', keysError);
    } else {
      console.log(`✅ Inserted ${insertedKeys.length} FHE keys`);
    }

    // 4. Populate Transactions (link to contracts)
    console.log('💸 Populating transactions...');
    const transactionsWithRefs = sampleTransactions.map((transaction, index) => ({
      ...transaction,
      contract_id: insertedContracts?.[index % insertedContracts.length]?.id,
      user_id: userId
    }));

    const { data: insertedTransactions, error: transactionsError } = await supabase
      .from('transactions')
      .insert(transactionsWithRefs)
      .select();

    if (transactionsError) {
      console.error('Error inserting transactions:', transactionsError);
    } else {
      console.log(`✅ Inserted ${insertedTransactions.length} transactions`);
    }

    // 5. Populate Network Metrics
    console.log('📊 Populating network metrics...');
    const { data: insertedMetrics, error: metricsError } = await supabase
      .from('network_metrics')
      .insert(sampleNetworkMetrics)
      .select();

    if (metricsError) {
      console.error('Error inserting network metrics:', metricsError);
    } else {
      console.log(`✅ Inserted ${insertedMetrics.length} network metrics`);
    }

    // 6. Populate Anomalies
    console.log('🚨 Populating anomalies...');
    const { data: insertedAnomalies, error: anomaliesError } = await supabase
      .from('anomalies')
      .insert(sampleAnomalies)
      .select();

    if (anomaliesError) {
      console.error('Error inserting anomalies:', anomaliesError);
    } else {
      console.log(`✅ Inserted ${insertedAnomalies.length} anomalies`);
    }

    console.log('\n🎉 Database population completed successfully!');
    console.log('\n📋 Summary:');
    console.log(`   • ${insertedContracts?.length || 0} Contracts`);
    console.log(`   • ${insertedDeployments?.length || 0} Deployments`);
    console.log(`   • ${insertedKeys?.length || 0} FHE Keys`);
    console.log(`   • ${insertedTransactions?.length || 0} Transactions`);
    console.log(`   • ${insertedMetrics?.length || 0} Network Metrics`);
    console.log(`   • ${insertedAnomalies?.length || 0} Anomalies`);
    console.log('\n🔐 Demo User Credentials:');
    console.log('   Email: demo@obsidian-fhe.com');
    console.log('   Password: demo123456');

  } catch (error) {
    console.error('❌ Error populating database:', error);
  }
}

// Export for use in other files
export { populateDatabase };

// Run if called directly
if (typeof window === 'undefined') {
  populateDatabase();
}