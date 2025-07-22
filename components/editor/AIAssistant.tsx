'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { 
  Bot, 
  Zap, 
  Shield, 
  Code, 
  MessageSquare, 
  Lightbulb,
  AlertTriangle,
  CheckCircle2,
  Loader2,
  Sparkles,
  Brain,
  Target,
  BookOpen,
  GraduationCap,
  FileText,
  HelpCircle,
  Layers,
  MoreHorizontal
} from 'lucide-react';
import type { AIAnalysisResult, CodeCompletionResult, DocumentationResult, LearningContent } from '@/lib/ai-service';
import { aiService } from '@/lib/ai-service';

interface AIAssistantProps {
  contractCode?: string;
  contractName?: string;
  onCodeSuggestion?: (code: string) => void;
}

export function AIAssistant({ contractCode, contractName, onCodeSuggestion }: AIAssistantProps) {
  // Get contract code from localStorage if not provided via props
  const currentContractCode = contractCode || localStorage.getItem('fhe-contract-code') || '';
  const currentContractName = contractName || localStorage.getItem('fhe-contract-filename')?.replace('.sol', '') || 'Contract';
  
  const [activeTab, setActiveTab] = useState('chat');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);
  const [isGeneratingDocs, setIsGeneratingDocs] = useState(false);
  const [isLoadingLearning, setIsLoadingLearning] = useState(false);
  const [isAITyping, setIsAITyping] = useState(false);
  const [chatMessage, setChatMessage] = useState('');
  const [learningTopic, setLearningTopic] = useState('');
  const [userLevel, setUserLevel] = useState<'beginner' | 'intermediate' | 'advanced'>('beginner');
  const [chatHistory, setChatHistory] = useState<Array<{
    type: 'user' | 'ai';
    message: string;
    timestamp: string;
  }>>([]);
  
  const [analysis, setAnalysis] = useState<AIAnalysisResult | null>(null);
  const [optimization, setOptimization] = useState<AIAnalysisResult | null>(null);
  const [completion, setCompletion] = useState<CodeCompletionResult | null>(null);
  const [documentation, setDocumentation] = useState<DocumentationResult | null>(null);
  const [learningContent, setLearningContent] = useState<LearningContent | null>(null);

  const handleAnalyzeContract = async () => {
    if (!currentContractCode || !currentContractName) {
      alert('No contract code available to analyze');
      return;
    }

    setIsAnalyzing(true);
    try {
      const result = await aiService.analyzeContract(currentContractCode, currentContractName);
      setAnalysis(result);
      setActiveTab('analysis');
    } catch (error) {
      console.error('Contract analysis failed:', error);
      alert('Failed to analyze contract. Make sure Ollama is running.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleOptimizeGas = async () => {
    if (!currentContractCode) {
      alert('No contract code available to optimize');
      return;
    }

    setIsOptimizing(true);
    try {
      const result = await aiService.optimizeGasUsage(currentContractCode);
      setOptimization(result);
      setActiveTab('optimization');
    } catch (error) {
      console.error('Gas optimization failed:', error);
      alert('Failed to optimize contract. Make sure Ollama is running.');
    } finally {
      setIsOptimizing(false);
    }
  };

  const handleGetCompletion = async () => {
    if (!currentContractCode) {
      alert('No contract code available for completion');
      return;
    }

    setIsCompleting(true);
    try {
      const lastLines = currentContractCode.split('\n').slice(-5).join('\n');
      const result = await aiService.getCodeCompletion(lastLines, currentContractName || 'FHE Contract');
      setCompletion(result);
      setActiveTab('completion');
    } catch (error) {
      console.error('Code completion failed:', error);
      alert('Failed to get code completion. Make sure Ollama is running.');
    } finally {
      setIsCompleting(false);
    }
  };

  const handleSendMessage = async () => {
    if (!chatMessage.trim()) return;

    const userMessage = {
      type: 'user' as const,
      message: chatMessage,
      timestamp: new Date().toLocaleTimeString()
    };

    setChatHistory(prev => [...prev, userMessage]);
    setChatMessage('');
    
    // Show the typing indicator
    setIsAITyping(true);

    try {
      const result = await aiService.getFHEGuidance(chatMessage);
      
      const aiMessage = {
        type: 'ai' as const,
        message: result.success ? result.analysis || 'No response' : result.error || 'Failed to get response',
        timestamp: new Date().toLocaleTimeString()
      };

      // Hide typing indicator and show the actual response
      setIsAITyping(false);
      setChatHistory(prev => [...prev, aiMessage]);
    } catch (error) {
      const errorMessage = {
        type: 'ai' as const,
        message: 'Sorry, I encountered an error. Make sure Ollama is running with Llama 3.',
        timestamp: new Date().toLocaleTimeString()
      };
      
      // Hide typing indicator and show the error message
      setIsAITyping(false);
      setChatHistory(prev => [...prev, errorMessage]);
    }
  };

  const handleGenerateDocumentation = async () => {
    if (!currentContractCode || !currentContractName) {
      alert('No contract code available for documentation');
      return;
    }

    setIsGeneratingDocs(true);
    try {
      const result = await aiService.generateDocumentation(currentContractCode, currentContractName);
      setDocumentation(result);
      setActiveTab('documentation');
    } catch (error) {
      console.error('Documentation generation failed:', error);
      alert('Failed to generate documentation. Make sure Ollama is running.');
    } finally {
      setIsGeneratingDocs(false);
    }
  };

  const handleGetLearningContent = async () => {
    if (!learningTopic) {
      alert('Please enter a learning topic');
      return;
    }

    setIsLoadingLearning(true);
    try {
      // First try a health check to verify Ollama connectivity
      try {
        console.log('Performing Ollama health check before learning content request');
        const healthCheck = await aiService.healthCheck();
        if (!healthCheck.success) {
          throw new Error(`Ollama health check failed: ${healthCheck.error}`);
        }
        console.log('Ollama health check successful:', healthCheck);
      } catch (healthError) {
        console.error('Ollama health check failed:', healthError);
      }

      const result = await aiService.provideLearningContent(learningTopic, userLevel);
      setLearningContent(result);
      setActiveTab('learning');
    } catch (error) {
      console.error('Failed to get learning content:', error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      alert(`Failed to get learning content: ${errorMessage}. Make sure Ollama is running.`);
    } finally {
      setIsLoadingLearning(false);
    }
  };

  const applySuggestion = (code: string) => {
    // Apply suggestion to localStorage since we're now in a separate tab
    const currentCode = localStorage.getItem('fhe-contract-code') || '';
    const newCode = currentCode + '\n\n' + code;
    localStorage.setItem('fhe-contract-code', newCode);
    
    // Trigger event to notify code editor to reload
    window.dispatchEvent(new CustomEvent('contractUpdated', { 
      detail: { code: newCode } 
    }));
    
    alert('Code suggestion applied! Switch to Code Editor to see changes.');
  };

  return (
    <div className="h-full space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-100">AI Assistant - Obsidian</h2>
          <p className="text-slate-400">Intelligent FHE development assistance powered by Llama 3</p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="outline" className="border-purple-500/50 text-purple-400">
            <Brain className="h-3 w-3 mr-1" />
            Llama 3
          </Badge>
          <Badge variant="outline" className="border-cyan-500/50 text-cyan-400">
            <Bot className="h-3 w-3 mr-1" />
            Local AI
          </Badge>
        </div>
      </div>

    <Card className="glass-morphism border-slate-700">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Sparkles className="h-5 w-5 text-purple-400" />
          <span>Obsidian AI Features</span>
        </CardTitle>
        <CardDescription>
          Comprehensive AI-powered tools for FHE smart contract development
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full">
          <div className="pb-4">
            <TabsList className="grid w-full grid-cols-6 bg-slate-800/50 h-12">
              <TabsTrigger value="chat" className="data-[state=active]:bg-cyan-500/20 data-[state=active]:text-cyan-400">
                <MessageSquare className="h-4 w-4 mr-1" />
                Chat
              </TabsTrigger>
              <TabsTrigger value="analysis" className="data-[state=active]:bg-cyan-500/20 data-[state=active]:text-cyan-400">
                <Shield className="h-4 w-4 mr-1" />
                Analysis
              </TabsTrigger>
              <TabsTrigger value="optimization" className="data-[state=active]:bg-cyan-500/20 data-[state=active]:text-cyan-400">
                <Zap className="h-4 w-4 mr-1" />
                Optimize
              </TabsTrigger>
              <TabsTrigger value="completion" className="data-[state=active]:bg-cyan-500/20 data-[state=active]:text-cyan-400">
                <Code className="h-4 w-4 mr-1" />
                Complete
              </TabsTrigger>
              <TabsTrigger value="documentation" className="data-[state=active]:bg-cyan-500/20 data-[state=active]:text-cyan-400">
                <FileText className="h-4 w-4 mr-1" />
                Docs
              </TabsTrigger>
              <TabsTrigger value="learning" className="data-[state=active]:bg-cyan-500/20 data-[state=active]:text-cyan-400">
                <GraduationCap className="h-4 w-4 mr-1" />
                Learn
              </TabsTrigger>
            </TabsList>
          </div>

          <div className="pb-6">
            {/* Quick Actions */}
            <div className="flex flex-wrap gap-2 mb-6">
              <Button
                variant="outline"
                size="sm"
                onClick={handleAnalyzeContract}
                disabled={isAnalyzing || !currentContractCode}
                className="border-cyan-500/50 text-cyan-400 hover:bg-cyan-500/10"
              >
                {isAnalyzing ? (
                  <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                ) : (
                  <Shield className="h-3 w-3 mr-1" />
                )}
                Analyze
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleOptimizeGas}
                disabled={isOptimizing || !currentContractCode}
                className="border-yellow-500/50 text-yellow-400 hover:bg-yellow-500/10"
              >
                {isOptimizing ? (
                  <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                ) : (
                  <Zap className="h-3 w-3 mr-1" />
                )}
                Optimize
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleGetCompletion}
                disabled={isCompleting || !currentContractCode}
                className="border-purple-500/50 text-purple-400 hover:bg-purple-500/10"
              >
                {isCompleting ? (
                  <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                ) : (
                  <Sparkles className="h-3 w-3 mr-1" />
                )}
                Complete
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleGenerateDocumentation}
                disabled={isGeneratingDocs || !currentContractCode}
                className="border-green-500/50 text-green-400 hover:bg-green-500/10"
              >
                {isGeneratingDocs ? (
                  <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                ) : (
                  <FileText className="h-3 w-3 mr-1" />
                )}
                Docs
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setActiveTab('learning')}
                className="border-blue-500/50 text-blue-400 hover:bg-blue-500/10"
              >
                <HelpCircle className="h-3 w-3 mr-1" />
                Help
              </Button>
            </div>

            <TabsContent value="chat" className="mt-0">
              <div className="space-y-4">
                <ScrollArea className="h-64 p-3 glass-morphism rounded-lg">
                  {chatHistory.length === 0 ? (
                    <div className="text-center text-slate-400 py-8">
                      <Bot className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">Ask me anything about FHE development!</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {chatHistory.map((msg, index) => (
                        <div key={index} className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                          <div className={`max-w-[80%] p-3 rounded-lg ${
                            msg.type === 'user' 
                              ? 'bg-cyan-500/20 text-cyan-100' 
                              : 'bg-slate-800/50 text-slate-200'
                          }`}>
                            <p className="text-sm whitespace-pre-wrap">{msg.message}</p>
                            <p className="text-xs opacity-60 mt-1">{msg.timestamp}</p>
                          </div>
                        </div>
                      ))}
                      
                      {/* AI Typing Indicator */}
                      {isAITyping && (
                        <div className="flex justify-start">
                          <div className="max-w-[80%] p-3 rounded-lg bg-slate-800/50 text-slate-200">
                            <div className="flex items-center space-x-2">
                              <MoreHorizontal className="h-4 w-4 animate-pulse" />
                              <div className="text-xs text-slate-400">AI is thinking...</div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </ScrollArea>
                <div className="flex space-x-2">
                  <Textarea
                    placeholder="Ask about FHE patterns, security, optimization..."
                    value={chatMessage}
                    onChange={(e) => setChatMessage(e.target.value)}
                    className="bg-slate-800/50 border-slate-600 resize-none"
                    rows={2}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSendMessage();
                      }
                    }}
                  />
                  <Button 
                    onClick={handleSendMessage}
                    disabled={!chatMessage.trim()}
                    className="bg-gradient-to-r from-cyan-500 to-blue-500"
                  >
                    <MessageSquare className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="documentation" className="mt-0">
              <ScrollArea className="h-80">
                {documentation ? (
                  <div className="space-y-4">
                    {documentation.success ? (
                      <>
                        <div className="p-3 glass-morphism rounded-lg">
                          <h4 className="font-medium text-slate-200 mb-2 flex items-center">
                            <FileText className="h-4 w-4 text-green-400 mr-2" />
                            Contract Documentation
                          </h4>
                          <div className="space-y-3">
                            <div>
                              <h5 className="text-sm font-medium text-slate-300 mb-1">Overview</h5>
                              <p className="text-sm text-slate-400">{documentation.documentation?.overview}</p>
                            </div>
                            
                            {documentation.documentation?.functions && documentation.documentation.functions.length > 0 && (
                              <div>
                                <h5 className="text-sm font-medium text-slate-300 mb-2">Functions</h5>
                                <div className="space-y-2">
                                  {documentation.documentation.functions.map((func, index) => (
                                    <div key={index} className="p-2 bg-slate-800/30 rounded">
                                      <div className="font-medium text-cyan-400 text-sm">{func.name}</div>
                                      <div className="text-xs text-slate-400 mt-1">{func.purpose}</div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                            
                            <div>
                              <h5 className="text-sm font-medium text-slate-300 mb-1">Security Overview</h5>
                              <p className="text-sm text-slate-400">{documentation.documentation?.securityOverview}</p>
                            </div>
                          </div>
                        </div>
                      </>
                    ) : (
                      <div className="p-3 glass-morphism rounded-lg border-red-500/20">
                        <p className="text-sm text-red-400">Documentation generation failed: {documentation.error}</p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center text-slate-400 py-8">
                    <FileText className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">Click "Docs" to generate comprehensive documentation</p>
                  </div>
                )}
              </ScrollArea>
            </TabsContent>

            <TabsContent value="learning" className="mt-0">
              <div className="space-y-4">
                <div className="flex space-x-2">
                  <Input
                    placeholder="What would you like to learn about FHE?"
                    value={learningTopic}
                    onChange={(e) => setLearningTopic(e.target.value)}
                    className="bg-slate-800/50 border-slate-600"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleGetLearningContent();
                      }
                    }}
                  />
                  <select
                    value={userLevel}
                    onChange={(e) => setUserLevel(e.target.value as any)}
                    className="bg-slate-800/50 border border-slate-600 rounded px-2 text-sm text-slate-300"
                  >
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </select>
                  <Button 
                    onClick={handleGetLearningContent}
                    disabled={!learningTopic.trim() || isLoadingLearning}
                    size="sm"
                    className="bg-gradient-to-r from-blue-500 to-purple-500"
                  >
                    {isLoadingLearning ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <GraduationCap className="h-4 w-4" />
                    )}
                  </Button>
                </div>

                <div className="flex flex-wrap gap-1">
                  {['TFHE Operations', 'Encrypted Types', 'Key Management', 'Gas Optimization', 'Security Patterns'].map((topic) => (
                    <Button
                      key={topic}
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setLearningTopic(topic);
                        handleGetLearningContent();
                      }}
                      className="h-6 px-2 text-xs text-blue-400 hover:bg-blue-500/10"
                    >
                      {topic}
                    </Button>
                  ))}
                </div>

                <ScrollArea className="h-64">
                  {learningContent ? (
                    <div className="space-y-4">
                      {learningContent.success ? (
                        <>
                          <div className="p-3 glass-morphism rounded-lg">
                            <h4 className="font-medium text-slate-200 mb-2 flex items-center">
                              <GraduationCap className="h-4 w-4 text-blue-400 mr-2" />
                              {learningContent.content?.title}
                            </h4>
                            <p className="text-sm text-slate-300 whitespace-pre-wrap mb-3">
                              {learningContent.content?.explanation}
                            </p>
                            
                            {learningContent.content?.codeExample && (
                              <div className="mt-3">
                                <h5 className="text-sm font-medium text-slate-300 mb-1">Code Example</h5>
                                <pre className="text-xs text-slate-300 bg-slate-900/50 p-2 rounded overflow-x-auto">
                                  <code>{learningContent.content.codeExample}</code>
                                </pre>
                              </div>
                            )}
                            
                            {learningContent.content?.keyPoints && learningContent.content.keyPoints.length > 0 && (
                              <div className="mt-3">
                                <h5 className="text-sm font-medium text-slate-300 mb-1">Key Points</h5>
                                <ul className="space-y-1">
                                  {learningContent.content.keyPoints.map((point, index) => (
                                    <li key={index} className="text-xs text-slate-400">• {point}</li>
                                  ))}
                                </ul>
                              </div>
                            )}
                            
                            {learningContent.content?.nextSteps && learningContent.content.nextSteps.length > 0 && (
                              <div className="mt-3">
                                <h5 className="text-sm font-medium text-slate-300 mb-1">Next Steps</h5>
                                <ul className="space-y-1">
                                  {learningContent.content.nextSteps.map((step, index) => (
                                    <li key={index} className="text-xs text-green-400">→ {step}</li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </div>
                        </>
                      ) : (
                        <div className="p-3 glass-morphism rounded-lg border-red-500/20">
                          <p className="text-sm text-red-400">Learning content generation failed: {learningContent.error}</p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="text-center text-slate-400 py-8">
                      <BookOpen className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">Enter a topic to start learning about FHE development</p>
                      <p className="text-xs text-slate-500 mt-1">Or click on a suggested topic above</p>
                    </div>
                  )}
                </ScrollArea>
              </div>
            </TabsContent>

            <TabsContent value="analysis" className="mt-0">
              <ScrollArea className="h-80">
                {analysis ? (
                  <div className="space-y-4">
                    {analysis.success ? (
                      <>
                        <div className="p-3 glass-morphism rounded-lg">
                          <h4 className="font-medium text-slate-200 mb-2 flex items-center">
                            <CheckCircle2 className="h-4 w-4 text-green-400 mr-2" />
                            Analysis Complete
                          </h4>
                          <p className="text-sm text-slate-300 whitespace-pre-wrap">{analysis.analysis}</p>
                        </div>
                        
                        {analysis.suggestions && analysis.suggestions.length > 0 && (
                          <div className="p-3 glass-morphism rounded-lg">
                            <h4 className="font-medium text-slate-200 mb-2 flex items-center">
                              <Lightbulb className="h-4 w-4 text-yellow-400 mr-2" />
                              Suggestions
                            </h4>
                            <ul className="space-y-1">
                              {analysis.suggestions.map((suggestion, index) => (
                                <li key={index} className="text-sm text-slate-300">• {suggestion}</li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {analysis.securityIssues && analysis.securityIssues.length > 0 && (
                          <div className="p-3 glass-morphism rounded-lg border-red-500/20">
                            <h4 className="font-medium text-red-400 mb-2 flex items-center">
                              <AlertTriangle className="h-4 w-4 mr-2" />
                              Security Issues
                            </h4>
                            <ul className="space-y-1">
                              {analysis.securityIssues.map((issue, index) => (
                                <li key={index} className="text-sm text-red-300">• {issue}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </>
                    ) : (
                      <div className="p-3 glass-morphism rounded-lg border-red-500/20">
                        <p className="text-sm text-red-400">Analysis failed: {analysis.error}</p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center text-slate-400 py-8">
                    <Shield className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">Click "Analyze" to get AI-powered contract analysis</p>
                  </div>
                )}
              </ScrollArea>
            </TabsContent>

            <TabsContent value="optimization" className="mt-0">
              <ScrollArea className="h-80">
                {optimization ? (
                  <div className="space-y-4">
                    {optimization.success ? (
                      <>
                        <div className="p-3 glass-morphism rounded-lg">
                          <h4 className="font-medium text-slate-200 mb-2 flex items-center">
                            <Zap className="h-4 w-4 text-yellow-400 mr-2" />
                            Gas Optimization Analysis
                          </h4>
                          <p className="text-sm text-slate-300 whitespace-pre-wrap">{optimization.analysis}</p>
                        </div>
                        
                        {optimization.optimizations && optimization.optimizations.length > 0 && (
                          <div className="p-3 glass-morphism rounded-lg">
                            <h4 className="font-medium text-slate-200 mb-2 flex items-center">
                              <Target className="h-4 w-4 text-green-400 mr-2" />
                              Optimization Opportunities
                            </h4>
                            <ul className="space-y-1">
                              {optimization.optimizations.map((opt, index) => (
                                <li key={index} className="text-sm text-slate-300">• {opt}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </>
                    ) : (
                      <div className="p-3 glass-morphism rounded-lg border-red-500/20">
                        <p className="text-sm text-red-400">Optimization failed: {optimization.error}</p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center text-slate-400 py-8">
                    <Zap className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">Click "Optimize" to get gas optimization suggestions</p>
                  </div>
                )}
              </ScrollArea>
            </TabsContent>

            <TabsContent value="completion" className="mt-0">
              <ScrollArea className="h-80">
                {completion ? (
                  <div className="space-y-4">
                    {completion.success ? (
                      <>
                        <div className="p-3 glass-morphism rounded-lg">
                          <h4 className="font-medium text-slate-200 mb-2 flex items-center">
                            <Code className="h-4 w-4 text-purple-400 mr-2" />
                            Code Suggestions
                          </h4>
                          <p className="text-sm text-slate-300 mb-3">{completion.explanation}</p>
                        </div>
                        
                        {completion.completions && completion.completions.length > 0 && (
                          <div className="space-y-3">
                            {completion.completions.map((code, index) => (
                              <div key={index} className="p-3 glass-morphism rounded-lg">
                                <div className="flex items-center justify-between mb-2">
                                  <span className="text-sm font-medium text-slate-300">Suggestion {index + 1}</span>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => applySuggestion(code)}
                                    className="border-purple-500/50 text-purple-400 hover:bg-purple-500/10"
                                  >
                                    Apply
                                  </Button>
                                </div>
                                <pre className="text-xs text-slate-300 bg-slate-900/50 p-2 rounded overflow-x-auto">
                                  <code>{code}</code>
                                </pre>
                              </div>
                            ))}
                          </div>
                        )}
                      </>
                    ) : (
                      <div className="p-3 glass-morphism rounded-lg border-red-500/20">
                        <p className="text-sm text-red-400">Code completion failed: {completion.error}</p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center text-slate-400 py-8">
                    <Code className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">Click "Complete" to get intelligent code suggestions</p>
                  </div>
                )}
              </ScrollArea>
            </TabsContent>
          </div>
        </Tabs>
      </CardContent>
    </Card>
    </div>
  );
}