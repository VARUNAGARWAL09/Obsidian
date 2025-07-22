'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { 
  FileText, 
  FolderOpen, 
  Key, 
  Activity, 
  TestTube, 
  Database,
  Lock,
  Eye,
  EyeOff,
  Plus,
  ChevronRight,
  ChevronDown,
  Cloud,
  Save,
  Code
} from 'lucide-react';
import { api } from '@/lib/api';
import type { Contract, FHEKey } from '@/lib/supabase';

interface FileItem {
  name: string;
  type: 'file' | 'folder';
  encrypted?: boolean;
  children?: FileItem[];
  id?: string;
  status?: string;
  contract?: Contract;
}

export function Sidebar() {
  const [activeTab, setActiveTab] = useState('files');
  const [expandedFolders, setExpandedFolders] = useState<string[]>(['contracts']);
  const [showEncrypted, setShowEncrypted] = useState(true);
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [keys, setKeys] = useState<FHEKey[]>([]);
  const [loading, setLoading] = useState(false);

  // Load data from Supabase
  useEffect(() => {
    if (activeTab === 'files') {
      loadContracts();
    } else if (activeTab === 'keys') {
      loadKeys();
    }
  }, [activeTab]);

  const loadContracts = async () => {
    setLoading(true);
    try {
      const response = await api.getContracts();
      if (response.success && response.result) {
        setContracts(response.result);
      }
    } catch (error) {
      console.error('Failed to load contracts:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadKeys = async () => {
    setLoading(true);
    try {
      const response = await api.listKeys();
      if (response.success && response.result) {
        setKeys(response.result);
      }
    } catch (error) {
      console.error('Failed to load keys:', error);
    } finally {
      setLoading(false);
    }
  };

  const saveCurrentContract = async () => {
    const contractCode = localStorage.getItem('fhe-contract-code');
    const contractName = localStorage.getItem('fhe-contract-filename')?.replace('.sol', '') || 'UntitledContract';
    
    if (contractCode) {
      try {
        const response = await api.saveContract({
          name: contractName,
          code: contractCode,
          network: 'fhevm-testnet',
          status: 'draft'
        });
        
        if (response.success) {
          loadContracts(); // Refresh the list
        }
      } catch (error) {
        console.error('Failed to save contract:', error);
      }
    }
  };

  const loadContractIntoEditor = (contract: Contract) => {
    // Load contract code into the editor
    localStorage.setItem('fhe-contract-code', contract.code);
    localStorage.setItem('fhe-contract-filename', `${contract.name}.sol`);
    
    // Trigger a custom event to notify the editor to reload
    window.dispatchEvent(new CustomEvent('contractLoaded', { 
      detail: { 
        code: contract.code, 
        name: `${contract.name}.sol` 
      } 
    }));
  };

  const toggleFolder = (name: string) => {
    setExpandedFolders(prev => 
      prev.includes(name) 
        ? prev.filter(f => f !== name)
        : [...prev, name]
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'deployed': return 'bg-green-500/20 text-green-400';
      case 'compiled': return 'bg-blue-500/20 text-blue-400';
      case 'draft': return 'bg-slate-500/20 text-slate-400';
      default: return 'bg-slate-500/20 text-slate-400';
    }
  };

  const renderFileTree = (items: FileItem[], level = 0) => {
    return items.map((item) => (
      <div key={item.name} style={{ marginLeft: `${level * 16}px` }}>
        <div 
          className="flex items-center justify-between py-1 px-2 hover:bg-slate-800/50 rounded cursor-pointer group"
          onClick={() => {
            if (item.type === 'folder') {
              toggleFolder(item.name);
            } else if (item.contract) {
              loadContractIntoEditor(item.contract);
            }
          }}
        >
          <div className="flex items-center space-x-2 flex-1">
            {item.type === 'folder' ? (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-4 w-4 p-0"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleFolder(item.name);
                  }}
                >
                  {expandedFolders.includes(item.name) ? 
                    <ChevronDown className="h-3 w-3" /> : 
                    <ChevronRight className="h-3 w-3" />
                  }
                </Button>
                <FolderOpen className="h-4 w-4 text-cyan-400" />
              </>
            ) : (
              <>
                <div className="w-4" />
                <FileText className="h-4 w-4 text-slate-400" />
              </>
            )}
            <span className="text-sm text-slate-300 hover:text-cyan-400 transition-colors">
              {item.name}
            </span>
          </div>
          <div className="flex items-center space-x-1">
            {item.status && (
              <Badge variant="outline" className={`text-xs ${getStatusColor(item.status)}`}>
                {item.status}
              </Badge>
            )}
            {item.encrypted && (
              <Lock className="h-3 w-3 text-cyan-400 opacity-0 group-hover:opacity-100 transition-opacity" />
            )}
            {item.contract && (
              <Code className="h-3 w-3 text-blue-400 opacity-0 group-hover:opacity-100 transition-opacity" />
            )}
          </div>
        </div>
        {item.type === 'folder' && expandedFolders.includes(item.name) && item.children && (
          <div>
            {renderFileTree(item.children, level + 1)}
          </div>
        )}
      </div>
    ));
  };

  // Convert contracts to file tree structure
  const contractFiles: FileItem[] = contracts.map(contract => ({
    name: `${contract.name}.sol`,
    type: 'file' as const,
    encrypted: true,
    id: contract.id,
    status: contract.status,
    contract: contract
  }));

  const fileStructure: FileItem[] = [
    {
      name: 'contracts',
      type: 'folder',
      children: contractFiles
    },
    {
      name: 'tests',
      type: 'folder',
      children: [
        { name: 'voting.test.js', type: 'file' },
        { name: 'auction.test.js', type: 'file' },
      ]
    },
    {
      name: 'keys',
      type: 'folder',
      children: keys.map(key => ({
        name: `${key.name}.key`,
        type: 'file' as const,
        id: key.id
      }))
    }
  ];

  return (
    <div className="w-80 border-r border-slate-700/50 bg-slate-900/50 backdrop-blur-sm flex flex-col">
      {/* Tab Navigation */}
      <div className="p-4 border-b border-slate-700/50">
        <div className="flex space-x-1 bg-slate-800/50 rounded-lg p-1">
          {[
            { id: 'files', label: 'Files', icon: FileText },
            { id: 'keys', label: 'Keys', icon: Key },
            { id: 'activity', label: 'Activity', icon: Activity }
          ].map(({ id, label, icon: Icon }) => (
            <Button
              key={id}
              variant={activeTab === id ? 'default' : 'ghost'}
              size="sm"
              className={`flex-1 ${activeTab === id ? 'bg-cyan-500/20 text-cyan-400' : 'text-slate-400'}`}
              onClick={() => setActiveTab(id)}
            >
              <Icon className="h-4 w-4 mr-2" />
              {label}
            </Button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <ScrollArea className="flex-1 p-4">
        {activeTab === 'files' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium text-slate-300">Project Files</h3>
              <div className="flex space-x-1">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 w-6 p-0"
                  onClick={() => setShowEncrypted(!showEncrypted)}
                >
                  {showEncrypted ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="h-6 w-6 p-0"
                  onClick={saveCurrentContract}
                  title="Save current contract to Supabase"
                >
                  <Save className="h-3 w-3" />
                </Button>
                <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                  <Plus className="h-3 w-3" />
                </Button>
              </div>
            </div>
            
            {loading ? (
              <div className="text-sm text-slate-400">Loading contracts...</div>
            ) : (
              <div className="space-y-1">
                {renderFileTree(fileStructure)}
              </div>
            )}
            
            <div className="flex items-center space-x-2 text-xs text-slate-500">
              <Cloud className="h-3 w-3" />
              <span>Synced with Supabase ({contracts.length} contracts)</span>
            </div>
          </div>
        )}

        {activeTab === 'keys' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium text-slate-300">FHE Key Management</h3>
              <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                <Plus className="h-3 w-3" />
              </Button>
            </div>
            
            {loading ? (
              <div className="text-sm text-slate-400">Loading keys...</div>
            ) : (
              <div className="space-y-3">
                {keys.map((key) => (
                  <div key={key.id} className="p-3 glass-morphism rounded-lg space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-slate-300">{key.name}</span>
                      <Badge 
                        variant={key.status === 'active' ? 'default' : 'secondary'}
                        className={key.status === 'active' ? 'bg-green-500/20 text-green-400' : ''}
                      >
                        {key.status}
                      </Badge>
                    </div>
                    <div className="text-xs text-slate-400">{key.key_type}</div>
                    <div className="text-xs text-slate-500">
                      Created: {new Date(key.created_at).toLocaleDateString()}
                    </div>
                  </div>
                ))}
                
                {keys.length === 0 && (
                  <div className="text-sm text-slate-400 text-center py-4">
                    No FHE keys found. Generate your first key to get started.
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {activeTab === 'activity' && (
          <div className="space-y-4">
            <h3 className="text-sm font-medium text-slate-300">Recent Activity</h3>
            <div className="space-y-3">
              {[
                { action: 'Contract Saved', contract: 'PrivateVoting.sol', time: '2 min ago', type: 'save' },
                { action: 'Key Generated', contract: 'Development Key', time: '5 min ago', type: 'key' },
                { action: 'Contract Deployed', contract: 'SecretBallot.sol', time: '10 min ago', type: 'deploy' }
              ].map((activity, index) => (
                <div key={index} className="p-3 glass-morphism rounded-lg space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-slate-300">{activity.action}</span>
                    <span className="text-xs text-slate-400">{activity.time}</span>
                  </div>
                  <div className="text-xs text-slate-400">{activity.contract}</div>
                  <div className="flex items-center space-x-1">
                    <Database className="h-3 w-3 text-cyan-400" />
                    <span className="text-xs text-cyan-400">Synced</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </ScrollArea>
    </div>
  );
}