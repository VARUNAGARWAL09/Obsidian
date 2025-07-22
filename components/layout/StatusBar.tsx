'use client';

import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Activity, Cpu, Database, Zap } from 'lucide-react';

export function StatusBar() {
  return (
    <div className="h-8 border-t border-slate-700/50 bg-slate-900/90 backdrop-blur-sm flex items-center justify-between px-6 text-xs">
      <div className="flex items-center space-x-6">
        <div className="flex items-center space-x-2">
          <Activity className="h-3 w-3 text-green-400" />
          <span className="text-slate-300">fhEVM Node: Running</span>
        </div>
        <div className="flex items-center space-x-2">
          <Cpu className="h-3 w-3 text-blue-400" />
          <span className="text-slate-300">CPU: 12%</span>
          <Progress value={12} className="w-16 h-1" />
        </div>
        <div className="flex items-center space-x-2">
          <Database className="h-3 w-3 text-purple-400" />
          <span className="text-slate-300">Memory: 2.1GB</span>
        </div>
      </div>
      
      <div className="flex items-center space-x-4">
        <Badge variant="outline" className="border-cyan-500/50 text-cyan-400">
          <Zap className="h-3 w-3 mr-1" />
          FHE Operations: 1,234
        </Badge>
        <span className="text-slate-400">Ready</span>
      </div>
    </div>
  );
}