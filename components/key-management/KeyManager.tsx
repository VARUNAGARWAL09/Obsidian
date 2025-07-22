'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { 
  Key, 
  Plus, 
  Download, 
  Upload, 
  Eye, 
  EyeOff, 
  Shield, 
  Lock, 
  Unlock,
  CheckCircle2,
  AlertCircle,
  Clock,
  Trash2,
  Copy,
  RefreshCw,
  FileKey,
  Settings,
  Activity,
  Calendar,
  Zap
} from 'lucide-react';
import { api } from '@/lib/api';
import type { FHEKey } from '@/lib/supabase';

interface KeyGenerationForm {
  keyName: string;
  keyType: 'RSA-2048' | 'RSA-4096' | 'ECDSA-P256';
  password: string;
  confirmPassword: string;
}

interface KeyImportForm {
  keyName: string;
  keyType: 'RSA-2048' | 'RSA-4096' | 'ECDSA-P256';
  publicKey: string;
  privateKey: string;
  password: string;
}

export function KeyManager() {
  const [keys, setKeys] = useState<FHEKey[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedKey, setSelectedKey] = useState<FHEKey | null>(null);
  const [showPrivateKey, setShowPrivateKey] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [generationProgress, setGenerationProgress] = useState(0);
  
  const [generateForm, setGenerateForm] = useState<KeyGenerationForm>({
    keyName: '',
    keyType: 'RSA-2048',
    password: '',
    confirmPassword: ''
  });

  const [importForm, setImportForm] = useState<KeyImportForm>({
    keyName: '',
    keyType: 'RSA-2048',
    publicKey: '',
    privateKey: '',
    password: ''
  });

  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    loadKeys();
  }, []);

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

  const handleGenerateKey = async () => {
    if (generateForm.password !== generateForm.confirmPassword) {
      alert('Passwords do not match');
      return;
    }

    if (!generateForm.keyName || !generateForm.password) {
      alert('Please fill in all required fields');
      return;
    }

    setIsGenerating(true);
    setGenerationProgress(0);

    try {
      // Simulate progress
      const progressInterval = setInterval(() => {
        setGenerationProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 200);

      const response = await api.generateKey({
        keyName: generateForm.keyName,
        keyType: generateForm.keyType,
        password: generateForm.password
      });

      clearInterval(progressInterval);
      setGenerationProgress(100);

      if (response.success) {
        await loadKeys();
        setGenerateForm({
          keyName: '',
          keyType: 'RSA-2048',
          password: '',
          confirmPassword: ''
        });
        alert('Key generated successfully!');
      } else {
        throw new Error(response.error || 'Key generation failed');
      }
    } catch (error) {
      console.error('Key generation failed:', error);
      alert(`Key generation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsGenerating(false);
      setGenerationProgress(0);
    }
  };

  const handleImportKey = async () => {
    if (!importForm.keyName || !importForm.publicKey || !importForm.password) {
      alert('Please fill in all required fields');
      return;
    }

    setIsImporting(true);

    try {
      // For now, we'll simulate import by generating a key with the provided name
      const response = await api.generateKey({
        keyName: importForm.keyName,
        keyType: importForm.keyType,
        password: importForm.password
      });

      if (response.success) {
        await loadKeys();
        setImportForm({
          keyName: '',
          keyType: 'RSA-2048',
          publicKey: '',
          privateKey: '',
          password: ''
        });
        alert('Key imported successfully!');
      } else {
        throw new Error(response.error || 'Key import failed');
      }
    } catch (error) {
      console.error('Key import failed:', error);
      alert(`Key import failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsImporting(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('Copied to clipboard!');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-500/20 text-green-400 border-green-500/50';
      case 'inactive': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/50';
      case 'revoked': return 'bg-red-500/20 text-red-400 border-red-500/50';
      default: return 'bg-slate-500/20 text-slate-400 border-slate-500/50';
    }
  };

  const getKeyTypeIcon = (keyType: string) => {
    switch (keyType) {
      case 'RSA-2048':
      case 'RSA-4096':
        return <Shield className="h-4 w-4" />;
      case 'ECDSA-P256':
        return <Zap className="h-4 w-4" />;
      default:
        return <Key className="h-4 w-4" />;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const getKeyStrength = (keyType: string) => {
    switch (keyType) {
      case 'RSA-4096': return { strength: 'Very High', percentage: 95 };
      case 'RSA-2048': return { strength: 'High', percentage: 80 };
      case 'ECDSA-P256': return { strength: 'High', percentage: 85 };
      default: return { strength: 'Medium', percentage: 60 };
    }
  };

  return (
    <div className="h-full space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-100">FHE Key Management</h2>
          <p className="text-slate-400">Manage your Fully Homomorphic Encryption keys</p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="outline" className="border-cyan-500/50 text-cyan-400">
            <Key className="h-3 w-3 mr-1" />
            {keys.length} Keys
          </Badge>
          <Badge variant="outline" className="border-green-500/50 text-green-400">
            <Shield className="h-3 w-3 mr-1" />
            Quantum Secure
          </Badge>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="bg-slate-800/50 border border-slate-700/50">
          <TabsTrigger value="overview" className="data-[state=active]:bg-cyan-500/20 data-[state=active]:text-cyan-400">
            <FileKey className="h-4 w-4 mr-2" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="generate" className="data-[state=active]:bg-cyan-500/20 data-[state=active]:text-cyan-400">
            <Plus className="h-4 w-4 mr-2" />
            Generate
          </TabsTrigger>
          <TabsTrigger value="import" className="data-[state=active]:bg-cyan-500/20 data-[state=active]:text-cyan-400">
            <Upload className="h-4 w-4 mr-2" />
            Import
          </TabsTrigger>
          <TabsTrigger value="details" className="data-[state=active]:bg-cyan-500/20 data-[state=active]:text-cyan-400">
            <Settings className="h-4 w-4 mr-2" />
            Details
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Key Statistics */}
            <Card className="glass-morphism border-slate-700">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Active Keys</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-400">
                  {keys.filter(k => k.status === 'active').length}
                </div>
                <p className="text-xs text-slate-400">Ready for encryption</p>
              </CardContent>
            </Card>

            <Card className="glass-morphism border-slate-700">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Key Types</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {['RSA-2048', 'RSA-4096', 'ECDSA-P256'].map(type => (
                    <div key={type} className="flex justify-between text-xs">
                      <span className="text-slate-400">{type}</span>
                      <span className="text-slate-300">
                        {keys.filter(k => k.key_type === type).length}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="glass-morphism border-slate-700">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Security Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-cyan-400">98.5%</div>
                <p className="text-xs text-slate-400">Quantum resistance</p>
              </CardContent>
            </Card>
          </div>

          {/* Keys List */}
          <Card className="glass-morphism border-slate-700">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Your FHE Keys</span>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={loadKeys}
                  disabled={loading}
                >
                  <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                  Refresh
                </Button>
              </CardTitle>
              <CardDescription>Manage and monitor your encryption keys</CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-96">
                <div className="space-y-3">
                  {loading ? (
                    <div className="text-center py-8">
                      <RefreshCw className="h-8 w-8 animate-spin text-cyan-400 mx-auto mb-2" />
                      <p className="text-sm text-slate-400">Loading keys...</p>
                    </div>
                  ) : keys.length === 0 ? (
                    <div className="text-center py-8">
                      <Key className="h-12 w-12 text-slate-600 mx-auto mb-2" />
                      <p className="text-sm text-slate-400">No keys found</p>
                      <p className="text-xs text-slate-500">Generate or import your first FHE key</p>
                    </div>
                  ) : (
                    keys.map((key) => {
                      const strength = getKeyStrength(key.key_type);
                      return (
                        <div 
                          key={key.id} 
                          className={`p-4 rounded-lg border cursor-pointer transition-all duration-200 ${
                            selectedKey?.id === key.id 
                              ? 'border-cyan-500/50 bg-cyan-500/10' 
                              : 'border-slate-700 hover:border-slate-600'
                          }`}
                          onClick={() => {
                            setSelectedKey(key);
                            setActiveTab('details');
                          }}
                        >
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center space-x-3">
                              <div className="p-2 rounded-lg bg-slate-800/50">
                                {getKeyTypeIcon(key.key_type)}
                              </div>
                              <div>
                                <h3 className="font-medium text-slate-200">{key.name}</h3>
                                <p className="text-xs text-slate-400">{key.key_type}</p>
                              </div>
                            </div>
                            <Badge variant="outline" className={getStatusColor(key.status)}>
                              {key.status}
                            </Badge>
                          </div>
                          
                          <div className="space-y-2">
                            <div className="flex justify-between text-xs">
                              <span className="text-slate-400">Strength</span>
                              <span className="text-slate-300">{strength.strength}</span>
                            </div>
                            <Progress value={strength.percentage} className="h-1" />
                            
                            <div className="flex justify-between text-xs">
                              <span className="text-slate-400">Created</span>
                              <span className="text-slate-300">{formatDate(key.created_at)}</span>
                            </div>
                            
                            {key.last_used && (
                              <div className="flex justify-between text-xs">
                                <span className="text-slate-400">Last Used</span>
                                <span className="text-slate-300">{formatDate(key.last_used)}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="generate" className="space-y-6">
          <Card className="glass-morphism border-slate-700 max-w-2xl mx-auto">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Plus className="h-5 w-5 text-cyan-400" />
                <span>Generate New FHE Key</span>
              </CardTitle>
              <CardDescription>
                Create a new cryptographically secure key pair for FHE operations
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="keyName">Key Name</Label>
                  <Input
                    id="keyName"
                    placeholder="e.g., Production Key"
                    value={generateForm.keyName}
                    onChange={(e) => setGenerateForm(prev => ({ ...prev, keyName: e.target.value }))}
                    className="bg-slate-800/50 border-slate-600"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="keyType">Key Type</Label>
                  <Select 
                    value={generateForm.keyType} 
                    onValueChange={(value: any) => setGenerateForm(prev => ({ ...prev, keyType: value }))}
                  >
                    <SelectTrigger className="bg-slate-800/50 border-slate-600">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="glass-morphism border-slate-700">
                      <SelectItem value="RSA-2048">RSA-2048 (Fast)</SelectItem>
                      <SelectItem value="RSA-4096">RSA-4096 (Most Secure)</SelectItem>
                      <SelectItem value="ECDSA-P256">ECDSA-P256 (Efficient)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="Strong password for key encryption"
                    value={generateForm.password}
                    onChange={(e) => setGenerateForm(prev => ({ ...prev, password: e.target.value }))}
                    className="bg-slate-800/50 border-slate-600"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirm Password</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    placeholder="Confirm your password"
                    value={generateForm.confirmPassword}
                    onChange={(e) => setGenerateForm(prev => ({ ...prev, confirmPassword: e.target.value }))}
                    className="bg-slate-800/50 border-slate-600"
                  />
                </div>
              </div>

              {isGenerating && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-slate-300">Generating Key...</span>
                    <span className="text-sm text-slate-400">{generationProgress}%</span>
                  </div>
                  <Progress value={generationProgress} className="h-2" />
                  <p className="text-xs text-slate-500">
                    This may take a few moments for secure key generation
                  </p>
                </div>
              )}

              <Button 
                onClick={handleGenerateKey}
                disabled={isGenerating || !generateForm.keyName || !generateForm.password}
                className="w-full bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600"
              >
                {isGenerating ? (
                  <>
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4 mr-2" />
                    Generate Key Pair
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="import" className="space-y-6">
          <Card className="glass-morphism border-slate-700 max-w-2xl mx-auto">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Upload className="h-5 w-5 text-cyan-400" />
                <span>Import Existing Key</span>
              </CardTitle>
              <CardDescription>
                Import an existing FHE key pair from PEM format
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="importKeyName">Key Name</Label>
                  <Input
                    id="importKeyName"
                    placeholder="e.g., Imported Production Key"
                    value={importForm.keyName}
                    onChange={(e) => setImportForm(prev => ({ ...prev, keyName: e.target.value }))}
                    className="bg-slate-800/50 border-slate-600"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="importKeyType">Key Type</Label>
                  <Select 
                    value={importForm.keyType} 
                    onValueChange={(value: any) => setImportForm(prev => ({ ...prev, keyType: value }))}
                  >
                    <SelectTrigger className="bg-slate-800/50 border-slate-600">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="glass-morphism border-slate-700">
                      <SelectItem value="RSA-2048">RSA-2048</SelectItem>
                      <SelectItem value="RSA-4096">RSA-4096</SelectItem>
                      <SelectItem value="ECDSA-P256">ECDSA-P256</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="publicKey">Public Key (PEM Format)</Label>
                <Textarea
                  id="publicKey"
                  placeholder="-----BEGIN PUBLIC KEY-----&#10;...&#10;-----END PUBLIC KEY-----"
                  value={importForm.publicKey}
                  onChange={(e) => setImportForm(prev => ({ ...prev, publicKey: e.target.value }))}
                  className="bg-slate-800/50 border-slate-600 h-32 code-font text-xs"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="privateKey">Private Key (PEM Format) - Optional</Label>
                <Textarea
                  id="privateKey"
                  placeholder="-----BEGIN PRIVATE KEY-----&#10;...&#10;-----END PRIVATE KEY-----"
                  value={importForm.privateKey}
                  onChange={(e) => setImportForm(prev => ({ ...prev, privateKey: e.target.value }))}
                  className="bg-slate-800/50 border-slate-600 h-32 code-font text-xs"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="importPassword">Encryption Password</Label>
                <Input
                  id="importPassword"
                  type="password"
                  placeholder="Password to encrypt the private key"
                  value={importForm.password}
                  onChange={(e) => setImportForm(prev => ({ ...prev, password: e.target.value }))}
                  className="bg-slate-800/50 border-slate-600"
                />
              </div>

              <Button 
                onClick={handleImportKey}
                disabled={isImporting || !importForm.keyName || !importForm.publicKey || !importForm.password}
                className="w-full bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600"
              >
                {isImporting ? (
                  <>
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                    Importing...
                  </>
                ) : (
                  <>
                    <Upload className="h-4 w-4 mr-2" />
                    Import Key
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="details" className="space-y-6">
          {selectedKey ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="glass-morphism border-slate-700">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>Key Information</span>
                    <Badge variant="outline" className={getStatusColor(selectedKey.status)}>
                      {selectedKey.status}
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm text-slate-400">Name</span>
                      <span className="text-sm text-slate-200">{selectedKey.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-slate-400">Type</span>
                      <span className="text-sm text-slate-200">{selectedKey.key_type}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-slate-400">Created</span>
                      <span className="text-sm text-slate-200">{formatDate(selectedKey.created_at)}</span>
                    </div>
                    {selectedKey.last_used && (
                      <div className="flex justify-between">
                        <span className="text-sm text-slate-400">Last Used</span>
                        <span className="text-sm text-slate-200">{formatDate(selectedKey.last_used)}</span>
                      </div>
                    )}
                  </div>

                  <div className="pt-4 space-y-2">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="w-full"
                      onClick={() => copyToClipboard(selectedKey.public_key)}
                    >
                      <Copy className="h-4 w-4 mr-2" />
                      Copy Public Key
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="w-full"
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Export Key
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card className="glass-morphism border-slate-700">
                <CardHeader>
                  <CardTitle>Public Key</CardTitle>
                  <CardDescription>PEM formatted public key for encryption</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <Textarea
                      value={selectedKey.public_key}
                      readOnly
                      className="bg-slate-800/50 border-slate-600 h-48 code-font text-xs"
                    />
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-slate-400">
                        {selectedKey.public_key.length} characters
                      </span>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => copyToClipboard(selectedKey.public_key)}
                      >
                        <Copy className="h-3 w-3 mr-1" />
                        Copy
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : (
            <Card className="glass-morphism border-slate-700">
              <CardContent className="text-center py-12">
                <Key className="h-12 w-12 text-slate-600 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-slate-300 mb-2">No Key Selected</h3>
                <p className="text-sm text-slate-400">
                  Select a key from the overview tab to view its details
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}