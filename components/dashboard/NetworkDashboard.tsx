'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Label } from '@/components/ui/label';
import { 
  Activity, 
  Cpu, 
  Database, 
  Network, 
  Zap, 
  Clock, 
  TrendingUp,
  Server,
  Shield,
  Users,
  Lock,
  FileText,
  Key,
  AlertTriangle,
  CheckCircle,
  Wifi,
  HardDrive,
  Brain,
  TrendingDown,
  Eye,
  Lightbulb,
  Target,
  BarChart3,
  Cloud,
  Calendar,
  Filter,
  RefreshCw,
  History,
  Bot,
  Loader2
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Area, AreaChart } from 'recharts';
import { api } from '@/lib/api';
import { aiService } from '@/lib/ai-service';
import { isSupabaseConfigured } from '@/lib/supabase';
import type { NetworkMetric, Anomaly } from '@/lib/supabase';

const networkData = [
  { time: '12:00', transactions: 45, encryption: 32, decryption: 13, throughput: 156 },
  { time: '12:15', transactions: 52, encryption: 38, decryption: 14, throughput: 189 },
  { time: '12:30', transactions: 48, encryption: 35, decryption: 13, throughput: 167 },
  { time: '12:45', transactions: 61, encryption: 42, decryption: 19, throughput: 203 },
  { time: '13:00', transactions: 55, encryption: 39, decryption: 16, throughput: 178 },
  { time: '13:15', transactions: 67, encryption: 48, decryption: 19, throughput: 234 },
];

const operationTypes = [
  { name: 'Encryption', value: 45, color: '#06B6D4' },
  { name: 'Addition', value: 25, color: '#10B981' },
  { name: 'Comparison', value: 20, color: '#F59E0B' },
  { name: 'Decryption', value: 10, color: '#EF4444' },
];

const homomorphicThroughputData = [
  { operation: 'eadd', throughput: 1250, efficiency: 94 },
  { operation: 'emul', throughput: 890, efficiency: 87 },
  { operation: 'ecmux', throughput: 670, efficiency: 91 },
  { operation: 'ebool', throughput: 1450, efficiency: 96 },
  { operation: 'ecompare', throughput: 780, efficiency: 89 },
];

const securityMetrics = [
  { metric: 'Encryption Strength', value: 98, max: 100 },
  { metric: 'Key Security', value: 95, max: 100 },
  { metric: 'Network Integrity', value: 92, max: 100 },
  { metric: 'Data Privacy', value: 99, max: 100 },
  { metric: 'Access Control', value: 88, max: 100 },
];

const nodeTopology = [
  { id: 1, name: 'Primary Node', status: 'active', load: 67, x: 50, y: 30 },
  { id: 2, name: 'Validator A', status: 'active', load: 45, x: 20, y: 60 },
  { id: 3, name: 'Validator B', status: 'active', load: 78, x: 80, y: 60 },
  { id: 4, name: 'Backup Node', status: 'standby', load: 12, x: 50, y: 90 },
];

// AI Anomaly Detection Types
interface HistoricalData {
  timestamp: number;
  networkLatency: number;
  cpuUsage: number;
  memoryUsage: number;
  homomorphicThroughput: number;
  securityScore: number;
  fheOperations: number;
}

interface AIInsight {
  id: string;
  category: 'performance' | 'security' | 'prediction';
  title: string;
  description: string;
  confidence: number;
  impact: 'high' | 'medium' | 'low';
  recommendation?: string;
}

