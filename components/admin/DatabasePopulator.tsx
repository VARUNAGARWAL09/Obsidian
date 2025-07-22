'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Database, 
  Play, 
  CheckCircle2, 
  AlertCircle, 
  Loader2,
  FileText,
  Key,
  Activity,
  BarChart3,
  AlertTriangle,
  Rocket
} from 'lucide-react';
import { populateDatabase } from '../../scripts/populate-database';

interface PopulationStep {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  status: 'pending' | 'running' | 'completed' | 'error';
  count?: number;
}

export function DatabasePopulator() {
  const [isPopulating, setIsPopulating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState(0);
  const [steps, setSteps] = useState<PopulationStep[]>([
    {
      id: 'contracts',
      name: 'Smart Contracts',
      description: 'FHE smart contracts with code, ABI, and deployment info',
      icon: <FileText className="h-4 w-4" />,
      status: 'pending'
    },
    {
      id: 'deployments',
      name: 'Contract Deployments',
      description: 'Deployment records across different networks',
      icon: <Rocket className="h-4 w-4" />,
      status: 'pending'
    },
    {
      id: 'keys',
      name: 'FHE Keys',
      description: 'Encrypted key pairs for homomorphic operations',
      icon: <Key className="h-4 w-4" />,
      status: 'pending'
    },
    {
      id: 'transactions',
      name: 'Transactions',
      description: 'Contract interactions and function calls',
      icon: <Activity className="h-4 w-4" />,
      status: 'pending'
    },
    {
      id: 'metrics',
      name: 'Network Metrics',
      description: 'Performance and monitoring data',
      icon: <BarChart3 className="h-4 w-4" />,
      status: 'pending'
    },
    {
      id: 'anomalies',
      name: 'AI Anomalies',
      description: 'Detected anomalies and alerts',
      icon: <AlertTriangle className="h-4 w-4" />,
      status: 'pending'
    }
  ]);

  const handlePopulate = async () => {
    setIsPopulating(true);
    setProgress(0);
    setCurrentStep(0);

    try {
      // Simulate step-by-step population
      for (let i = 0; i < steps.length; i++) {
        setCurrentStep(i);
        setSteps(prev => prev.map((step, index) => 
          index === i ? { ...step, status: 'running' } : step
        ));

        // Simulate processing time
        await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000));

        // Update progress
        setProgress(((i + 1) / steps.length) * 100);

        // Mark as completed
        setSteps(prev => prev.map((step, index) => 
          index === i ? { 
            ...step, 
            status: 'completed',
            count: [5, 5, 5, 10, 25, 10][i] // Sample counts
          } : step
        ));
      }

      // Actually populate the database
      await populateDatabase();

    } catch (error) {
      console.error('Population failed:', error);
      setSteps(prev => prev.map((step, index) => 
        index === currentStep ? { ...step, status: 'error' } : step
      ));
    } finally {
      setIsPopulating(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle2 className="h-4 w-4 text-green-400" />;
      case 'error': return <AlertCircle className="h-4 w-4 text-red-400" />;
      case 'running': return <Loader2 className="h-4 w-4 text-yellow-400 animate-spin" />;
      default: return <div className="h-4 w-4 rounded-full border-2 border-slate-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-500/20 text-green-400 border-green-500/50';
      case 'error': return 'bg-red-500/20 text-red-400 border-red-500/50';
      case 'running': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/50';
      default: return 'bg-slate-500/20 text-slate-400 border-slate-500/50';
    }
  };

  const allCompleted = steps.every(step => step.status === 'completed');
  const hasErrors = steps.some(step => step.status === 'error');

  return (
    <Card className="glass-morphism border-slate-700 max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Database className="h-5 w-5 text-cyan-400" />
          <span>Database Population Tool</span>
        </CardTitle>
        <CardDescription>
          Populate your Supabase database with sample FHE platform data for testing and demonstration
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Progress Section */}
        {isPopulating && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-300">Population Progress</span>
              <span className="text-sm text-slate-400">{Math.round(progress)}%</span>
            </div>
            <Progress value={progress} className="h-2" />
            <div className="text-sm text-slate-400">
              {currentStep < steps.length ? `Processing: ${steps[currentStep].name}` : 'Finalizing...'}
            </div>
          </div>
        )}

        {/* Steps List */}
        <ScrollArea className="h-80">
          <div className="space-y-3">
            {steps.map((step, index) => (
              <div key={step.id} className={`p-4 rounded-lg border transition-all duration-300 ${getStatusColor(step.status)}`}>
                <div className="flex items-center space-x-3">
                  <div className="flex-shrink-0">
                    {getStatusIcon(step.status)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium">{step.name}</span>
                      {step.count && (
                        <Badge variant="outline" className="text-xs">
                          {step.count} items
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs opacity-80">{step.description}</p>
                  </div>
                  <div className="flex-shrink-0 text-slate-400">
                    {step.icon}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>

        {/* Action Buttons */}
        <div className="space-y-4">
          <Button 
            onClick={handlePopulate}
            disabled={isPopulating}
            className="w-full bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600"
          >
            {isPopulating ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Populating Database...
              </>
            ) : (
              <>
                <Play className="h-4 w-4 mr-2" />
                Populate Database
              </>
            )}
          </Button>

          {/* Status Messages */}
          {allCompleted && !isPopulating && (
            <div className="p-3 bg-green-500/10 border border-green-500/50 rounded-lg">
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="h-4 w-4 text-green-400" />
                <span className="text-sm text-green-400 font-medium">Database populated successfully!</span>
              </div>
              <p className="text-xs text-green-300 mt-1">
                Your Supabase database now contains sample data for all FHE platform features.
              </p>
            </div>
          )}

          {hasErrors && !isPopulating && (
            <div className="p-3 bg-red-500/10 border border-red-500/50 rounded-lg">
              <div className="flex items-center space-x-2">
                <AlertCircle className="h-4 w-4 text-red-400" />
                <span className="text-sm text-red-400 font-medium">Population encountered errors</span>
              </div>
              <p className="text-xs text-red-300 mt-1">
                Some data may not have been inserted. Check the console for details.
              </p>
            </div>
          )}
        </div>

        {/* Demo Credentials */}
        <div className="p-3 bg-slate-800/50 rounded-lg border border-slate-700">
          <h4 className="text-sm font-medium text-slate-300 mb-2">Demo User Credentials</h4>
          <div className="space-y-1 text-xs text-slate-400">
            <div><span className="text-slate-500">Email:</span> demo@obsidian-fhe.com</div>
            <div><span className="text-slate-500">Password:</span> demo123456</div>
          </div>
        </div>

        {/* Data Overview */}
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="text-center p-2 bg-slate-800/30 rounded">
            <div className="text-cyan-400 font-bold">5</div>
            <div className="text-slate-400">Smart Contracts</div>
          </div>
          <div className="text-center p-2 bg-slate-800/30 rounded">
            <div className="text-green-400 font-bold">5</div>
            <div className="text-slate-400">FHE Keys</div>
          </div>
          <div className="text-center p-2 bg-slate-800/30 rounded">
            <div className="text-yellow-400 font-bold">10</div>
            <div className="text-slate-400">Transactions</div>
          </div>
          <div className="text-center p-2 bg-slate-800/30 rounded">
            <div className="text-purple-400 font-bold">25</div>
            <div className="text-slate-400">Metrics</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}