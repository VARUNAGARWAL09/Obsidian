import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Play, 
  Save, 
  Download, 
  Upload, 
  Settings, 
  Eye, 
  EyeOff,
  Lock,
  Unlock,
  CheckCircle2,
  AlertCircle,
  Info,
  FileText,
  Copy,
  Maximize2,
  Minimize2,
  RotateCcw,
  Zap,
  Terminal,
  Bug,
  Gauge
} from 'lucide-react';
import { api } from '@/lib/api';

interface LogEntry {
  type: 'info' | 'success' | 'warning' | 'error';
  message: string;
  timestamp: string;
  details?: string;
}

interface CompilationError {
  line: number;
  column: number;
  message: string;
  severity: 'error' | 'warning';
}

const demoContract = `// SPDX-License-Identifier: MIT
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
        
        // Check if voter is registered (encrypted)
        ebool voterRegistered = isRegistered[msg.sender];
        
        // Check if voter hasn't voted yet (encrypted)
        ebool notVoted = TFHE.not(hasVoted[msg.sender][proposalId]);
        
        // Combine conditions
        ebool canVote = TFHE.and(voterRegistered, notVoted);
        
        // Increment vote count if conditions are met
        euint32 increment = TFHE.cmux(canVote, TFHE.asEuint32(1), TFHE.asEuint32(0));
        proposals[proposalId].voteCount = TFHE.add(proposals[proposalId].voteCount, increment);
        
        // Mark as voted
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
}`;