export function NetworkDashboard() {
  const [realTimeData, setRealTimeData] = useState({
    activeNodes: 4,
    totalTransactions: 1234,
    fheOperations: 8562,
    networkLatency: 45,
    cpuUsage: 23,
    memoryUsage: 67,
    diskUsage: 34,
    encryptedDataVolume: 2.4, // TB
    homomorphicThroughput: 1250, // ops/sec
    securityScore: 96,
    keyRotationStatus: 'Last rotation: 2h ago',
    quantumResistance: 99.7,
    networkUptime: 99.98
  });

  // Historical data and anomalies state
  const [historicalMetrics, setHistoricalMetrics] = useState<NetworkMetric[]>([]);
  const [historicalAnomalies, setHistoricalAnomalies] = useState<Anomaly[]>([]);
  const [anomalies, setAnomalies] = useState<Anomaly[]>([]);
  const [aiInsights, setAiInsights] = useState<AIInsight[]>([]);
  const [aiMonitoringActive, setAiMonitoringActive] = useState(true);
  const [supabaseConnected, setSupabaseConnected] = useState(false);
  
  // Historical view controls
  const [selectedTimeRange, setSelectedTimeRange] = useState<'1h' | '24h' | '7d' | '30d'>('24h');
  const [selectedMetrics, setSelectedMetrics] = useState<string[]>(['cpu_usage', 'memory_usage', 'network_latency', 'fhe_throughput']);
  const [activeTab, setActiveTab] = useState('realtime');
  const [loading, setLoading] = useState(false);
  const [anomalyExplanations, setAnomalyExplanations] = useState<Record<string, string>>({});
  const [loadingExplanations, setLoadingExplanations] = useState<Record<string, boolean>>({});

  // Anomaly Detection Thresholds
  const thresholds = {
    networkLatency: { warning: 100, critical: 200 },
    cpuUsage: { warning: 80, critical: 95 },
    memoryUsage: { warning: 85, critical: 95 },
    homomorphicThroughput: { warning: 800, critical: 600 },
    securityScore: { warning: 90, critical: 85 },
    fheOperations: { spike: 15000, drop: 5000 }
  };

  // Check Supabase connection
  useEffect(() => {
    checkSupabaseConnection();
  }, []);

  const checkSupabaseConnection = async () => {
    try {
      const response = await api.healthCheck();
      setSupabaseConnected(response.success);
    } catch (error) {
      setSupabaseConnected(false);
    }
  };

  // Load historical data
  const loadHistoricalData = async () => {
    setLoading(true);
    try {
      const [metricsResponse, anomaliesResponse] = await Promise.all([
        api.getHistoricalMetrics({ 
          timeRange: selectedTimeRange,
          metricTypes: selectedMetrics.length > 0 ? selectedMetrics : undefined,
          network: 'fhevm-testnet'
        }),
        api.getHistoricalAnomalies({ 
          timeRange: selectedTimeRange,
          network: 'fhevm-testnet'
        })
      ]);

      if (metricsResponse.success && metricsResponse.result) {
        setHistoricalMetrics(metricsResponse.result);
      }

      if (anomaliesResponse.success && anomaliesResponse.result) {
        setHistoricalAnomalies(anomaliesResponse.result);
      }
    } catch (error) {
      console.error('Failed to load historical data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Load historical data when tab changes or filters change
  useEffect(() => {
    if (activeTab === 'historical') {
      loadHistoricalData();
    }
  }, [activeTab, selectedTimeRange, selectedMetrics]);

  // Store metrics in Supabase (no auth required)
  const storeMetrics = async (data: typeof realTimeData) => {
    if (!supabaseConnected) return;

    try {
      const metrics = [
        { metric_type: 'cpu_usage', value: data.cpuUsage, network: 'fhevm-testnet' },
        { metric_type: 'memory_usage', value: data.memoryUsage, network: 'fhevm-testnet' },
        { metric_type: 'network_latency', value: data.networkLatency, network: 'fhevm-testnet' },
        { metric_type: 'fhe_throughput', value: data.homomorphicThroughput, network: 'fhevm-testnet' },
        { metric_type: 'security_score', value: data.securityScore, network: 'fhevm-testnet' }
      ];

      // Note: This would normally use supabase.from('network_metrics').insert(metrics)
      // but we're keeping the existing mock behavior for now
    } catch (error) {
      console.error('Failed to store metrics:', error);
    }
  };

  // AI Anomaly Detection Logic
  const detectAnomalies = (currentData: typeof realTimeData, history: HistoricalData[]) => {
    const newAnomalies: Anomaly[] = [];
    const timestamp = new Date().toLocaleTimeString();

    // Threshold-based Detection
    if (currentData.networkLatency > thresholds.networkLatency.critical) {
      newAnomalies.push({
        id: `latency-critical-${Date.now()}`,
        type: 'spike',
        severity: 'critical',
        metric: 'Network Latency',
        description: `Critical latency spike detected: ${currentData.networkLatency}ms`,
        confidence: 95,
        network: 'fhevm-testnet',
        detected_at: new Date().toISOString(),
        value: currentData.networkLatency,
        threshold: thresholds.networkLatency.critical
      });
    } else if (currentData.networkLatency > thresholds.networkLatency.warning) {
      newAnomalies.push({
        id: `latency-high-${Date.now()}`,
        type: 'spike',
        severity: 'high',
        metric: 'Network Latency',
        description: `High latency detected: ${currentData.networkLatency}ms`,
        confidence: 85,
        network: 'fhevm-testnet',
        detected_at: new Date().toISOString(),
        value: currentData.networkLatency,
        threshold: thresholds.networkLatency.warning
      });
    }

    // CPU Usage Anomalies
    if (currentData.cpuUsage > thresholds.cpuUsage.critical) {
      newAnomalies.push({
        id: `cpu-critical-${Date.now()}`,
        type: 'spike',
        severity: 'critical',
        metric: 'CPU Usage',
        description: `Critical CPU usage: ${currentData.cpuUsage}%`,
        confidence: 98,
        network: 'fhevm-testnet',
        detected_at: new Date().toISOString(),
        value: currentData.cpuUsage,
        threshold: thresholds.cpuUsage.critical
      });
    } else if (currentData.cpuUsage > thresholds.cpuUsage.warning) {
      newAnomalies.push({
        id: `cpu-high-${Date.now()}`,
        type: 'spike',
        severity: 'high',
        metric: 'CPU Usage',
        description: `High CPU usage detected: ${currentData.cpuUsage}%`,
        confidence: 88,
        network: 'fhevm-testnet',
        detected_at: new Date().toISOString(),
        value: currentData.cpuUsage,
        threshold: thresholds.cpuUsage.warning
      });
    }

    return newAnomalies;
  };

  // Generate AI Insights
  const generateAIInsights = (currentData: typeof realTimeData, history: HistoricalData[], anomalies: Anomaly[]) => {
    const insights: AIInsight[] = [];

    // Performance Analysis
    if (currentData.cpuUsage > 70 && currentData.memoryUsage > 80) {
      insights.push({
        id: `perf-resource-${Date.now()}`,
        category: 'performance',
        title: 'Resource Optimization Needed',
        description: 'High CPU and memory usage detected. Consider scaling resources or optimizing FHE operations.',
        confidence: 88,
        impact: 'high',
        recommendation: 'Scale horizontally or optimize contract code'
      });
    }

    // Security Analysis
    if (currentData.securityScore < 95) {
      insights.push({
        id: `sec-score-${Date.now()}`,
        category: 'security',
        title: 'Security Score Below Optimal',
        description: 'Security metrics indicate potential vulnerabilities in the FHE implementation.',
        confidence: 82,
        impact: 'medium',
        recommendation: 'Review key management and encryption protocols'
      });
    }

    return insights;
  };

  const explainAnomaly = async (anomaly: Anomaly) => {
    if (loadingExplanations[anomaly.id]) return;
    
    setLoadingExplanations(prev => ({ ...prev, [anomaly.id]: true }));
    
    try {
      const result = await aiService.explainAnomaly({
        type: anomaly.type,
        severity: anomaly.severity,
        metric: anomaly.metric,
        description: anomaly.description,
        value: anomaly.value,
        threshold: anomaly.threshold,
        confidence: anomaly.confidence
      });
      
      if (result.success && result.explanation) {
        setAnomalyExplanations(prev => ({ 
          ...prev, 
          [anomaly.id]: result.explanation || 'No explanation available' 
        }));
      }
    } catch (error) {
      console.error('Failed to explain anomaly:', error);
    } finally {
      setLoadingExplanations(prev => ({ ...prev, [anomaly.id]: false }));
    }
  };

  // Real-time data simulation
  useEffect(() => {
    const interval = setInterval(() => {
      setRealTimeData(prev => {
        const newData = {
          ...prev,
          totalTransactions: prev.totalTransactions + Math.floor(Math.random() * 3),
          fheOperations: prev.fheOperations + Math.floor(Math.random() * 5),
          networkLatency: Math.max(20, Math.min(250, prev.networkLatency + (Math.random() - 0.5) * 15)),
          cpuUsage: Math.max(10, Math.min(98, prev.cpuUsage + (Math.random() - 0.5) * 8)),
          memoryUsage: Math.max(20, Math.min(98, prev.memoryUsage + (Math.random() - 0.5) * 5)),
          encryptedDataVolume: Math.max(1.0, prev.encryptedDataVolume + (Math.random() - 0.4) * 0.1),
          homomorphicThroughput: Math.max(500, Math.min(1600, prev.homomorphicThroughput + (Math.random() - 0.5) * 80)),
          securityScore: Math.max(80, Math.min(100, prev.securityScore + (Math.random() - 0.5) * 3)),
          quantumResistance: Math.max(95, Math.min(100, prev.quantumResistance + (Math.random() - 0.5) * 0.5)),
        };

        // Store metrics in Supabase (no auth required)
        storeMetrics(newData);

        // AI Anomaly Detection
        if (aiMonitoringActive) {
          const detectedAnomalies = detectAnomalies(newData, []);
          if (detectedAnomalies.length > 0) {
            setAnomalies(prev => [...detectedAnomalies, ...prev.slice(0, 19)]); // Keep last 20 anomalies
          }

          // Generate AI Insights
          const insights = generateAIInsights(newData, [], anomalies);
          if (insights.length > 0) {
            setAiInsights(prev => [...insights, ...prev.slice(0, 9)]); // Keep last 10 insights
          }
        }

        return newData;
      });
    }, 3000);

    return () => clearInterval(interval);
  }, [aiMonitoringActive, supabaseConnected, anomalies]);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'text-red-400 border-red-500/50 bg-red-500/10';
      case 'high': return 'text-orange-400 border-orange-500/50 bg-orange-500/10';
      case 'medium': return 'text-yellow-400 border-yellow-500/50 bg-yellow-500/10';
      case 'low': return 'text-blue-400 border-blue-500/50 bg-blue-500/10';
      default: return 'text-slate-400 border-slate-500/50 bg-slate-500/10';
    }
  };

  const getAnomalyIcon = (type: string) => {
    switch (type) {
      case 'spike': return <TrendingUp className="h-4 w-4" />;
      case 'drop': return <TrendingDown className="h-4 w-4" />;
      case 'trend': return <BarChart3 className="h-4 w-4" />;
      case 'pattern': return <Target className="h-4 w-4" />;
      default: return <AlertTriangle className="h-4 w-4" />;
    }
  };

  const getInsightIcon = (category: string) => {
    switch (category) {
      case 'performance': return <Zap className="h-4 w-4" />;
      case 'security': return <Shield className="h-4 w-4" />;
      case 'prediction': return <Eye className="h-4 w-4" />;
      default: return <Lightbulb className="h-4 w-4" />;
    }
  };

  // Process historical metrics for charts
  const processHistoricalMetrics = () => {
    const groupedData: { [key: string]: any } = {};
    
    historicalMetrics.forEach(metric => {
      const timeKey = new Date(metric.timestamp).toLocaleString();
      if (!groupedData[timeKey]) {
        groupedData[timeKey] = { time: timeKey };
      }
      groupedData[timeKey][metric.metric_type] = metric.value;
    });
    
    return Object.values(groupedData);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const metricTypeOptions = [
    { value: 'cpu_usage', label: 'CPU Usage' },
    { value: 'memory_usage', label: 'Memory Usage' },
    { value: 'network_latency', label: 'Network Latency' },
    { value: 'fhe_throughput', label: 'FHE Throughput' },
    { value: 'security_score', label: 'Security Score' }
  ];

  return (
    <div className="h-full space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-100">Network Dashboard</h2>
          <p className="text-slate-400">Real-time FHE network metrics and AI-powered monitoring</p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="outline" className="border-green-500/50 text-green-400">
            <Activity className="h-3 w-3 mr-1" />
            Online
          </Badge>
          <Badge variant="outline" className="border-cyan-500/50 text-cyan-400">
            <Shield className="h-3 w-3 mr-1" />
            Quantum Secure
          </Badge>
          <Badge variant="outline" className="border-purple-500/50 text-purple-400">
            <Brain className="h-3 w-3 mr-1" />
            AI Monitoring
          </Badge>
          <Badge variant="outline" className={`${supabaseConnected ? 'border-green-500/50 text-green-400' : 'border-red-500/50 text-red-400'}`}>
            <Cloud className="h-3 w-3 mr-1" />
            {isSupabaseConfigured ? (supabaseConnected ? 'Database' : 'Offline') : 'Mock'}
          </Badge>
          <Button 
            variant="outline" 
            className="border-cyan-500/50 text-cyan-400"
            onClick={() => setAiMonitoringActive(!aiMonitoringActive)}
          >
            <Brain className="h-4 w-4 mr-2" />
            {aiMonitoringActive ? 'Disable AI' : 'Enable AI'}
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="bg-slate-800/50 border border-slate-700/50">
          <TabsTrigger value="realtime" className="data-[state=active]:bg-cyan-500/20 data-[state=active]:text-cyan-400">
            <Activity className="h-4 w-4 mr-2" />
            Real-time
          </TabsTrigger>
          <TabsTrigger value="historical" className="data-[state=active]:bg-cyan-500/20 data-[state=active]:text-cyan-400">
            <History className="h-4 w-4 mr-2" />
            Historical
          </TabsTrigger>
          <TabsTrigger value="anomalies" className="data-[state=active]:bg-cyan-500/20 data-[state=active]:text-cyan-400">
            <AlertTriangle className="h-4 w-4 mr-2" />
            Anomaly Trends
          </TabsTrigger>
        </TabsList>

        <TabsContent value="realtime" className="space-y-6">
          {/* Enhanced Key Metrics Cards */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            <Card className="glass-morphism border-slate-700 cyber-glow">
              <CardContent className="p-4">
                <div className="flex items-center space-x-2">
                  <Server className="h-8 w-8 text-cyan-400" />
                  <div>
                    <p className="text-sm text-slate-400">Active Nodes</p>
                    <p className="text-2xl font-bold text-slate-100">{realTimeData.activeNodes}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="glass-morphism border-slate-700">
              <CardContent className="p-4">
                <div className="flex items-center space-x-2">
                  <Activity className="h-8 w-8 text-green-400" />
                  <div>
                    <p className="text-sm text-slate-400">Transactions</p>
                    <p className="text-2xl font-bold text-slate-100">{realTimeData.totalTransactions.toLocaleString()}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="glass-morphism border-slate-700">
              <CardContent className="p-4">
                <div className="flex items-center space-x-2">
                  <Zap className="h-8 w-8 text-yellow-400" />
                  <div>
                    <p className="text-sm text-slate-400">FHE Operations</p>
                    <p className="text-2xl font-bold text-slate-100">{realTimeData.fheOperations.toLocaleString()}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="glass-morphism border-slate-700">
              <CardContent className="p-4">
                <div className="flex items-center space-x-2">
                  <Clock className="h-8 w-8 text-blue-400" />
                  <div>
                    <p className="text-sm text-slate-400">Latency</p>
                    <p className="text-2xl font-bold text-slate-100">{Math.round(realTimeData.networkLatency)}ms</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="glass-morphism border-slate-700 relative">
              <CardContent className="p-4">
                <div className="flex items-center space-x-2">
                  <div className="relative">
                    <Database className="h-8 w-8 text-purple-400" />
                    <Lock className="h-3 w-3 text-cyan-400 absolute -top-1 -right-1" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-400">Encrypted Data</p>
                    <p className="text-2xl font-bold text-slate-100">{realTimeData.encryptedDataVolume.toFixed(1)}TB</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="glass-morphism border-slate-700">
              <CardContent className="p-4">
                <div className="flex items-center space-x-2">
                  <div className="relative">
                    <TrendingUp className="h-8 w-8 text-orange-400" />
                    <Zap className="h-3 w-3 text-yellow-400 absolute -top-1 -right-1" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-slate-400">HE Throughput</p>
                    <p className="text-xl font-bold text-slate-100 truncate">{realTimeData.homomorphicThroughput}</p>
                    <p className="text-xs text-slate-500">ops/sec</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* AI Anomaly Detection and Insights Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Anomaly Detection Card */}
            <Card className="glass-morphism border-slate-700 cyber-glow">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Brain className="h-5 w-5 text-purple-400" />
                  <span>AI Anomaly Detection</span>
                  <Badge variant="outline" className="border-purple-500/50 text-purple-400">
                    {anomalies.length} Active
                  </Badge>
                  {supabaseConnected && (
                    <Badge variant="outline" className="border-green-500/50 text-green-400">
                      <Cloud className="h-3 w-3 mr-1" />
                      Synced
                    </Badge>
                  )}
                </CardTitle>
                <CardDescription>Real-time anomaly detection with confidence scoring</CardDescription>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-64">
                  <div className="space-y-3">
                    {anomalies.length === 0 ? (
                      <div className="text-center py-8">
                        <CheckCircle className="h-12 w-12 text-green-400 mx-auto mb-2" />
                        <p className="text-sm text-slate-400">No anomalies detected</p>
                        <p className="text-xs text-slate-500">System operating normally</p>
                      </div>
                    ) : (
                      anomalies.map((anomaly) => (
                        <div key={anomaly.id} className={`p-3 rounded-lg border ${getSeverityColor(anomaly.severity)}`}>
                          <div className="flex items-start space-x-3">
                            <div className="mt-0.5">
                              {getAnomalyIcon(anomaly.type)}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between mb-1">
                                <span className="text-sm font-medium">{anomaly.metric}</span>
                                <Badge variant="outline" className="text-xs">
                                  {anomaly.confidence}% confidence
                                </Badge>
                              </div>
                              <p className="text-xs opacity-90 mb-1">{anomaly.description}</p>
                              <div className="flex items-center justify-between text-xs opacity-70">
                                <span>{formatDate(anomaly.detected_at)}</span>
                                <span className="capitalize">{anomaly.severity}</span>
                              </div>
                              
                              {/* AI Explanation */}
                              <div className="mt-3 pt-3 border-t border-slate-700/50">
                                {anomalyExplanations[anomaly.id] ? (
                                  <div className="p-2 bg-slate-800/30 rounded text-xs text-slate-300">
                                    <div className="flex items-center mb-1">
                                      <Bot className="h-3 w-3 text-purple-400 mr-1" />
                                      <span className="text-purple-400 font-medium">AI Analysis</span>
                                    </div>
                                    <p className="whitespace-pre-wrap">{anomalyExplanations[anomaly.id]}</p>
                                  </div>
                                ) : (
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => explainAnomaly(anomaly)}
                                    disabled={loadingExplanations[anomaly.id]}
                                    className="h-6 px-2 text-xs text-purple-400 hover:bg-purple-500/10"
                                  >
                                    {loadingExplanations[anomaly.id] ? (
                                      <>
                                        <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                                        Analyzing...
                                      </>
                                    ) : (
                                      <>
                                        <Bot className="h-3 w-3 mr-1" />
                                        Explain with AI
                                      </>
                                    )}
                                  </Button>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>

            {/* AI Insights Card */}
            <Card className="glass-morphism border-slate-700">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Lightbulb className="h-5 w-5 text-yellow-400" />
                  <span>AI Insights</span>
                </CardTitle>
                <CardDescription>Performance analysis and predictive insights</CardDescription>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-64">
                  <div className="space-y-3">
                    {aiInsights.length === 0 ? (
                      <div className="text-center py-8">
                        <Eye className="h-12 w-12 text-blue-400 mx-auto mb-2" />
                        <p className="text-sm text-slate-400">Analyzing system patterns</p>
                        <p className="text-xs text-slate-500">Insights will appear as data is collected</p>
                      </div>
                    ) : (
                      aiInsights.map((insight) => (
                        <div key={insight.id} className="p-3 glass-morphism rounded-lg">
                          <div className="flex items-start space-x-3">
                            <div className="mt-0.5 text-blue-400">
                              {getInsightIcon(insight.category)}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between mb-1">
                                <span className="text-sm font-medium text-slate-300">{insight.title}</span>
                                <Badge variant="outline" className="text-xs">
                                  {insight.confidence}%
                                </Badge>
                              </div>
                              <p className="text-xs text-slate-400 mb-2">{insight.description}</p>
                              {insight.recommendation && (
                                <div className="text-xs text-cyan-400 bg-cyan-500/10 rounded px-2 py-1">
                                  💡 {insight.recommendation}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Enhanced Network Activity Chart */}
            <Card className="glass-morphism border-slate-700">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <TrendingUp className="h-5 w-5 text-cyan-400" />
                  <span>Network Activity & Throughput</span>
                </CardTitle>
                <CardDescription>Real-time transaction and homomorphic operation metrics</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={networkData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis dataKey="time" stroke="#9CA3AF" />
                    <YAxis stroke="#9CA3AF" />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'rgba(15, 23, 42, 0.9)', 
                        border: '1px solid #475569',
                        borderRadius: '8px'
                      }} 
                    />
                    <Line type="monotone" dataKey="transactions" stroke="#06B6D4" strokeWidth={2} />
                    <Line type="monotone" dataKey="encryption" stroke="#10B981" strokeWidth={2} />
                    <Line type="monotone" dataKey="decryption" stroke="#F59E0B" strokeWidth={2} />
                    <Line type="monotone" dataKey="throughput" stroke="#EF4444" strokeWidth={2} strokeDasharray="5 5" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Homomorphic Operation Throughput */}
            <Card className="glass-morphism border-slate-700">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Zap className="h-5 w-5 text-yellow-400" />
                  <span>HE Operation Performance</span>
                </CardTitle>
                <CardDescription>Throughput by homomorphic operation type</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={homomorphicThroughputData}>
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
                    <Bar dataKey="throughput" fill="#06B6D4" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Operation Distribution */}
            <Card className="glass-morphism border-slate-700">
              <CardHeader>
                <CardTitle>FHE Operation Types</CardTitle>
                <CardDescription>Distribution of encryption operations</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={operationTypes}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {operationTypes.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'rgba(15, 23, 42, 0.9)', 
                        border: '1px solid #475569',
                        borderRadius: '8px'
                      }} 
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="grid grid-cols-2 gap-2 mt-4">
                  {operationTypes.map((type, index) => (
                    <div key={index} className="flex items-center space-x-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: type.color }} />
                      <span className="text-sm text-slate-300">{type.name}</span>
                      <span className="text-sm text-slate-400">{type.value}%</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Security & Key Management */}
            <Card className="glass-morphism border-slate-700 cyber-glow">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Shield className="h-5 w-5 text-green-400" />
                  <span>Security Status</span>
                </CardTitle>
                <CardDescription>FHE security metrics and key management</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center">
                  <div className="text-3xl font-bold neon-text text-green-400 mb-2">
                    {realTimeData.securityScore}
                  </div>
                  <div className="text-sm text-slate-400">Security Score</div>
                </div>
                
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Key className="h-4 w-4 text-cyan-400" />
                      <span className="text-sm text-slate-300">Key Status</span>
                    </div>
                    <CheckCircle className="h-4 w-4 text-green-400" />
                  </div>
                  
                  <div className="text-xs text-slate-400 break-words">
                    {realTimeData.keyRotationStatus}
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-slate-400">Quantum Resistance</span>
                      <span className="text-xs text-green-400">{realTimeData.quantumResistance.toFixed(1)}%</span>
                    </div>
                    <Progress value={realTimeData.quantumResistance} className="h-1" />
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-slate-400">Network Uptime</span>
                      <span className="text-xs text-green-400">{realTimeData.networkUptime}%</span>
                    </div>
                    <Progress value={realTimeData.networkUptime} className="h-1" />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Network Topology Visualization */}
            <Card className="glass-morphism border-slate-700">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Network className="h-5 w-5 text-blue-400" />
                  <span>Network Topology</span>
                </CardTitle>
                <CardDescription>FHE node network status</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="relative h-48 bg-slate-900/50 rounded-lg overflow-hidden">
                  {/* Animated background grid */}
                  <div className="absolute inset-0 opacity-20">
                    <svg width="100%" height="100%">
                      <defs>
                        <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#06B6D4" strokeWidth="0.5"/>
                        </pattern>
                      </defs>
                      <rect width="100%" height="100%" fill="url(#grid)" />
                    </svg>
                  </div>
                  
                  {/* Network nodes */}
                  {nodeTopology.map((node) => (
                    <div
                      key={node.id}
                      className="absolute transform -translate-x-1/2 -translate-y-1/2"
                      style={{ left: `${node.x}%`, top: `${node.y}%` }}
                    >
                      <div className={`w-4 h-4 rounded-full ${
                        node.status === 'active' ? 'bg-green-400 animate-pulse' : 'bg-yellow-400'
                      } shadow-lg`}>
                        <div className={`absolute inset-0 rounded-full ${
                          node.status === 'active' ? 'bg-green-400' : 'bg-yellow-400'
                        } animate-ping opacity-30`} />
                      </div>
                      <div className="absolute top-5 left-1/2 transform -translate-x-1/2 text-xs text-slate-300 whitespace-nowrap">
                        {node.name}
                      </div>
                    </div>
                  ))}
                  
                  {/* Connection lines */}
                  <svg className="absolute inset-0 w-full h-full">
                    <line x1="50%" y1="30%" x2="20%" y2="60%" stroke="#06B6D4" strokeWidth="1" opacity="0.6" strokeDasharray="2,2">
                      <animate attributeName="stroke-dashoffset" values="0;4" dur="2s" repeatCount="indefinite" />
                    </line>
                    <line x1="50%" y1="30%" x2="80%" y2="60%" stroke="#06B6D4" strokeWidth="1" opacity="0.6" strokeDasharray="2,2">
                      <animate attributeName="stroke-dashoffset" values="0;4" dur="2s" repeatCount="indefinite" />
                    </line>
                    <line x1="50%" y1="30%" x2="50%" y2="90%" stroke="#F59E0B" strokeWidth="1" opacity="0.4" strokeDasharray="4,4">
                      <animate attributeName="stroke-dashoffset" values="0;8" dur="3s" repeatCount="indefinite" />
                    </line>
                  </svg>
                </div>
                
                <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                    <span className="text-slate-400">Active: 3</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-yellow-400 rounded-full" />
                    <span className="text-slate-400">Standby: 1</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* System Resources */}
          <Card className="glass-morphism border-slate-700">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Cpu className="h-5 w-5 text-purple-400" />
                <span>System Resources</span>
              </CardTitle>
              <CardDescription>Current system resource utilization</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-300">CPU Usage</span>
                    <span className="text-sm text-slate-400">{Math.round(realTimeData.cpuUsage)}%</span>
                  </div>
                  <Progress value={realTimeData.cpuUsage} className="h-2" />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-300">Memory Usage</span>
                    <span className="text-sm text-slate-400">{Math.round(realTimeData.memoryUsage)}%</span>
                  </div>
                  <Progress value={realTimeData.memoryUsage} className="h-2" />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-300">Disk Usage</span>
                    <span className="text-sm text-slate-400">{realTimeData.diskUsage}%</span>
                  </div>
                  <Progress value={realTimeData.diskUsage} className="h-2" />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-300">Network I/O</span>
                    <span className="text-sm text-slate-400">2.4 GB/s</span>
                  </div>
                  <Progress value={75} className="h-2" />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="historical" className="space-y-6">
          {/* Historical Controls */}
          <Card className="glass-morphism border-slate-700">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <History className="h-5 w-5 text-cyan-400" />
                  <span>Historical Network Metrics</span>
                </div>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={loadHistoricalData}
                  disabled={loading}
                >
                  <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                  Refresh
                </Button>
              </CardTitle>
              <CardDescription>Analyze network performance trends over time</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-4 mb-6">
                <div className="space-y-2">
                  <Label>Time Range</Label>
                  <Select value={selectedTimeRange} onValueChange={(value: any) => setSelectedTimeRange(value)}>
                    <SelectTrigger className="w-32 bg-slate-800/50 border-slate-600">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="glass-morphism border-slate-700">
                      <SelectItem value="1h">Last Hour</SelectItem>
                      <SelectItem value="24h">Last 24 Hours</SelectItem>
                      <SelectItem value="7d">Last 7 Days</SelectItem>
                      <SelectItem value="30d">Last 30 Days</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Metrics</Label>
                  <div className="flex flex-wrap gap-2">
                    {metricTypeOptions.map(option => (
                      <Button
                        key={option.value}
                        variant={selectedMetrics.includes(option.value) ? "default" : "outline"}
                        size="sm"
                        onClick={() => {
                          setSelectedMetrics(prev => 
                            prev.includes(option.value)
                              ? prev.filter(m => m !== option.value)
                              : [...prev, option.value]
                          );
                        }}
                        className={selectedMetrics.includes(option.value) ? "bg-cyan-500/20 text-cyan-400" : ""}
                      >
                        {option.label}
                      </Button>
                    ))}
                  </div>
                </div>
              </div>

              {loading ? (
                <div className="text-center py-12">
                  <RefreshCw className="h-8 w-8 animate-spin text-cyan-400 mx-auto mb-2" />
                  <p className="text-sm text-slate-400">Loading historical data...</p>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={400}>
                  <AreaChart data={processHistoricalMetrics()}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis dataKey="time" stroke="#9CA3AF" />
                    <YAxis stroke="#9CA3AF" />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'rgba(15, 23, 42, 0.9)', 
                        border: '1px solid #475569',
                        borderRadius: '8px'
                      }} 
                    />
                    {selectedMetrics.includes('cpu_usage') && (
                      <Area type="monotone" dataKey="cpu_usage" stackId="1" stroke="#06B6D4" fill="#06B6D4" fillOpacity={0.3} />
                    )}
                    {selectedMetrics.includes('memory_usage') && (
                      <Area type="monotone" dataKey="memory_usage" stackId="2" stroke="#10B981" fill="#10B981" fillOpacity={0.3} />
                    )}
                    {selectedMetrics.includes('network_latency') && (
                      <Area type="monotone" dataKey="network_latency" stackId="3" stroke="#F59E0B" fill="#F59E0B" fillOpacity={0.3} />
                    )}
                    {selectedMetrics.includes('fhe_throughput') && (
                      <Area type="monotone" dataKey="fhe_throughput" stackId="4" stroke="#EF4444" fill="#EF4444" fillOpacity={0.3} />
                    )}
                    {selectedMetrics.includes('security_score') && (
                      <Area type="monotone" dataKey="security_score" stackId="5" stroke="#8B5CF6" fill="#8B5CF6" fillOpacity={0.3} />
                    )}
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="anomalies" className="space-y-6">
          {/* Anomaly Trends */}
          <Card className="glass-morphism border-slate-700">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <AlertTriangle className="h-5 w-5 text-orange-400" />
                  <span>Anomaly Trends & History</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Select value={selectedTimeRange} onValueChange={(value: any) => setSelectedTimeRange(value)}>
                    <SelectTrigger className="w-32 bg-slate-800/50 border-slate-600">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="glass-morphism border-slate-700">
                      <SelectItem value="1h">Last Hour</SelectItem>
                      <SelectItem value="24h">Last 24 Hours</SelectItem>
                      <SelectItem value="7d">Last 7 Days</SelectItem>
                      <SelectItem value="30d">Last 30 Days</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={loadHistoricalData}
                    disabled={loading}
                  >
                    <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                    Refresh
                  </Button>
                </div>
              </CardTitle>
              <CardDescription>Historical log of detected anomalies and their resolution status</CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-96">
                <div className="space-y-3">
                  {loading ? (
                    <div className="text-center py-8">
                      <RefreshCw className="h-8 w-8 animate-spin text-cyan-400 mx-auto mb-2" />
                      <p className="text-sm text-slate-400">Loading anomaly history...</p>
                    </div>
                  ) : historicalAnomalies.length === 0 ? (
                    <div className="text-center py-8">
                      <CheckCircle className="h-12 w-12 text-green-400 mx-auto mb-2" />
                      <p className="text-sm text-slate-400">No anomalies found in selected time range</p>
                      <p className="text-xs text-slate-500">System has been operating normally</p>
                    </div>
                  ) : (
                    historicalAnomalies.map((anomaly) => (
                      <div key={anomaly.id} className={`p-4 rounded-lg border ${getSeverityColor(anomaly.severity)}`}>
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center space-x-3">
                            <div className="mt-0.5">
                              {getAnomalyIcon(anomaly.type)}
                            </div>
                            <div>
                              <h4 className="text-sm font-medium">{anomaly.metric}</h4>
                              <p className="text-xs opacity-90">{anomaly.description}</p>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Badge variant="outline" className="text-xs">
                              {anomaly.confidence.toFixed(1)}%
                            </Badge>
                            {anomaly.resolved_at ? (
                              <Badge variant="outline" className="text-xs bg-green-500/20 text-green-400 border-green-500/50">
                                Resolved
                              </Badge>
                            ) : (
                              <Badge variant="outline" className="text-xs bg-red-500/20 text-red-400 border-red-500/50">
                                Active
                              </Badge>
                            )}
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4 text-xs">
                          <div>
                            <span className="text-slate-500">Detected:</span>
                            <div className="text-slate-300">{formatDate(anomaly.detected_at)}</div>
                          </div>
                          {anomaly.resolved_at && (
                            <div>
                              <span className="text-slate-500">Resolved:</span>
                              <div className="text-slate-300">{formatDate(anomaly.resolved_at)}</div>
                            </div>
                          )}
                          <div>
                            <span className="text-slate-500">Value:</span>
                            <div className="text-slate-300">{anomaly.value.toFixed(2)}</div>
                          </div>
                          <div>
                            <span className="text-slate-500">Threshold:</span>
                            <div className="text-slate-300">{anomaly.threshold.toFixed(2)}</div>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}