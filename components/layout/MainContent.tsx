'use client';

import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CodeEditor } from '@/components/editor/CodeEditor';
import { DataVisualizer } from '@/components/visualizer/DataVisualizer';
import { NetworkDashboard } from '@/components/dashboard/NetworkDashboard';
import { TransactionSandbox } from '@/components/sandbox/TransactionSandbox';
import { KeyManager } from '@/components/key-management/KeyManager';
import { AIAssistant } from '@/components/editor/AIAssistant';
import { Code, BarChart3, Network, TestTube, Key, Bot } from 'lucide-react';

export function MainContent() {
  const [activeTab, setActiveTab] = useState('editor');

  return (
    <div className="flex-1 flex flex-col">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
        <div className="border-b border-slate-700/50 bg-slate-900/30 backdrop-blur-sm px-6 py-3">
          <TabsList className="bg-slate-800/50 border border-slate-700/50">
            <TabsTrigger value="editor" className="data-[state=active]:bg-cyan-500/20 data-[state=active]:text-cyan-400">
              <Code className="h-4 w-4 mr-2" />
              Code Editor
            </TabsTrigger>
            <TabsTrigger value="visualizer" className="data-[state=active]:bg-cyan-500/20 data-[state=active]:text-cyan-400">
              <BarChart3 className="h-4 w-4 mr-2" />
              Data Visualizer
            </TabsTrigger>
            <TabsTrigger value="dashboard" className="data-[state=active]:bg-cyan-500/20 data-[state=active]:text-cyan-400">
              <Network className="h-4 w-4 mr-2" />
              Network Dashboard
            </TabsTrigger>
            <TabsTrigger value="sandbox" className="data-[state=active]:bg-cyan-500/20 data-[state=active]:text-cyan-400">
              <TestTube className="h-4 w-4 mr-2" />
              Transaction Sandbox
            </TabsTrigger>
            <TabsTrigger value="keys" className="data-[state=active]:bg-cyan-500/20 data-[state=active]:text-cyan-400">
              <Key className="h-4 w-4 mr-2" />
              Key Management
            </TabsTrigger>
            <TabsTrigger value="ai-assistant" className="data-[state=active]:bg-cyan-500/20 data-[state=active]:text-cyan-400">
              <Bot className="h-4 w-4 mr-2" />
              AI Assistant
            </TabsTrigger>
          </TabsList>
        </div>

        <div className="flex-1 overflow-hidden">
          <TabsContent value="editor" className="h-full m-0 p-0">
            <CodeEditor />
          </TabsContent>
          <TabsContent value="visualizer" className="h-full m-0 p-6">
            <DataVisualizer />
          </TabsContent>
          <TabsContent value="dashboard" className="h-full m-0 p-6">
            <NetworkDashboard />
          </TabsContent>
          <TabsContent value="sandbox" className="h-full m-0 p-6">
            <TransactionSandbox />
          </TabsContent>
          <TabsContent value="keys" className="h-full m-0 p-6">
            <KeyManager />
          </TabsContent>
          <TabsContent value="ai-assistant" className="h-full m-0 p-6">
            <AIAssistant />
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}