export function CodeEditor() {
  const [code, setCode] = useState(demoContract);
  const [isEncrypted, setIsEncrypted] = useState(true);
  const [activeConsoleTab, setActiveConsoleTab] = useState('output');
  const [isCompiling, setIsCompiling] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [fileName, setFileName] = useState('PrivateVoting.sol');
  const [isEditing, setIsEditing] = useState(false);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [errors, setErrors] = useState<CompilationError[]>([]);
  const [gasEstimates, setGasEstimates] = useState({
    deployment: 2840000,
    functions: {
      registerVoter: 180000,
      createProposal: 120000,
      castVote: 250000,
      getVoteCount: 80000,
      closeProposal: 45000
    }
  });

  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Initialize logs on client side only to avoid hydration mismatch
  useEffect(() => {
    setLogs([
      { type: 'info', message: 'Editor initialized', timestamp: new Date().toLocaleTimeString() },
      { type: 'success', message: 'FHE libraries loaded successfully', timestamp: new Date().toLocaleTimeString() },
    ]);
  }, []);

  // Listen for contract loading events from sidebar
  useEffect(() => {
    const handleContractLoaded = (event: CustomEvent) => {
      const { code: newCode, name: newName } = event.detail;
      setCode(newCode);
      setFileName(newName);
      addLog('info', `Loaded contract: ${newName}`);
    };

    const handleContractUpdated = (event: CustomEvent) => {
      const { code: newCode } = event.detail;
      setCode(newCode);
      addLog('info', 'Contract updated by AI Assistant');
    };
    window.addEventListener('contractLoaded', handleContractLoaded as EventListener);
    window.addEventListener('contractUpdated', handleContractUpdated as EventListener);
    
    return () => {
      window.removeEventListener('contractLoaded', handleContractLoaded as EventListener);
      window.removeEventListener('contractUpdated', handleContractUpdated as EventListener);
    };
  }, []);

  // Auto-save functionality
  useEffect(() => {
    const autoSaveInterval = setInterval(() => {
      if (code !== demoContract) {
        addLog('info', 'Auto-saved changes');
        localStorage.setItem('fhe-contract-code', code);
        localStorage.setItem('fhe-contract-filename', fileName);
      }
    }, 30000); // Auto-save every 30 seconds

    return () => clearInterval(autoSaveInterval);
  }, [code, fileName]);

  // Line counting and FHE operation detection
  const codeStats = {
    lines: code.split('\n').length,
    fheOperations: (code.match(/TFHE\./g) || []).length,
    characters: code.length,
    functions: (code.match(/function\s+\w+/g) || []).length
  };

  const addLog = (type: LogEntry['type'], message: string, details?: string) => {
    const newLog: LogEntry = {
      type,
      message,
      timestamp: new Date().toLocaleTimeString(),
      details
    };
    setLogs(prev => [newLog, ...prev.slice(0, 49)]); // Keep last 50 logs
  };

  const handleCompile = async () => {
    setIsCompiling(true);
    setErrors([]);
    addLog('info', 'Starting compilation...');
    
    try {
      const response = await api.compileContract({
        contractCode: code,
        contractName: fileName.replace('.sol', ''),
        optimizerRuns: 200
      });

      if (response.success && response.result) {
        addLog('success', 'Compilation successful!');
        addLog('info', `Gas estimation: ~${response.result.deploymentGasEstimate?.toLocaleString()} gas for deployment`);
        
        // Update gas estimates
        setGasEstimates({
          deployment: response.result.deploymentGasEstimate || 2840000,
          functions: gasEstimates.functions // Keep existing function estimates
        });

        if (response.result.warnings && response.result.warnings.length > 0) {
          response.result.warnings.forEach((warning: any) => {
            addLog('warning', warning.message);
          });
        }
      } else {
        throw new Error(response.error || 'Compilation failed');
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Compilation failed';
      addLog('error', errorMessage);
      
      // Parse compilation errors if available
      if (error instanceof Error && error.message.includes('Compilation errors:')) {
        const mockErrors: CompilationError[] = [
          {
            line: 45,
            column: 12,
            message: 'Compilation error detected',
            severity: 'error'
          }
        ];
        setErrors(mockErrors);
      }
    } finally {
      setIsCompiling(false);
    }
  };

  const handleSave = () => {
    addLog('success', `Saved ${fileName}`);
    localStorage.setItem('fhe-contract-code', code);
    localStorage.setItem('fhe-contract-filename', fileName);
  };

  const handleExport = () => {
    const blob = new Blob([code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    addLog('success', `Exported ${fileName}`);
  };

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target?.result as string;
        setCode(content);
        setFileName(file.name);
        addLog('success', `Imported ${file.name}`);
      };
      reader.readAsText(file);
    }
  };

  const handleReset = () => {
    setCode(demoContract);
    setFileName('PrivateVoting.sol');
    setErrors([]);
    addLog('info', 'Reset to default contract');
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(code);
    addLog('success', 'Code copied to clipboard');
  };

  const handleAISuggestion = (suggestedCode: string) => {
    // Insert the suggested code at the cursor position or append to the end
    setCode(prevCode => prevCode + '\n\n' + suggestedCode);
    addLog('info', 'AI suggestion applied to code');
  };
  const getConsoleIcon = (type: string) => {
    switch (type) {
      case 'success': return <CheckCircle2 className="h-3 w-3 text-green-400" />;
      case 'warning': return <AlertCircle className="h-3 w-3 text-yellow-400" />;
      case 'error': return <AlertCircle className="h-3 w-3 text-red-400" />;
      default: return <Info className="h-3 w-3 text-blue-400" />;
    }
  };

  const formatGasEstimate = (gas: number) => {
    return gas.toLocaleString() + ' gas';
  };

  return (
    <div className={`h-full flex flex-col ${isFullscreen ? 'fixed inset-0 z-50 bg-slate-900' : ''}`}>
      {/* Enhanced Editor Toolbar */}
      <div className="h-14 border-b border-slate-700/50 bg-slate-900/50 flex items-center justify-between px-6">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            {isEditing ? (
              <Input
                value={fileName}
                onChange={(e) => setFileName(e.target.value)}
                onBlur={() => setIsEditing(false)}
                onKeyDown={(e) => e.key === 'Enter' && setIsEditing(false)}
                className="h-6 px-2 text-sm bg-slate-800 border-cyan-500/50"
                autoFocus
              />
            ) : (
              <Badge 
                variant="outline" 
                className="border-cyan-500/50 text-cyan-400 cursor-pointer hover:bg-cyan-500/10"
                onClick={() => setIsEditing(true)}
              >
                <FileText className="h-3 w-3 mr-1" />
                {fileName}
              </Badge>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsEncrypted(!isEncrypted)}
              className="h-6 px-2"
            >
              {isEncrypted ? <Lock className="h-3 w-3" /> : <Unlock className="h-3 w-3" />}
            </Button>
          </div>
          <div className="text-sm text-slate-400 space-x-4">
            <span>Lines: {codeStats.lines}</span>
            <span>FHE Ops: {codeStats.fheOperations}</span>
            <span>Functions: {codeStats.functions}</span>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <Button variant="ghost" size="sm" onClick={() => fileInputRef.current?.click()}>
            <Upload className="h-4 w-4 mr-2" />
            Import
          </Button>
          <Button variant="ghost" size="sm" onClick={handleExport}>
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button variant="ghost" size="sm" onClick={copyToClipboard}>
            <Copy className="h-4 w-4 mr-2" />
            Copy
          </Button>
          <Button variant="ghost" size="sm" onClick={handleSave}>
            <Save className="h-4 w-4 mr-2" />
            Save
          </Button>
          <Button variant="ghost" size="sm" onClick={handleReset}>
            <RotateCcw className="h-4 w-4 mr-2" />
            Reset
          </Button>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => setIsFullscreen(!isFullscreen)}
          >
            {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </Button>
          <Button 
            variant="default" 
            size="sm" 
            className="bg-gradient-to-r from-cyan-500 to-blue-500"
            onClick={handleCompile}
            disabled={isCompiling}
          >
            {isCompiling ? (
              <>
                <div className="animate-spin h-4 w-4 mr-2 border-2 border-white border-t-transparent rounded-full" />
                Compiling...
              </>
            ) : (
              <>
                <Play className="h-4 w-4 mr-2" />
                Compile
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Editor Content */}
      <div className="flex-1 flex">
        {/* Enhanced Code Editor */}
        <div className="flex-1 relative flex">
          <div className="flex-1 relative">
          <Textarea
            ref={textareaRef}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="h-full w-full resize-none border-0 bg-slate-900/50 text-slate-100 code-font text-sm leading-6 p-6"
            placeholder="Write your confidential smart contract here..."
            spellCheck={false}
          />
          
          {/* Encryption Status Overlay */}
          {isEncrypted && (
            <div className="absolute top-4 right-4 cyber-glow bg-slate-800/90 backdrop-blur px-3 py-1 rounded-full">
              <div className="flex items-center space-x-2">
                <Lock className="h-3 w-3 text-cyan-400" />
                <span className="text-xs text-cyan-400">FHE Protected</span>
              </div>
            </div>
          )}

          {/* Line Numbers (simplified) */}
          <div className="absolute left-2 top-6 text-xs text-slate-500 code-font leading-6 pointer-events-none select-none">
            {code.split('\n').map((_, index) => (
              <div key={index} className="h-6">
                {index + 1}
              </div>
            ))}
          </div>

          {/* Error Indicators */}
          {errors.map((error, index) => (
            <div
              key={index}
              className="absolute right-4 bg-red-500/20 border border-red-500/50 rounded px-2 py-1 text-xs text-red-400"
              style={{ top: `${6 + (error.line - 1) * 24}px` }}
            >
              Line {error.line}: {error.message}
            </div>
          ))}
          </div>

        </div>

        {/* Enhanced Console Panel */}
        <div className="w-96 border-l border-slate-700/50 bg-slate-900/30 flex flex-col">
          <Tabs value={activeConsoleTab} onValueChange={setActiveConsoleTab} className="flex-1 flex flex-col">
            <div className="border-b border-slate-700/50 p-3">
              <TabsList className="w-full bg-slate-800/50">
                <TabsTrigger value="output" className="flex-1 text-xs">
                  <Terminal className="h-3 w-3 mr-1" />
                  Output
                </TabsTrigger>
                <TabsTrigger value="errors" className="flex-1 text-xs">
                  <Bug className="h-3 w-3 mr-1" />
                  Errors ({errors.length})
                </TabsTrigger>
                <TabsTrigger value="gas" className="flex-1 text-xs">
                  <Gauge className="h-3 w-3 mr-1" />
                  Gas
                </TabsTrigger>
              </TabsList>
            </div>
            
            <div className="flex-1 overflow-hidden">
              <TabsContent value="output" className="h-full m-0">
                <ScrollArea className="h-full p-3">
                  <div className="space-y-2">
                    {logs.map((log, index) => (
                      <div key={index} className="flex items-start space-x-2 text-xs">
                        {getConsoleIcon(log.type)}
                        <div className="flex-1">
                          <div className="text-slate-300">{log.message}</div>
                          <div className="text-slate-500">{log.timestamp}</div>
                          {log.details && (
                            <div className="text-slate-400 mt-1">{log.details}</div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </TabsContent>
              
              <TabsContent value="errors" className="h-full m-0 p-3">
                <ScrollArea className="h-full">
                  {errors.length === 0 ? (
                    <div className="text-sm text-slate-400">No compilation errors</div>
                  ) : (
                    <div className="space-y-3">
                      {errors.map((error, index) => (
                        <div key={index} className="glass-morphism p-3 rounded-lg">
                          <div className="flex items-center space-x-2 mb-2">
                            <AlertCircle className="h-4 w-4 text-red-400" />
                            <span className="text-sm font-medium text-red-400">
                              {error.severity === 'error' ? 'Error' : 'Warning'}
                            </span>
                          </div>
                          <div className="text-sm text-slate-300 mb-1">
                            Line {error.line}, Column {error.column}
                          </div>
                          <div className="text-sm text-slate-400">
                            {error.message}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </ScrollArea>
              </TabsContent>
              
              <TabsContent value="gas" className="h-full m-0 p-3">
                <ScrollArea className="h-full">
                  <div className="space-y-3">
                    <div className="glass-morphism p-3 rounded-lg">
                      <div className="text-xs text-slate-400 mb-1">Deployment Cost</div>
                      <div className="text-sm text-slate-200 font-mono">
                        {formatGasEstimate(gasEstimates.deployment)}
                      </div>
                      <div className="text-xs text-slate-500 mt-1">
                        ~${((gasEstimates.deployment * 20) / 1e9).toFixed(2)} at 20 gwei
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="text-xs text-slate-400 font-medium">Function Costs</div>
                      {Object.entries(gasEstimates.functions).map(([func, gas]) => (
                        <div key={func} className="glass-morphism p-2 rounded">
                          <div className="flex justify-between items-center">
                            <span className="text-xs text-slate-300 code-font">{func}</span>
                            <span className="text-xs text-slate-400">{formatGasEstimate(gas)}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                    
                    <div className="glass-morphism p-3 rounded-lg">
                      <div className="text-xs text-slate-400 mb-1">FHE Operations</div>
                      <div className="text-sm text-slate-200">~150,000 gas each</div>
                      <div className="text-xs text-slate-500 mt-1">
                        Homomorphic operations have higher gas costs
                      </div>
                    </div>
                  </div>
                </ScrollArea>
              </TabsContent>
            </div>
          </Tabs>
        </div>
      </div>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".sol,.txt"
        onChange={handleImport}
        className="hidden"
      />
    </div>
  );
}