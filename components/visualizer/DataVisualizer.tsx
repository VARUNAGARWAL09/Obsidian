'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Eye, EyeOff, Lock, Unlock, ArrowRight, Zap, Shield } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

const encryptedData = [
  { name: 'Proposal 1', encrypted: 1543, decrypted: null },
  { name: 'Proposal 2', encrypted: 2156, decrypted: null },
  { name: 'Proposal 3', encrypted: 987, decrypted: null },
];

const revealedData = [
  { name: 'Proposal 1', encrypted: 1543, decrypted: 45 },
  { name: 'Proposal 2', encrypted: 2156, decrypted: 67 },
  { name: 'Proposal 3', encrypted: 987, decrypted: 23 },
];

const performanceData = [
  { operation: 'Encryption', time: 120, gas: 45000 },
  { operation: 'Addition', time: 80, gas: 32000 },
  { operation: 'Comparison', time: 95, gas: 38000 },
  { operation: 'Decryption', time: 150, gas: 52000 },
];

export function DataVisualizer() {
  const [showDecrypted, setShowDecrypted] = useState(false);
  const [selectedData, setSelectedData] = useState('votes');

  const currentData = showDecrypted ? revealedData : encryptedData;

  return (
    <div className="h-full space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-100">Encrypted Data Visualizer</h2>
          <p className="text-slate-400">Visualize encrypted state transitions and FHE operations</p>
        </div>
        <div className="flex items-center space-x-4">
          <Button
            variant={showDecrypted ? "default" : "outline"}
            onClick={() => setShowDecrypted(!showDecrypted)}
            className={showDecrypted ? "bg-gradient-to-r from-cyan-500 to-blue-500" : "border-cyan-500/50 text-cyan-400"}
          >
            {showDecrypted ? <Eye className="h-4 w-4 mr-2" /> : <EyeOff className="h-4 w-4 mr-2" />}
            {showDecrypted ? 'Hide Decrypted' : 'Reveal Data'}
          </Button>
        </div>
      </div>

      <Tabs value={selectedData} onValueChange={setSelectedData}>
        <TabsList className="bg-slate-800/50 border border-slate-700/50">
          <TabsTrigger value="votes" className="data-[state=active]:bg-cyan-500/20 data-[state=active]:text-cyan-400">
            Vote Distribution
          </TabsTrigger>
          <TabsTrigger value="performance" className="data-[state=active]:bg-cyan-500/20 data-[state=active]:text-cyan-400">
            FHE Performance
          </TabsTrigger>
          <TabsTrigger value="flow" className="data-[state=active]:bg-cyan-500/20 data-[state=active]:text-cyan-400">
            Encryption Flow
          </TabsTrigger>
        </TabsList>

        <TabsContent value="votes" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="glass-morphism border-slate-700">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  {showDecrypted ? <Unlock className="h-5 w-5 text-green-400" /> : <Lock className="h-5 w-5 text-cyan-400" />}
                  <span>Voting Results</span>
                </CardTitle>
                <CardDescription>
                  {showDecrypted ? 'Decrypted vote counts' : 'Encrypted vote data'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={currentData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis dataKey="name" stroke="#9CA3AF" />
                    <YAxis stroke="#9CA3AF" />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'rgba(15, 23, 42, 0.9)', 
                        border: '1px solid #475569',
                        borderRadius: '8px'
                      }} 
                    />
                    <Bar 
                      dataKey={showDecrypted ? "decrypted" : "encrypted"} 
                      fill={showDecrypted ? "#10B981" : "#06B6D4"} 
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="glass-morphism border-slate-700">
              <CardHeader>
                <CardTitle>Encryption Status</CardTitle>
                <CardDescription>Real-time FHE operation status</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {currentData.map((item, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-300">{item.name}</span>
                      <Badge variant={showDecrypted ? "default" : "secondary"} className={showDecrypted ? "bg-green-500/20 text-green-400" : "bg-cyan-500/20 text-cyan-400"}>
                        {showDecrypted ? 'Decrypted' : 'Encrypted'}
                      </Badge>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="flex-1 space-y-1">
                        <div className="text-xs text-slate-400">Encrypted Value</div>
                        <div className="code-font text-sm text-cyan-400">{item.encrypted}</div>
                      </div>
                      {showDecrypted && (
                        <>
                          <ArrowRight className="h-4 w-4 text-slate-500" />
                          <div className="flex-1 space-y-1">
                            <div className="text-xs text-slate-400">Decrypted Value</div>
                            <div className="code-font text-sm text-green-400">{item.decrypted}</div>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="performance" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="glass-morphism border-slate-700">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Zap className="h-5 w-5 text-yellow-400" />
                  <span>Operation Performance</span>
                </CardTitle>
                <CardDescription>FHE operation execution times</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={performanceData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis dataKey="operation" stroke="#9CA3AF" />
                    <YAxis stroke="#9CA3AF" />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'rgba(15, 23, 42, 0.9)', 
                        border: '1px solid #475569',
                        borderRadius: '8px'
                      }} 
                    />
                    <Bar dataKey="time" fill="#F59E0B" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="glass-morphism border-slate-700">
              <CardHeader>
                <CardTitle>Gas Consumption</CardTitle>
                <CardDescription>Estimated gas costs for FHE operations</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {performanceData.map((op, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-300">{op.operation}</span>
                      <span className="text-sm text-slate-400">{op.gas.toLocaleString()} gas</span>
                    </div>
                    <Progress value={(op.gas / 60000) * 100} className="h-2" />
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="flow" className="space-y-6">
          <Card className="glass-morphism border-slate-700">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Shield className="h-5 w-5 text-blue-400" />
                <span>FHE Encryption Flow</span>
              </CardTitle>
              <CardDescription>Visual representation of the encryption process</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between py-8">
                {[
                  { label: 'Plain Data', icon: '📝', color: 'text-slate-400' },
                  { label: 'Encryption', icon: '🔐', color: 'text-cyan-400' },
                  { label: 'FHE Operations', icon: '⚡', color: 'text-yellow-400' },
                  { label: 'Encrypted Result', icon: '🛡️', color: 'text-blue-400' },
                  { label: 'Decryption', icon: '🔓', color: 'text-green-400' }
                ].map((step, index) => (
                  <div key={index} className="flex flex-col items-center space-y-2">
                    <div className={`text-4xl ${step.color}`}>{step.icon}</div>
                    <div className="text-sm text-slate-300 text-center">{step.label}</div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}