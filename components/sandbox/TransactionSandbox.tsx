'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Save, 
  Lock, 
  Unlock, 
  Send,
  CheckCircle2,
  AlertCircle,
  Clock,
  Zap,
  Key,
  Bot,
  Loader2
} from 'lucide-react';
import { api } from '@/lib/api';
import { aiService } from '@/lib/ai-service';

interface Transaction {
  id: string;
  function: string;
  parameters: any;
  status: 'pending' | 'success' | 'failed';
  gasUsed: number;
  timestamp: string;
  encrypted: boolean;
  transactionHash?: string;
  blockNumber?: number;
}

export function TransactionSandbox() {
  const [selectedFunction, setSelectedFunction] = useState('castVote');
  const [parameters, setParameters] = useState({
    proposalId: '0',
    voter: '0x742d35Cc6634C0532925a3b8D2541BC100a',
    encrypted: true
  });
  const [transactions, setTransactions] = useState<Transaction[]>([
    {
      id: '0x1a2b3c',
      function: 'castVote',
      parameters: { proposalId: 0, voter: '0x742d35Cc6634C0532925a3b8D2541BC100a' },
      status: 'success',
      gasUsed: 125000,
      timestamp: '2024-01-15 14:32:15',
      encrypted: true
    },
    {
      id: '0x4d5e6f',
      function: 'createProposal',
      parameters: { description: 'Increase block size limit' },
      status: 'success',
      gasUsed: 180000,
      timestamp: '2024-01-15 14:30:42',
      encrypted: false
    },
    {
      id: '0x7g8h9i',
      function: 'getVoteCount',
      parameters: { proposalId: 0 },
      status: 'pending',
      gasUsed: 0,
      timestamp: '2024-01-15 14:33:01',
      encrypted: true
    }
  ]);
  const [contractAddress, setContractAddress] = useState('0x742d35Cc6634C0532925a3b8D2541BC100a');
  const [network, setNetwork] = useState('fhevm-testnet');
  const [isExecuting, setIsExecuting] = useState(false);
  const [transactionExplanations, setTransactionExplanations] = useState<Record<string, string>>({});
  const [loadingExplanations, setLoadingExplanations] = useState<Record<string, boolean>>({});

  const contractFunctions = [
    {
      name: 'castVote',
      description: 'Cast an encrypted vote for a proposal',
      parameters: [
        { name: 'proposalId', type: 'uint256', description: 'ID of the proposal' },
        { name: 'publicKey', type: 'bytes32', description: 'Public key for encryption' },
        { name: 'signature', type: 'bytes', description: 'Signature for authentication' }
      ],
      encrypted: true
    },
    {
      name: 'createProposal',
      description: 'Create a new voting proposal',
      parameters: [
        { name: 'description', type: 'string', description: 'Proposal description' }
      ],
      encrypted: false
    },
    {
      name: 'getVoteCount',
      description: 'Get encrypted vote count for a proposal',
      parameters: [
        { name: 'proposalId', type: 'uint256', description: 'ID of the proposal' },
        { name: 'publicKey', type: 'bytes32', description: 'Public key for decryption' },
        { name: 'signature', type: 'bytes', description: 'Signature for authentication' }
      ],
      encrypted: true
    },
    {
      name: 'registerVoter',
      description: 'Register a new voter with encrypted identity',
      parameters: [
        { name: 'voter', type: 'address', description: 'Voter address' },
        { name: 'publicKey', type: 'bytes32', description: 'Public key for encryption' },
        { name: 'signature', type: 'bytes', description: 'Signature for authentication' }
      ],
      encrypted: true
    }
  ];

  // Demo ABI for the PrivateVoting contract
  const contractABI = [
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
    },
    {
      "inputs": [
        {"name": "proposalId", "type": "uint256"},
        {"name": "publicKey", "type": "bytes32"},
        {"name": "signature", "type": "bytes"}
      ],
      "name": "getVoteCount",
      "outputs": [{"name": "", "type": "bytes"}],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [
        {"name": "voter", "type": "address"},
        {"name": "publicKey", "type": "bytes32"},
        {"name": "signature", "type": "bytes"}
      ],
      "name": "registerVoter",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    }
  ];

  const executeTransaction = async () => {
    if (!contractAddress) {
      alert('Please enter a contract address');
      return;
    }

    setIsExecuting(true);

    try {
      const selectedFunc = contractFunctions.find(f => f.name === selectedFunction);
      if (!selectedFunc) {
        throw new Error('Function not found');
      }

      // Prepare parameters based on function
      let functionParams: any[] = [];
      
      switch (selectedFunction) {
        case 'createProposal':
          functionParams = [parameters.description || 'Test Proposal'];
          break;
        case 'castVote':
          functionParams = [
            parseInt(parameters.proposalId || '0'),
            '0x' + '0'.repeat(64), // Mock public key
            '0x' + '0'.repeat(128) // Mock signature
          ];
          break;
        case 'getVoteCount':
          functionParams = [
            parseInt(parameters.proposalId || '0'),
            '0x' + '0'.repeat(64), // Mock public key
            '0x' + '0'.repeat(128) // Mock signature
          ];
          break;
        case 'registerVoter':
          functionParams = [
            parameters.voter || '0x742d35Cc6634C0532925a3b8D2541BC100a',
            '0x' + '0'.repeat(64), // Mock public key
            '0x' + '0'.repeat(128) // Mock signature
          ];
          break;
      }

      const newTransaction: Transaction = {
        id: '0x' + Math.random().toString(16).substr(2, 6),
        function: selectedFunction,
        parameters: functionParams,
        status: 'pending',
        gasUsed: 0,
        timestamp: new Date().toLocaleString(),
        encrypted: selectedFunc.encrypted
      };

      setTransactions(prev => [newTransaction, ...prev]);

      // For view functions, use call instead of execute
      const isViewFunction = selectedFunction === 'getVoteCount';
      
      let response;
      if (isViewFunction) {
        response = await api.callFunction({
          contractAddress,
          functionName: selectedFunction,
          parameters: functionParams,
          network,
          abi: contractABI
        });
      } else {
        response = await api.executeTransaction({
          contractAddress,
          functionName: selectedFunction,
          parameters: functionParams,
          network,
          abi: contractABI,
          gasLimit: '500000'
        });
      }

      if (response.success) {
        setTransactions(prev => prev.map(tx => 
          tx.id === newTransaction.id 
            ? { 
                ...tx, 
                status: 'success', 
                gasUsed: response.result?.gasUsed ? parseInt(response.result.gasUsed) : 0,
                transactionHash: response.result?.transactionHash,
                blockNumber: response.result?.blockNumber
              }
            : tx
        ));
      } else {
        throw new Error(response.error || 'Transaction failed');
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Transaction failed';
      
      setTransactions(prev => prev.map(tx => 
        tx.id === prev[0].id 
          ? { ...tx, status: 'failed' }
          : tx
      ));
      
      console.error('Transaction execution failed:', errorMessage);
      alert(`Transaction failed: ${errorMessage}`);
    } finally {
      setIsExecuting(false);
    }
  };

  const explainTransaction = async (tx: Transaction) => {
    if (loadingExplanations[tx.id]) return;
    
    setLoadingExplanations(prev => ({ ...prev, [tx.id]: true }));
    
    try {
      const result = await aiService.explainTransaction(
        tx.function,
        Array.isArray(tx.parameters) ? tx.parameters : [],
        localStorage.getItem('fhe-contract-code') || undefined
      );
      
      if (result.success && result.analysis) {
        setTransactionExplanations(prev => ({ 
          ...prev, 
          [tx.id]: result.analysis || 'No explanation available' 
        }));
      }
    } catch (error) {
      console.error('Failed to explain transaction:', error);
    } finally {
      setLoadingExplanations(prev => ({ ...prev, [tx.id]: false }));
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success': return <CheckCircle2 className="h-4 w-4 text-green-400" />;
      case 'failed': return <AlertCircle className="h-4 w-4 text-red-400" />;
      case 'pending': return <Clock className="h-4 w-4 text-yellow-400 animate-spin" />;
      default: return null;
    }
  };

  return (
    <div className="h-full space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-100">Transaction Sandbox</h2>
          <p className="text-slate-400">Test confidential smart contract interactions</p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="outline" className="border-cyan-500/50 text-cyan-400">
            <Key className="h-3 w-3 mr-1" />
            FHE Enabled
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Function Selector */}
        <Card className="glass-morphism border-slate-700">
          <CardHeader>
            <CardTitle>Contract Functions</CardTitle>
            <CardDescription>Select a function to test</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="contractAddress">Contract Address</Label>
                <Input
                  id="contractAddress"
                  value={contractAddress}
                  onChange={(e) => setContractAddress(e.target.value)}
                  placeholder="0x..."
                  className="bg-slate-800/50 border-slate-600"
                />
              </div>
              
              <div className="space-y-2">
                {contractFunctions.map((func) => (
                  <Button
                    key={func.name}
                    variant={selectedFunction === func.name ? "default" : "ghost"}
                    className={`w-full justify-start ${
                      selectedFunction === func.name ? 'bg-cyan-500/20 text-cyan-400' : 'text-slate-300'
                    }`}
                    onClick={() => setSelectedFunction(func.name)}
                  >
                    <div className="flex items-center space-x-2">
                      {func.encrypted ? <Lock className="h-3 w-3" /> : <Unlock className="h-3 w-3" />}
                      <span>{func.name}</span>
                    </div>
                  </Button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Parameter Input */}
        <Card className="glass-morphism border-slate-700">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <span>Function Parameters</span>
              {contractFunctions.find(f => f.name === selectedFunction)?.encrypted && (
                <Badge variant="outline" className="border-cyan-500/50 text-cyan-400">
                  <Lock className="h-3 w-3 mr-1" />
                  Encrypted
                </Badge>
              )}
            </CardTitle>
            <CardDescription>
              {contractFunctions.find(f => f.name === selectedFunction)?.description}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {contractFunctions.find(f => f.name === selectedFunction)?.parameters.map((param) => (
              <div key={param.name} className="space-y-2">
                <Label htmlFor={param.name} className="text-slate-300">
                  {param.name} ({param.type})
                </Label>
                {param.type === 'string' ? (
                  <Textarea
                    id={param.name}
                    placeholder={param.description}
                    className="bg-slate-800/50 border-slate-600"
                    value={parameters[param.name as keyof typeof parameters] || ''}
                    onChange={(e) => setParameters(prev => ({ ...prev, [param.name]: e.target.value }))}
                  />
                ) : (
                  <Input
                    id={param.name}
                    placeholder={param.description}
                    className="bg-slate-800/50 border-slate-600"
                    value={parameters[param.name as keyof typeof parameters] || ''}
                    onChange={(e) => setParameters(prev => ({ ...prev, [param.name]: e.target.value }))}
                  />
                )}
              </div>
            ))}
            
            <div className="pt-4 space-y-2">
              <Button 
                onClick={executeTransaction}
                disabled={isExecuting || !contractAddress}
                className="w-full bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600"
              >
                {isExecuting ? (
                  <>
                    <Clock className="h-4 w-4 mr-2 animate-spin" />
                    Executing...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4 mr-2" />
                    Execute Transaction
                  </>
                )}
              </Button>
              <div className="flex space-x-2">
                <Button variant="outline" size="sm" className="flex-1">
                  <Save className="h-4 w-4 mr-2" />
                  Save
                </Button>
                <Button variant="outline" size="sm" className="flex-1">
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Reset
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Transaction History */}
        <Card className="glass-morphism border-slate-700">
          <CardHeader>
            <CardTitle>Transaction History</CardTitle>
            <CardDescription>Recent sandbox transactions</CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-96">
              <div className="space-y-3">
                {transactions.map((tx) => (
                  <div key={tx.id} className="p-3 glass-morphism rounded-lg space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        {getStatusIcon(tx.status)}
                        <span className="text-sm font-medium text-slate-300">{tx.function}</span>
                        {tx.encrypted && <Lock className="h-3 w-3 text-cyan-400" />}
                      </div>
                      <Badge variant="outline" className="text-xs">
                        {tx.id}
                      </Badge>
                    </div>
                    <div className="text-xs text-slate-400">
                      {tx.timestamp}
                    </div>
                    {tx.transactionHash && (
                      <div className="text-xs text-slate-400">
                        <span className="text-slate-500">Tx Hash: </span>
                        <span className="code-font">{tx.transactionHash}</span>
                      </div>
                    )}
                    {tx.status === 'success' && tx.gasUsed > 0 && (
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-400">Gas Used:</span>
                        <span className="text-green-400">{tx.gasUsed.toLocaleString()}</span>
                      </div>
                    )}
                   
                   {/* AI Transaction Explanation */}
                   <div className="mt-2 pt-2 border-t border-slate-700/50">
                     {transactionExplanations[tx.id] ? (
                       <div className="p-2 bg-slate-800/30 rounded text-xs text-slate-300">
                         <div className="flex items-center mb-1">
                           <Bot className="h-3 w-3 text-purple-400 mr-1" />
                           <span className="text-purple-400 font-medium">AI Explanation</span>
                         </div>
                         <p className="whitespace-pre-wrap">{transactionExplanations[tx.id]}</p>
                       </div>
                     ) : (
                       <Button
                         variant="ghost"
                         size="sm"
                         onClick={() => explainTransaction(tx)}
                         disabled={loadingExplanations[tx.id]}
                         className="h-6 px-2 text-xs text-purple-400 hover:bg-purple-500/10"
                       >
                         {loadingExplanations[tx.id] ? (
                           <>
                             <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                             Analyzing...
                           </>
                         ) : (
                           <>
                             <Bot className="h-3 w-3 mr-1" />
                             Explain
                           </>
                         )}
                       </Button>
                     )}
                   </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}