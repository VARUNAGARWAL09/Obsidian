import { supabase, isSupabaseConfigured } from './supabase';
import type { Contract, Deployment, FHEKey, Transaction, NetworkMetric, Anomaly } from './supabase';

// API client for Obsidian FHE Platform with optional Supabase integration
interface ApiResponse<T = any> {
  success: boolean;
  result?: T;
  error?: string;
  message?: string;
}

interface DeploymentConfig {
  contractCode: string;
  contractName: string;
  network: string;
  gasLimit?: string;
  constructorArgs?: any[];
}

interface CompilationRequest {
  contractCode: string;
  contractName: string;
  optimizerRuns?: number;
}

interface TransactionRequest {
  contractAddress: string;
  functionName: string;
  parameters: any[];
  network: string;
  gasLimit?: string;
  abi: any[];
}

interface KeyGenerationRequest {
  keyName: string;
  keyType: 'RSA-2048' | 'RSA-4096' | 'ECDSA-P256';
  password: string;
}

interface HistoricalMetricsRequest {
  timeRange: '1h' | '24h' | '7d' | '30d';
  metricTypes?: string[];
  network?: string;
}

// Mock data for when Supabase is not configured
const mockContracts: Contract[] = [
  {
    id: '1',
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
    uint256 public proposalCount;
    address public owner;
    
    constructor() EIP712WithModifier("PrivateVoting", "1") {
        owner = msg.sender;
    }
    
    function createProposal(string memory description) external {
        proposals[proposalCount] = Proposal({
            description: description,
            voteCount: TFHE.asEuint32(0),
            isActive: true
        });
        proposalCount++;
    }
}`,
    abi: [
      {
        "inputs": [{"name": "description", "type": "string"}],
        "name": "createProposal",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
      }
    ],
    bytecode: '0x608060405234801561001057600080fd5b50336000806101000a81548173ffffffffffffffffffffffffffffffffffffffff021916908373ffffffffffffffffffffffffffffffffffffffff160217905550610c8f806100606000396000f3fe',
    address: '0x742d35Cc6634C0532925a3b8D2541BC100a',
    network: 'fhevm-testnet',
    status: 'deployed',
    gas_estimate: 2840000,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: '2',
    name: 'ConfidentialAuction',
    code: `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "fhevm/lib/TFHE.sol";
import "fhevm/abstracts/EIP712WithModifier.sol";

contract ConfidentialAuction is EIP712WithModifier {
    using TFHE for euint64;
    
    address public auctioneer;
    string public itemDescription;
    uint256 public auctionEndTime;
    
    constructor(string memory _itemDescription, uint256 _biddingTime) 
        EIP712WithModifier("ConfidentialAuction", "1") 
    {
        auctioneer = msg.sender;
        itemDescription = _itemDescription;
        auctionEndTime = block.timestamp + _biddingTime;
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
    gas_estimate: 3200000,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
];

const mockKeys: FHEKey[] = [
  {
    id: '1',
    name: 'Development Key',
    key_type: 'RSA-2048',
    public_key: '-----BEGIN PUBLIC KEY-----\nMIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA2rK8VqK9VqK9VqK9VqK9\nVqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9\nVqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9\nVqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9\nVqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9\nVqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9VqK9\nQIDAQAB\n-----END PUBLIC KEY-----',
    encrypted_private_key: 'aGVsbG93b3JsZGVuY3J5cHRlZGtleWRhdGE=',
    salt: 'c2FsdGRhdGE=',
    iv: 'aXZkYXRh',
    auth_tag: 'YXV0aHRhZw==',
    status: 'active',
    created_at: new Date().toISOString(),
    last_used: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
  },
  {
    id: '2',
    name: 'Production Key',
    key_type: 'RSA-4096',
    public_key: '-----BEGIN PUBLIC KEY-----\nMIICIjANBgkqhkiG9w0BAQEFAAOCAg8AMIICCgKCAgEA3sL9WrL9WrL9WrL9WrL9\nWrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9\nWrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9\nWrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9\nWrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9\nWrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9\nWrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9\nWrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9WrL9\nQIDAQAB\n-----END PUBLIC KEY-----',
    encrypted_private_key: 'cHJvZHVjdGlvbmVuY3J5cHRlZGtleWRhdGE=',
    salt: 'cHJvZHNhbHQ=',
    iv: 'cHJvZGl2',
    auth_tag: 'cHJvZGF1dGg=',
    status: 'inactive',
    created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
  }
];

// Generate mock historical metrics
const generateMockHistoricalMetrics = (timeRange: string): NetworkMetric[] => {
  const now = Date.now();
  const metrics: NetworkMetric[] = [];
  
  let intervals: number;
  let intervalMs: number;
  
  switch (timeRange) {
    case '1h':
      intervals = 12; // 5-minute intervals
      intervalMs = 5 * 60 * 1000;
      break;
    case '24h':
      intervals = 24; // 1-hour intervals
      intervalMs = 60 * 60 * 1000;
      break;
    case '7d':
      intervals = 28; // 6-hour intervals
      intervalMs = 6 * 60 * 60 * 1000;
      break;
    case '30d':
      intervals = 30; // 1-day intervals
      intervalMs = 24 * 60 * 60 * 1000;
      break;
    default:
      intervals = 12;
      intervalMs = 5 * 60 * 1000;
  }

  const metricTypes = ['cpu_usage', 'memory_usage', 'network_latency', 'fhe_throughput', 'security_score'];
  
  for (let i = intervals; i >= 0; i--) {
    const timestamp = new Date(now - (i * intervalMs)).toISOString();
    
    metricTypes.forEach(type => {
      let value: number;
      
      switch (type) {
        case 'cpu_usage':
          value = 20 + Math.random() * 60 + Math.sin(i * 0.5) * 10;
          break;
        case 'memory_usage':
          value = 40 + Math.random() * 40 + Math.sin(i * 0.3) * 15;
          break;
        case 'network_latency':
          value = 30 + Math.random() * 50 + Math.sin(i * 0.7) * 20;
          break;
        case 'fhe_throughput':
          value = 800 + Math.random() * 600 + Math.sin(i * 0.4) * 200;
          break;
        case 'security_score':
          value = 90 + Math.random() * 8 + Math.sin(i * 0.2) * 2;
          break;
        default:
          value = Math.random() * 100;
      }
      
      metrics.push({
        id: `${type}-${i}`,
        metric_type: type as any,
        value: Math.max(0, Math.min(value, type === 'fhe_throughput' ? 2000 : 100)),
        network: 'fhevm-testnet',
        timestamp
      });
    });
  }
  
  return metrics;
};

// Generate mock historical anomalies
const generateMockHistoricalAnomalies = (timeRange: string): Anomaly[] => {
  const now = Date.now();
  const anomalies: Anomaly[] = [];
  
  let maxAge: number;
  switch (timeRange) {
    case '1h':
      maxAge = 60 * 60 * 1000;
      break;
    case '24h':
      maxAge = 24 * 60 * 60 * 1000;
      break;
    case '7d':
      maxAge = 7 * 24 * 60 * 60 * 1000;
      break;
    case '30d':
      maxAge = 30 * 24 * 60 * 60 * 1000;
      break;
    default:
      maxAge = 60 * 60 * 1000;
  }

  const anomalyCount = Math.floor(Math.random() * 8) + 2; // 2-10 anomalies
  
  for (let i = 0; i < anomalyCount; i++) {
    const detectedAt = new Date(now - Math.random() * maxAge).toISOString();
    const resolvedAt = Math.random() > 0.3 ? new Date(new Date(detectedAt).getTime() + Math.random() * 3600000).toISOString() : undefined;
    
    const types = ['spike', 'drop', 'trend', 'pattern'];
    const severities = ['critical', 'high', 'medium', 'low'];
    const metrics = ['CPU Usage', 'Memory Usage', 'Network Latency', 'FHE Throughput', 'Security Score'];
    
    anomalies.push({
      id: `anomaly-${i}`,
      type: types[Math.floor(Math.random() * types.length)] as any,
      severity: severities[Math.floor(Math.random() * severities.length)] as any,
      metric: metrics[Math.floor(Math.random() * metrics.length)],
      description: `Anomaly detected in ${metrics[Math.floor(Math.random() * metrics.length)]}`,
      confidence: 60 + Math.random() * 40,
      value: Math.random() * 100,
      threshold: Math.random() * 100,
      network: 'fhevm-testnet',
      detected_at: detectedAt,
      resolved_at: resolvedAt
    });
  }
  
  return anomalies.sort((a, b) => new Date(b.detected_at).getTime() - new Date(a.detected_at).getTime());
};

class ObsidianAPI {
  // Contract Management
  async saveContract(contract: Partial<Contract>): Promise<ApiResponse<Contract>> {
    try {
      if (isSupabaseConfigured) {
        const { data, error } = await supabase
          .from('contracts')
          .insert({
            ...contract,
            user_id: null
          })
          .select()
          .single();

        if (error) throw error;
        return { success: true, result: data };
      } else {
        // Mock implementation
        const newContract: Contract = {
          id: Math.random().toString(36).substr(2, 9),
          name: contract.name || 'Untitled Contract',
          code: contract.code || '',
          abi: contract.abi || [],
          bytecode: contract.bytecode || '',
          address: contract.address,
          network: contract.network || 'fhevm-testnet',
          status: contract.status || 'draft',
          gas_estimate: contract.gas_estimate,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          user_id: null
        };
        
        mockContracts.push(newContract);
        return { success: true, result: newContract };
      }
    } catch (error) {
      console.error('Failed to save contract:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to save contract' 
      };
    }
  }

  async getContracts(): Promise<ApiResponse<Contract[]>> {
    try {
      if (isSupabaseConfigured) {
        const { data, error } = await supabase
          .from('contracts')
          .select('*')
          .order('created_at', { ascending: false });

        if (error) throw error;
        return { success: true, result: data || [] };
      } else {
        // Return mock data
        return { success: true, result: mockContracts };
      }
    } catch (error) {
      console.error('Failed to fetch contracts:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to fetch contracts' 
      };
    }
  }

  async getContract(id: string): Promise<ApiResponse<Contract>> {
    try {
      if (isSupabaseConfigured) {
        const { data, error } = await supabase
          .from('contracts')
          .select('*')
          .eq('id', id)
          .single();

        if (error) throw error;
        return { success: true, result: data };
      } else {
        // Mock implementation
        const contract = mockContracts.find(c => c.id === id);
        if (contract) {
          return { success: true, result: contract };
        } else {
          return { success: false, error: 'Contract not found' };
        }
      }
    } catch (error) {
      console.error('Failed to fetch contract:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to fetch contract' 
      };
    }
  }

  async updateContract(id: string, updates: Partial<Contract>): Promise<ApiResponse<Contract>> {
    try {
      if (isSupabaseConfigured) {
        const { data, error } = await supabase
          .from('contracts')
          .update(updates)
          .eq('id', id)
          .select()
          .single();

        if (error) throw error;
        return { success: true, result: data };
      } else {
        // Mock implementation
        const contractIndex = mockContracts.findIndex(c => c.id === id);
        if (contractIndex !== -1) {
          mockContracts[contractIndex] = { ...mockContracts[contractIndex], ...updates };
          return { success: true, result: mockContracts[contractIndex] };
        } else {
          return { success: false, error: 'Contract not found' };
        }
      }
    } catch (error) {
      console.error('Failed to update contract:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to update contract' 
      };
    }
  }

  // Compilation (client-side simulation)
  async compileContract(request: CompilationRequest): Promise<ApiResponse> {
    try {
      // Simulate compilation process
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Basic validation
      if (!request.contractCode.includes('pragma solidity')) {
        throw new Error('Invalid Solidity contract: missing pragma directive');
      }

      if (!request.contractCode.includes('contract ')) {
        throw new Error('Invalid Solidity contract: no contract definition found');
      }

      // Mock compilation result
      const result = {
        contractName: request.contractName,
        abi: [
          {
            "inputs": [{"name": "description", "type": "string"}],
            "name": "createProposal",
            "outputs": [],
            "stateMutability": "nonpayable",
            "type": "function"
          }
        ],
        bytecode: "0x608060405234801561001057600080fd5b50336000806101000a81548173ffffffffffffffffffffffffffffffffffffffff021916908373ffffffffffffffffffffffffffffffffffffffff160217905550610c8f806100606000396000f3fe",
        deploymentGasEstimate: 2840000,
        warnings: []
      };

      return { success: true, result };
    } catch (error) {
      console.error('Compilation failed:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Compilation failed' 
      };
    }
  }

  // Deployment with optional Supabase tracking
  async deployContract(config: DeploymentConfig): Promise<ReadableStream> {
    const stream = new ReadableStream({
      start: (controller) => {
        this.simulateDeployment(controller, config);
      }
    });

    return stream;
  }

  private async simulateDeployment(controller: ReadableStreamDefaultController, config: DeploymentConfig) {
    try {
      const steps = [
        { step: 'compile', status: 'running', message: 'Compiling contract...' },
        { step: 'compile', status: 'completed', message: 'Contract compiled successfully' },
        { step: 'keys', status: 'running', message: 'Loading FHE keys...' },
        { step: 'keys', status: 'completed', message: 'FHE keys loaded' },
        { step: 'validate', status: 'running', message: 'Validating deployment...' },
        { step: 'validate', status: 'completed', message: 'Validation successful' },
        { step: 'deploy', status: 'running', message: 'Deploying to fhEVM...' },
        { step: 'deploy', status: 'completed', message: 'Contract deployed successfully' },
        { step: 'verify', status: 'running', message: 'Verifying contract...' },
        { step: 'verify', status: 'completed', message: 'Contract verified' }
      ];

      for (const step of steps) {
        controller.enqueue(new TextEncoder().encode(JSON.stringify(step) + '\n'));
        await new Promise(resolve => setTimeout(resolve, 1500));
      }

      // Generate mock deployment result
      const contractAddress = '0x' + Math.random().toString(16).substr(2, 40);
      const transactionHash = '0x' + Math.random().toString(16).substr(2, 64);

      // Save deployment to Supabase if configured
      if (isSupabaseConfigured) {
        try {
          const { data: contract } = await supabase
            .from('contracts')
            .upsert({
              name: config.contractName,
              code: config.contractCode,
              network: config.network,
              address: contractAddress,
              status: 'deployed',
              user_id: null,
              abi: [
                {
                  "inputs": [{"name": "description", "type": "string"}],
                  "name": "createProposal",
                  "outputs": [],
                  "stateMutability": "nonpayable",
                  "type": "function"
                }
              ],
              bytecode: "0x608060405234801561001057600080fd5b50336000806101000a81548173ffffffffffffffffffffffffffffffffffffffff021916908373ffffffffffffffffffffffffffffffffffffffff160217905550610c8f806100606000396000f3fe",
              gas_estimate: 2840000
            })
            .select()
            .single();

          if (contract) {
            await supabase
              .from('deployments')
              .insert({
                contract_id: contract.id,
                network: config.network,
                address: contractAddress,
                transaction_hash: transactionHash,
                status: 'confirmed',
                gas_used: 2840000,
                user_id: null
              });
          }
        } catch (dbError) {
          console.warn('Failed to save to database:', dbError);
        }
      }

      const finalResult = {
        success: true,
        result: {
          contractAddress,
          transactionHash,
          gasUsed: '2840000',
          blockNumber: Math.floor(Math.random() * 1000000),
          network: config.network,
          contractName: config.contractName
        }
      };

      controller.enqueue(new TextEncoder().encode(JSON.stringify(finalResult) + '\n'));
      controller.close();
    } catch (error) {
      const errorResult = {
        success: false,
        error: error instanceof Error ? error.message : 'Deployment failed',
        step: 'failed'
      };
      controller.enqueue(new TextEncoder().encode(JSON.stringify(errorResult) + '\n'));
      controller.close();
    }
  }

  // Transaction execution with optional Supabase logging
  async executeTransaction(request: TransactionRequest): Promise<ApiResponse> {
    try {
      // Simulate transaction execution
      await new Promise(resolve => setTimeout(resolve, 3000));

      const transactionHash = '0x' + Math.random().toString(16).substr(2, 64);
      const gasUsed = Math.floor(Math.random() * 200000) + 100000;
      const blockNumber = Math.floor(Math.random() * 1000000);

      // Log transaction to Supabase if configured
      if (isSupabaseConfigured) {
        try {
          const { data: contract } = await supabase
            .from('contracts')
            .select('id')
            .eq('address', request.contractAddress)
            .single();

          if (contract) {
            await supabase
              .from('transactions')
              .insert({
                contract_id: contract.id,
                function_name: request.functionName,
                parameters: request.parameters,
                transaction_hash: transactionHash,
                block_number: blockNumber,
                gas_used: gasUsed,
                status: 'confirmed',
                is_encrypted: request.functionName.includes('Vote') || request.functionName.includes('encrypted'),
                network: request.network,
                user_id: null
              });
          }
        } catch (dbError) {
          console.warn('Failed to log transaction to database:', dbError);
        }
      }

      return {
        success: true,
        result: {
          transactionHash,
          blockNumber,
          gasUsed: gasUsed.toString(),
          status: 'success'
        }
      };
    } catch (error) {
      console.error('Transaction execution failed:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Transaction execution failed' 
      };
    }
  }

  async callFunction(request: Omit<TransactionRequest, 'gasLimit'>): Promise<ApiResponse> {
    try {
      // Simulate function call
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Mock return value based on function
      let result;
      switch (request.functionName) {
        case 'getVoteCount':
          result = Math.floor(Math.random() * 100);
          break;
        case 'proposalCount':
          result = Math.floor(Math.random() * 10);
          break;
        default:
          result = 'success';
      }

      return { success: true, result };
    } catch (error) {
      console.error('Function call failed:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Function call failed' 
      };
    }
  }

  // FHE Key Management with optional Supabase
  async generateKey(request: KeyGenerationRequest): Promise<ApiResponse> {
    try {
      // Simulate key generation
      await new Promise(resolve => setTimeout(resolve, 2000));

      const publicKey = `-----BEGIN PUBLIC KEY-----
MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA${btoa(Math.random().toString()).substr(0, 64)}
${btoa(Math.random().toString()).substr(0, 64)}
${btoa(Math.random().toString()).substr(0, 64)}
${btoa(Math.random().toString()).substr(0, 64)}
QIDAQAB
-----END PUBLIC KEY-----`;
      
      const privateKey = `-----BEGIN PRIVATE KEY-----\n${btoa(Math.random().toString())}\n-----END PRIVATE KEY-----`;
      
      // Simulate encryption of private key
      const salt = btoa(Math.random().toString()).substr(0, 16);
      const iv = btoa(Math.random().toString()).substr(0, 16);
      const authTag = btoa(Math.random().toString()).substr(0, 16);
      const encryptedPrivateKey = btoa(privateKey);

      // Save to Supabase if configured
      if (isSupabaseConfigured) {
        try {
          const { data, error } = await supabase
            .from('fhe_keys')
            .insert({
              name: request.keyName,
              key_type: request.keyType,
              public_key: publicKey,
              encrypted_private_key: encryptedPrivateKey,
              salt,
              iv,
              auth_tag: authTag,
              user_id: null
            })
            .select()
            .single();

          if (error) throw error;

          return {
            success: true,
            result: {
              keyName: request.keyName,
              keyType: request.keyType,
              publicKey,
              createdAt: data.created_at,
              status: data.status
            }
          };
        } catch (dbError) {
          console.warn('Failed to save key to database:', dbError);
        }
      } else {
        // Add to mock data
        const newKey: FHEKey = {
          id: Math.random().toString(36).substr(2, 9),
          name: request.keyName,
          key_type: request.keyType,
          public_key: publicKey,
          encrypted_private_key: encryptedPrivateKey,
          salt,
          iv,
          auth_tag: authTag,
          status: 'active',
          created_at: new Date().toISOString()
        };
        mockKeys.push(newKey);
      }

      // Return success even if DB save fails or Supabase not configured
      return {
        success: true,
        result: {
          keyName: request.keyName,
          keyType: request.keyType,
          publicKey,
          createdAt: new Date().toISOString(),
          status: 'active'
        }
      };
    } catch (error) {
      console.error('Key generation failed:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Key generation failed' 
      };
    }
  }

  async listKeys(): Promise<ApiResponse<FHEKey[]>> {
    try {
      if (isSupabaseConfigured) {
        const { data, error } = await supabase
          .from('fhe_keys')
          .select('*')
          .order('created_at', { ascending: false });

        if (error) throw error;
        return { success: true, result: data || [] };
      } else {
        // Return mock data
        return { success: true, result: mockKeys };
      }
    } catch (error) {
      console.error('Failed to fetch keys:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to fetch keys' 
      };
    }
  }

  // Enhanced Network metrics and anomalies with historical data
  async getNetworkMetrics(): Promise<ApiResponse<NetworkMetric[]>> {
    try {
      if (isSupabaseConfigured) {
        const { data, error } = await supabase
          .from('network_metrics')
          .select('*')
          .order('timestamp', { ascending: false })
          .limit(100);

        if (error) throw error;
        return { success: true, result: data || [] };
      } else {
        // Return mock recent data
        return { success: true, result: generateMockHistoricalMetrics('1h') };
      }
    } catch (error) {
      console.error('Failed to fetch network metrics:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to fetch network metrics' 
      };
    }
  }

  async getHistoricalMetrics(request: HistoricalMetricsRequest): Promise<ApiResponse<NetworkMetric[]>> {
    try {
      if (isSupabaseConfigured) {
        const timeRangeMs = {
          '1h': 60 * 60 * 1000,
          '24h': 24 * 60 * 60 * 1000,
          '7d': 7 * 24 * 60 * 60 * 1000,
          '30d': 30 * 24 * 60 * 60 * 1000
        };

        const startTime = new Date(Date.now() - timeRangeMs[request.timeRange]).toISOString();
        
        let query = supabase
          .from('network_metrics')
          .select('*')
          .gte('timestamp', startTime)
          .order('timestamp', { ascending: true });

        if (request.metricTypes && request.metricTypes.length > 0) {
          query = query.in('metric_type', request.metricTypes);
        }

        if (request.network) {
          query = query.eq('network', request.network);
        }

        const { data, error } = await query;

        if (error) throw error;
        return { success: true, result: data || [] };
      } else {
        // Return mock historical data
        return { success: true, result: generateMockHistoricalMetrics(request.timeRange) };
      }
    } catch (error) {
      console.error('Failed to fetch historical metrics:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to fetch historical metrics' 
      };
    }
  }

  async getAnomalies(): Promise<ApiResponse<Anomaly[]>> {
    try {
      if (isSupabaseConfigured) {
        const { data, error } = await supabase
          .from('anomalies')
          .select('*')
          .is('resolved_at', null)
          .order('detected_at', { ascending: false })
          .limit(50);

        if (error) throw error;
        return { success: true, result: data || [] };
      } else {
        // Return mock recent anomalies
        return { success: true, result: generateMockHistoricalAnomalies('24h') };
      }
    } catch (error) {
      console.error('Failed to fetch anomalies:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to fetch anomalies' 
      };
    }
  }

  async getHistoricalAnomalies(request: HistoricalMetricsRequest): Promise<ApiResponse<Anomaly[]>> {
    try {
      if (isSupabaseConfigured) {
        const timeRangeMs = {
          '1h': 60 * 60 * 1000,
          '24h': 24 * 60 * 60 * 1000,
          '7d': 7 * 24 * 60 * 60 * 1000,
          '30d': 30 * 24 * 60 * 60 * 1000
        };

        const startTime = new Date(Date.now() - timeRangeMs[request.timeRange]).toISOString();
        
        let query = supabase
          .from('anomalies')
          .select('*')
          .gte('detected_at', startTime)
          .order('detected_at', { ascending: false });

        if (request.network) {
          query = query.eq('network', request.network);
        }

        const { data, error } = await query;

        if (error) throw error;
        return { success: true, result: data || [] };
      } else {
        // Return mock historical anomalies
        return { success: true, result: generateMockHistoricalAnomalies(request.timeRange) };
      }
    } catch (error) {
      console.error('Failed to fetch historical anomalies:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to fetch historical anomalies' 
      };
    }
  }

  // Health check
  async healthCheck(): Promise<ApiResponse> {
    try {
      if (isSupabaseConfigured) {
        const { data, error } = await supabase
          .from('contracts')
          .select('count')
          .limit(1);

        if (error) throw error;

        return { 
          success: true, 
          result: { 
            status: 'healthy', 
            timestamp: new Date().toISOString(),
            database: 'connected'
          } 
        };
      } else {
        return { 
          success: true, 
          result: { 
            status: 'healthy', 
            timestamp: new Date().toISOString(),
            database: 'mock_mode'
          } 
        };
      }
    } catch (error) {
      console.error('Health check failed:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Health check failed' 
      };
    }
  }
}

// Export singleton instance
export const api = new ObsidianAPI();
export default api;

// Export types for use in components
export type {
  ApiResponse,
  DeploymentConfig,
  CompilationRequest,
  TransactionRequest,
  KeyGenerationRequest,
  HistoricalMetricsRequest,
};