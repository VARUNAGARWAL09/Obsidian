'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Shield, 
  Play, 
  Settings, 
  Key, 
  Network, 
  Zap,
  ChevronDown,
  User,
  LogOut,
  CheckCircle2,
  AlertCircle,
  Clock,
  Rocket,
  Globe,
  Server,
  Database
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { api } from '@/lib/api';
import { isSupabaseConfigured } from '@/lib/supabase';

interface DeploymentStep {
  id: string;
  name: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  duration?: number;
}

export function Header() {
  const [isConnected, setIsConnected] = useState(false);
  const [isDeployModalOpen, setIsDeployModalOpen] = useState(false);
  const [isDeploying, setIsDeploying] = useState(false);
  const [deploymentProgress, setDeploymentProgress] = useState(0);
  const [deploymentSteps, setDeploymentSteps] = useState<DeploymentStep[]>([
    { id: 'compile', name: 'Compiling contracts', status: 'pending' },
    { id: 'keys', name: 'Generating FHE keys', status: 'pending' },
    { id: 'validate', name: 'Validating deployment', status: 'pending' },
    { id: 'deploy', name: 'Deploying to fhEVM', status: 'pending' },
    { id: 'verify', name: 'Verifying contracts', status: 'pending' }
  ]);
  const [deploymentConfig, setDeploymentConfig] = useState({
    network: 'fhevm-testnet',
    gasLimit: '5000000',
    contractName: 'PrivateVoting'
  });
  const [deploymentResult, setDeploymentResult] = useState<{
    success: boolean;
    contractAddress?: string;
    transactionHash?: string;
    error?: string;
  } | null>(null);

  const networks = [
    { id: 'fhevm-testnet', name: 'fhEVM Testnet', chainId: '8009' },
    { id: 'fhevm-devnet', name: 'fhEVM Devnet', chainId: '9000' },
    { id: 'local-fhevm', name: 'Local fhEVM', chainId: '31337' }
  ];

  // Check connection on mount
  useEffect(() => {
    checkConnection();
  }, []);

  const checkConnection = async () => {
    try {
      const response = await api.healthCheck();
      setIsConnected(response.success);
    } catch (error) {
      setIsConnected(false);
    }
  };

  const handleDeploy = async () => {
    setIsDeploying(true);
    setDeploymentProgress(0);
    setDeploymentResult(null);

    // Reset all steps to pending
    setDeploymentSteps(steps => steps.map(step => ({ ...step, status: 'pending' })));

    try {
      // Get contract code from localStorage or use demo contract
      const contractCode = localStorage.getItem('fhe-contract-code') || `
        // SPDX-License-Identifier: MIT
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
        }
      `;

      // Start deployment stream
      const stream = await api.deployContract({
        contractCode,
        contractName: deploymentConfig.contractName,
        network: deploymentConfig.network,
        gasLimit: deploymentConfig.gasLimit
      });

      const reader = stream.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n').filter(line => line.trim());

        for (const line of lines) {
          try {
            const data = JSON.parse(line);
            
            if (data.step && data.status) {
              // Update step status
              setDeploymentSteps(prevSteps => 
                prevSteps.map(step => 
                  step.id === data.step 
                    ? { ...step, status: data.status, duration: data.duration }
                    : step
                )
              );

              // Update progress
              const stepIndex = deploymentSteps.findIndex(s => s.id === data.step);
              if (stepIndex !== -1 && data.status === 'completed') {
                setDeploymentProgress(((stepIndex + 1) / deploymentSteps.length) * 100);
              }
            }

            if (data.success !== undefined) {
              // Final result
              setDeploymentResult({
                success: data.success,
                contractAddress: data.result?.contractAddress,
                transactionHash: data.result?.transactionHash,
                error: data.error
              });
              setIsDeploying(false);
            }
          } catch (error) {
            console.warn('Failed to parse deployment response:', line);
          }
        }
      }
    } catch (error) {
      console.error('Deployment failed:', error);
      setDeploymentResult({
        success: false,
        error: error instanceof Error ? error.message : 'Deployment failed'
      });
      setIsDeploying(false);
    }
  };

  const resetDeployment = () => {
    setIsDeploying(false);
    setDeploymentProgress(0);
    setDeploymentResult(null);
    setDeploymentSteps(steps => steps.map(step => ({ ...step, status: 'pending' })));
  };

  const getStepIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle2 className="h-4 w-4 text-green-400" />;
      case 'failed': return <AlertCircle className="h-4 w-4 text-red-400" />;
      case 'running': return <Clock className="h-4 w-4 text-yellow-400 animate-spin" />;
      default: return <div className="h-4 w-4 rounded-full border-2 border-slate-600" />;
    }
  };

  return (
    <header className="h-16 border-b border-slate-700/50 bg-slate-900/90 backdrop-blur-sm flex items-center justify-between px-6">
      <div className="flex items-center space-x-4">
        <div className="flex items-center space-x-2">
          <Shield className="h-8 w-8 text-cyan-400" />
          <h1 className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
            Obsidian
          </h1>
        </div>
        <Badge variant="secondary" className="bg-slate-800 text-cyan-400 border-cyan-500/50">
          FHE Development Platform
        </Badge>
      </div>

      <div className="flex items-center space-x-4">
        <div className="flex items-center space-x-2">
          <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-400' : 'bg-red-400'} animate-pulse`} />
          <span className="text-sm text-slate-300">
            {isSupabaseConfigured ? (isConnected ? 'Database Connected' : 'Database Disconnected') : 'Mock Mode'}
          </span>
          <Database className="h-4 w-4 text-slate-400" />
        </div>

        <Button 
          variant="outline" 
          size="sm" 
          className="border-cyan-500/50 text-cyan-400 hover:bg-cyan-500/10"
          onClick={checkConnection}
        >
          <Network className="h-4 w-4 mr-2" />
          {isConnected ? 'Connected' : 'Connect'}
        </Button>

        <Dialog open={isDeployModalOpen} onOpenChange={setIsDeployModalOpen}>
          <DialogTrigger asChild>
            <Button 
              variant="default" 
              size="sm" 
              className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600"
            >
              <Rocket className="h-4 w-4 mr-2" />
              Deploy
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px] glass-morphism border-slate-700">
            <DialogHeader>
              <DialogTitle className="flex items-center space-x-2">
                <Rocket className="h-5 w-5 text-cyan-400" />
                <span>Deploy Smart Contract</span>
              </DialogTitle>
              <DialogDescription>
                Deploy your confidential smart contract to the fhEVM network
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-6">
              {!isDeploying && !deploymentResult && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="network">Network</Label>
                      <Select value={deploymentConfig.network} onValueChange={(value) => 
                        setDeploymentConfig(prev => ({ ...prev, network: value }))
                      }>
                        <SelectTrigger className="bg-slate-800/50 border-slate-600">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="glass-morphism border-slate-700">
                          {networks.map(network => (
                            <SelectItem key={network.id} value={network.id}>
                              <div className="flex items-center space-x-2">
                                <Globe className="h-4 w-4" />
                                <span>{network.name}</span>
                                <Badge variant="outline" className="text-xs">
                                  {network.chainId}
                                </Badge>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="gasLimit">Gas Limit</Label>
                      <Input
                        id="gasLimit"
                        value={deploymentConfig.gasLimit}
                        onChange={(e) => setDeploymentConfig(prev => ({ ...prev, gasLimit: e.target.value }))}
                        className="bg-slate-800/50 border-slate-600"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="contractName">Contract Name</Label>
                    <Input
                      id="contractName"
                      value={deploymentConfig.contractName}
                      onChange={(e) => setDeploymentConfig(prev => ({ ...prev, contractName: e.target.value }))}
                      className="bg-slate-800/50 border-slate-600"
                    />
                  </div>

                  <div className="flex justify-end space-x-2">
                    <Button variant="outline" onClick={() => setIsDeployModalOpen(false)}>
                      Cancel
                    </Button>
                    <Button 
                      onClick={handleDeploy}
                      className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600"
                    >
                      <Rocket className="h-4 w-4 mr-2" />
                      Start Deployment
                    </Button>
                  </div>
                </div>
              )}

              {(isDeploying || deploymentResult) && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Deployment Progress</span>
                      <span className="text-sm text-slate-400">{Math.round(deploymentProgress)}%</span>
                    </div>
                    <Progress value={deploymentProgress} className="h-2" />
                  </div>

                  <div className="space-y-3">
                    {deploymentSteps.map((step, index) => (
                      <div key={step.id} className="flex items-center space-x-3 p-3 glass-morphism rounded-lg">
                        {getStepIcon(step.status)}
                        <div className="flex-1">
                          <div className="text-sm font-medium text-slate-300">{step.name}</div>
                          {step.duration && (
                            <div className="text-xs text-slate-500">Completed in {step.duration}s</div>
                          )}
                        </div>
                        {step.status === 'running' && (
                          <div className="text-xs text-yellow-400">Running...</div>
                        )}
                      </div>
                    ))}
                  </div>

                  {deploymentResult && (
                    <div className={`p-4 rounded-lg border ${
                      deploymentResult.success 
                        ? 'bg-green-500/10 border-green-500/50' 
                        : 'bg-red-500/10 border-red-500/50'
                    }`}>
                      {deploymentResult.success ? (
                        <div className="space-y-2">
                          <div className="flex items-center space-x-2">
                            <CheckCircle2 className="h-5 w-5 text-green-400" />
                            <span className="font-medium text-green-400">Deployment Successful!</span>
                          </div>
                          <div className="space-y-1 text-sm">
                            <div>
                              <span className="text-slate-400">Contract Address: </span>
                              <span className="code-font text-green-400">{deploymentResult.contractAddress}</span>
                            </div>
                            <div>
                              <span className="text-slate-400">Transaction Hash: </span>
                              <span className="code-font text-green-400">{deploymentResult.transactionHash}</span>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <div className="flex items-center space-x-2">
                            <AlertCircle className="h-5 w-5 text-red-400" />
                            <span className="font-medium text-red-400">Deployment Failed</span>
                          </div>
                          <div className="text-sm text-red-300">{deploymentResult.error}</div>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="flex justify-end space-x-2">
                    {!isDeploying && (
                      <>
                        <Button variant="outline" onClick={resetDeployment}>
                          Deploy Again
                        </Button>
                        <Button onClick={() => setIsDeployModalOpen(false)}>
                          Close
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="flex items-center space-x-2">
              <User className="h-4 w-4" />
              <span>Developer</span>
              <ChevronDown className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48 glass-morphism border-slate-700">
            <DropdownMenuItem>
              <Key className="h-4 w-4 mr-2" />
              Key Management
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Settings className="h-4 w-4 mr-2" />
              Settings
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <LogOut className="h-4 w-4 mr-2" />
              Sign Out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}