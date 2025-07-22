// AI Service for Llama 3 Integration via Ollama
// Provides intelligent assistance for FHE development

interface OllamaResponse {
  model: string;
  created_at: string;
  response: string;
  done: boolean;
  context?: number[];
  total_duration?: number;
  load_duration?: number;
  prompt_eval_count?: number;
  prompt_eval_duration?: number;
  eval_count?: number;
  eval_duration?: number;
}

interface AIAnalysisResult {
  success: boolean;
  analysis?: string;
  suggestions?: string[];
  securityIssues?: string[];
  optimizations?: string[];
  error?: string;
}

interface CodeCompletionResult {
  success: boolean;
  completions?: string[];
  explanation?: string;
  error?: string;
}

interface AnomalyExplanation {
  success: boolean;
  explanation?: string;
  severity?: string;
  recommendations?: string[];
  error?: string;
}

interface DocumentationResult {
  success: boolean;
  documentation?: {
    overview: string;
    functions: Array<{
      name: string;
      purpose: string;
      parameters: Array<{
        name: string;
        type: string;
        description: string;
      }>;
      returns: string;
      securityConsiderations: string[];
      gasEstimate: string;
    }>;
    securityOverview: string;
    usageExamples: string[];
  };
  error?: string;
}

interface LearningContent {
  success: boolean;
  content?: {
    title: string;
    explanation: string;
    codeExample?: string;
    keyPoints: string[];
    nextSteps: string[];
    relatedTopics: string[];
  };
  error?: string;
}

class AIService {
  private baseUrl: string;
  private model: string;

  constructor(baseUrl = process.env.NEXT_PUBLIC_OLLAMA_API_BASE_URL || 'http://localhost:8080/http://localhost:11434', model = 'llama3:latest') {
    this.baseUrl = baseUrl;
    this.model = model;
  }

  private async callOllama(prompt: string, system?: string): Promise<string> {
    console.log('Calling Ollama API with URL:', `${this.baseUrl}/api/generate`);
    try {
      const response = await fetch(`${this.baseUrl}/api/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: this.model,
          prompt,
          system,
          stream: false,
          options: {
            temperature: 0.3, // Lower temperature for more focused responses
            top_p: 0.9,
            num_predict: 1000,
          }
        }),
      });

      if (!response.ok) {
        throw new Error(`Ollama API error: ${response.status}`);
      }

      const data: OllamaResponse = await response.json();
      return data.response;
    } catch (error) {
      console.error('Ollama API call failed:', error);
      console.error('Full error details:', JSON.stringify(error, Object.getOwnPropertyNames(error)));
      throw error;
    }
  }

  // Smart Contract Analysis
  async analyzeContract(contractCode: string, contractName: string): Promise<AIAnalysisResult> {
    try {
      const systemPrompt = `You are an expert in Fully Homomorphic Encryption (FHE) and Solidity smart contracts, specifically for Zama's fhEVM. 
      Analyze smart contracts for:
      1. FHE best practices and patterns
      2. Security vulnerabilities specific to confidential computing
      3. Gas optimization opportunities for FHE operations
      4. Code quality and maintainability
      
      Provide structured feedback with specific suggestions.`;

      const prompt = `Analyze this FHE smart contract named "${contractName}":

\`\`\`solidity
${contractCode}
\`\`\`

Please provide:
1. Overall code quality assessment
2. FHE-specific security issues (if any)
3. Optimization suggestions for gas efficiency
4. Best practice recommendations
5. Potential vulnerabilities

Format your response as structured analysis.`;

      const response = await this.callOllama(prompt, systemPrompt);
      
      // Parse the response to extract structured information
      const suggestions = this.extractSuggestions(response);
      const securityIssues = this.extractSecurityIssues(response);
      const optimizations = this.extractOptimizations(response);

      return {
        success: true,
        analysis: response,
        suggestions,
        securityIssues,
        optimizations
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Analysis failed'
      };
    }
  }

  // Code Completion and Suggestions
  async getCodeCompletion(partialCode: string, context: string): Promise<CodeCompletionResult> {
    try {
      const systemPrompt = `You are an expert Solidity developer specializing in Fully Homomorphic Encryption (FHE) smart contracts using Zama's fhEVM library.
      Provide intelligent code completions and suggestions for FHE-specific patterns.
      Focus on TFHE library usage, encrypted data types (euint32, ebool, etc.), and confidential computing patterns.`;

      const prompt = `Given this partial Solidity code for an FHE smart contract:

Context: ${context}

Partial code:
\`\`\`solidity
${partialCode}
\`\`\`

Please provide:
1. Logical code completion suggestions
2. FHE-specific improvements
3. Brief explanation of the suggested patterns

Focus on TFHE library functions, encrypted operations, and best practices.`;

      const response = await this.callOllama(prompt, systemPrompt);
      
      const completions = this.extractCodeCompletions(response);

      return {
        success: true,
        completions,
        explanation: response
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Code completion failed'
      };
    }
  }

  // Transaction Analysis and Explanation
  async explainTransaction(functionName: string, parameters: any[], contractCode?: string): Promise<AIAnalysisResult> {
    try {
      const systemPrompt = `You are an expert in FHE smart contracts and transaction analysis.
      Explain transaction behavior, parameter validation, and potential outcomes for confidential smart contract interactions.`;

      const prompt = `Explain this FHE smart contract transaction:

Function: ${functionName}
Parameters: ${JSON.stringify(parameters, null, 2)}
${contractCode ? `\nContract Code:\n\`\`\`solidity\n${contractCode}\n\`\`\`` : ''}

Please explain:
1. What this transaction does
2. How the encrypted parameters are processed
3. Expected gas consumption
4. Potential outcomes and side effects
5. Security considerations`;

      const response = await this.callOllama(prompt, systemPrompt);

      return {
        success: true,
        analysis: response,
        suggestions: this.extractSuggestions(response)
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Transaction analysis failed'
      };
    }
  }

  // Network Anomaly Explanation
  async explainAnomaly(anomaly: {
    type: string;
    severity: string;
    metric: string;
    description: string;
    value: number;
    threshold: number;
    confidence: number;
  }): Promise<AnomalyExplanation> {
    try {
      const systemPrompt = `You are an expert in blockchain network monitoring and FHE network performance analysis.
      Explain network anomalies in the context of fhEVM networks, providing actionable insights and recommendations.`;

      const prompt = `Explain this network anomaly detected in an fhEVM network:

Type: ${anomaly.type}
Severity: ${anomaly.severity}
Metric: ${anomaly.metric}
Description: ${anomaly.description}
Current Value: ${anomaly.value}
Threshold: ${anomaly.threshold}
Confidence: ${anomaly.confidence}%

Please provide:
1. Detailed explanation of what this anomaly means
2. Potential root causes specific to FHE operations
3. Impact on network performance and security
4. Recommended actions to address the issue
5. Prevention strategies`;

      const response = await this.callOllama(prompt, systemPrompt);
      
      const recommendations = this.extractRecommendations(response);

      return {
        success: true,
        explanation: response,
        severity: anomaly.severity,
        recommendations
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Anomaly explanation failed'
      };
    }
  }

  // Chat Assistant - General purpose with FHE expertise
  async getFHEGuidance(message: string): Promise<AIAnalysisResult> {
    try {
      // Check if the message is a casual greeting or general question
      const casualGreetings = ['hi', 'hello', 'hey', 'greetings', 'sup', 'howdy'];
      const isGreeting = casualGreetings.some(greeting => 
        message.toLowerCase().trim() === greeting || 
        message.toLowerCase().trim().startsWith(greeting + ' '))
      
      let systemPrompt, prompt;
      
      if (isGreeting) {
        // Use a casual, conversational tone for greetings
        systemPrompt = `You are a helpful AI assistant with expertise in blockchain and FHE technology.
        Respond in a friendly, conversational manner to general queries and greetings.`;
        
        prompt = `${message}`;
      } else {
        // For technical questions, provide detailed FHE guidance
        systemPrompt = `You are an expert FHE (Fully Homomorphic Encryption) developer and educator specializing in Zama's fhEVM.
        Provide helpful, accurate guidance on FHE development, confidential smart contracts, and privacy-preserving computation.
        Focus on practical advice, code examples, and best practices.`;

        prompt = `Question about FHE development: ${message}

        Please provide:
        1. A clear explanation using simple terms
        2. Practical code examples if applicable
        3. Best practices and recommendations
        4. Common pitfalls to avoid
        5. Additional resources or related topics`;
      }

      const response = await this.callOllama(prompt, systemPrompt);

      return {
        success: true,
        analysis: response,
        suggestions: this.extractSuggestions(response)
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'FHE guidance failed'
      };
    }
  }

  // Gas Optimization Analysis
  async optimizeGasUsage(contractCode: string): Promise<AIAnalysisResult> {
    try {
      const systemPrompt = `You are an expert in gas optimization for FHE smart contracts on fhEVM.
      Analyze contracts for gas efficiency, focusing on expensive FHE operations and optimization strategies.`;

      const prompt = `Analyze this FHE smart contract for gas optimization opportunities:

\`\`\`solidity
${contractCode}
\`\`\`

Please provide:
1. Identification of gas-expensive operations
2. Specific optimization suggestions
3. Alternative implementation patterns
4. Estimated gas savings
5. Trade-offs between gas efficiency and functionality`;

      const response = await this.callOllama(prompt, systemPrompt);

      return {
        success: true,
        analysis: response,
        optimizations: this.extractOptimizations(response),
        suggestions: this.extractSuggestions(response)
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Gas optimization analysis failed'
      };
    }
  }

  // Documentation Generator
  async generateDocumentation(contractCode: string, contractName: string): Promise<DocumentationResult> {
    try {
      const systemPrompt = `You are Obsidian, an expert FHE documentation generator specializing in Zama's fhEVM smart contracts.
      Generate comprehensive, professional documentation for FHE smart contracts.
      Focus on:
      1. Clear function purposes and FHE-specific behavior
      2. Detailed parameter descriptions including encryption requirements
      3. Security considerations for confidential computing
      4. Gas estimates for FHE operations
      5. Usage examples with proper FHE patterns
      
      Format the response as structured documentation suitable for developers.`;

      const prompt = `Generate comprehensive documentation for this FHE smart contract named "${contractName}":

\`\`\`solidity
${contractCode}
\`\`\`

Please provide:
1. Contract Overview - Purpose and main functionality
2. Function Documentation - For each function:
   - Purpose and behavior
   - Parameter descriptions (including encryption requirements)
   - Return value explanation
   - Security considerations
   - Estimated gas usage
3. Security Overview - Overall security considerations
4. Usage Examples - Code examples showing proper usage

Focus on FHE-specific aspects like encrypted data handling, TFHE operations, and confidential computing patterns.`;

      const response = await this.callOllama(prompt, systemPrompt);
      
      // Parse the response to extract structured documentation
      const documentation = this.parseDocumentationResponse(response, contractCode);

      return {
        success: true,
        documentation
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Documentation generation failed'
      };
    }
  }

  // Interactive Learning Assistant
  async provideLearningContent(topic: string, userLevel: 'beginner' | 'intermediate' | 'advanced' = 'beginner', context?: string): Promise<LearningContent> {
    try {
      const systemPrompt = `You are Obsidian, an expert FHE learning assistant and educator specializing in Zama's fhEVM and confidential smart contracts.
      Provide clear, educational content tailored to the user's level.
      Focus on:
      1. Clear explanations of FHE concepts
      2. Practical code examples
      3. Step-by-step learning progression
      4. Real-world applications
      5. Common pitfalls and how to avoid them
      
      Adapt your teaching style to the user's experience level.`;

      const prompt = `Provide learning content about: "${topic}"

User Level: ${userLevel}
${context ? `Context: ${context}` : ''}

Please provide:
1. Clear explanation of the concept
2. Why it's important in FHE development
3. Practical code example (if applicable)
4. Key points to remember
5. Next steps for learning
6. Related topics to explore

Make it educational and engaging for a ${userLevel} developer learning FHE and confidential smart contracts.`;

      const response = await this.callOllama(prompt, systemPrompt);
      
      // Parse the response to extract structured learning content
      const content = this.parseLearningResponse(response, topic);

      return {
        success: true,
        content
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Learning content generation failed'
      };
    }
  }

  // Contextual Help based on user actions
  async getContextualHelp(action: string, codeContext?: string, userLevel: 'beginner' | 'intermediate' | 'advanced' = 'beginner'): Promise<LearningContent> {
    try {
      const systemPrompt = `You are Obsidian, a contextual FHE development assistant.
      Provide immediate, actionable help based on what the user is currently doing.
      Focus on the specific task at hand while teaching broader concepts.`;

      const prompt = `The user is currently: ${action}

${codeContext ? `Code Context:\n\`\`\`solidity\n${codeContext}\n\`\`\`` : ''}

User Level: ${userLevel}

Provide contextual help that:
1. Addresses their immediate need
2. Explains the FHE concepts involved
3. Provides specific guidance for their current task
4. Suggests best practices
5. Warns about common mistakes

Keep it focused and actionable.`;

      const response = await this.callOllama(prompt, systemPrompt);
      
      const content = this.parseLearningResponse(response, `Contextual Help: ${action}`);

      return {
        success: true,
        content
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Contextual help failed'
      };
    }
  }

  // Helper method to parse documentation response
  private parseDocumentationResponse(response: string, contractCode: string) {
    // Extract functions from contract code
    const functionMatches = contractCode.match(/function\s+(\w+)\s*\([^)]*\)/g) || [];
    const functions = functionMatches.map(match => {
      const nameMatch = match.match(/function\s+(\w+)/);
      const name = nameMatch ? nameMatch[1] : 'unknown';
      
      return {
        name,
        purpose: `Purpose of ${name} function`,
        parameters: [],
        returns: 'Function return value',
        securityConsiderations: ['Security consideration for ' + name],
        gasEstimate: 'Estimated gas usage'
      };
    });

    return {
      overview: response.split('\n')[0] || 'Contract overview',
      functions,
      securityOverview: 'Overall security considerations',
      usageExamples: ['Usage example 1', 'Usage example 2']
    };
  }

  // Helper method to parse learning response
  private parseLearningResponse(response: string, topic: string) {
    const lines = response.split('\n').filter(line => line.trim());
    
    return {
      title: topic,
      explanation: response,
      codeExample: this.extractCodeFromResponse(response),
      keyPoints: this.extractKeyPoints(response),
      nextSteps: this.extractNextSteps(response),
      relatedTopics: this.extractRelatedTopics(response)
    };
  }

  private extractCodeFromResponse(response: string): string | undefined {
    const codeMatch = response.match(/```[\s\S]*?```/);
    return codeMatch ? codeMatch[0].replace(/```\w*\n?/g, '').trim() : undefined;
  }

  private extractKeyPoints(response: string): string[] {
    const points: string[] = [];
    const lines = response.split('\n');
    
    for (const line of lines) {
      if (line.includes('key point') || line.includes('important') || line.includes('remember')) {
        points.push(line.trim());
      }
    }
    
    return points.slice(0, 5);
  }

  private extractNextSteps(response: string): string[] {
    const steps: string[] = [];
    const lines = response.split('\n');
    
    for (const line of lines) {
      if (line.includes('next') || line.includes('step') || line.includes('continue')) {
        steps.push(line.trim());
      }
    }
    
    return steps.slice(0, 3);
  }

  private extractRelatedTopics(response: string): string[] {
    const topics: string[] = [];
    const lines = response.split('\n');
    
    for (const line of lines) {
      if (line.includes('related') || line.includes('also') || line.includes('explore')) {
        topics.push(line.trim());
      }
    }
    
    return topics.slice(0, 4);
  }

  // Helper methods to extract structured information from AI responses
  private extractSuggestions(response: string): string[] {
    const suggestions: string[] = [];
    const lines = response.split('\n');
    
    for (const line of lines) {
      if (line.includes('suggest') || line.includes('recommend') || line.includes('consider')) {
        suggestions.push(line.trim());
      }
    }
    
    return suggestions.slice(0, 5); // Limit to top 5 suggestions
  }

  private extractSecurityIssues(response: string): string[] {
    const issues: string[] = [];
    const lines = response.split('\n');
    
    for (const line of lines) {
      if (line.includes('security') || line.includes('vulnerability') || line.includes('risk')) {
        issues.push(line.trim());
      }
    }
    
    return issues.slice(0, 3); // Limit to top 3 issues
  }

  private extractOptimizations(response: string): string[] {
    const optimizations: string[] = [];
    const lines = response.split('\n');
    
    for (const line of lines) {
      if (line.includes('optimize') || line.includes('efficient') || line.includes('gas')) {
        optimizations.push(line.trim());
      }
    }
    
    return optimizations.slice(0, 5); // Limit to top 5 optimizations
  }

  private extractCodeCompletions(response: string): string[] {
    const completions: string[] = [];
    const codeBlocks = response.match(/```[\s\S]*?```/g);
    
    if (codeBlocks) {
      for (const block of codeBlocks) {
        const code = block.replace(/```\w*\n?/g, '').trim();
        if (code) {
          completions.push(code);
        }
      }
    }
    
    return completions;
  }

  private extractRecommendations(response: string): string[] {
    const recommendations: string[] = [];
    const lines = response.split('\n');
    
    for (const line of lines) {
      if (line.includes('recommend') || line.includes('should') || line.includes('action')) {
        recommendations.push(line.trim());
      }
    }
    
    return recommendations.slice(0, 4); // Limit to top 4 recommendations
  }

  // Health check for Ollama connection
  async healthCheck(): Promise<{ success: boolean; model?: string; error?: string }> {
    console.log('Health check - baseUrl:', this.baseUrl, 'model:', this.model);
    try {
      console.log('Fetching from URL:', `${this.baseUrl}/api/tags`);
      const response = await fetch(`${this.baseUrl}/api/tags`);
      if (!response.ok) {
        throw new Error(`Ollama not available: ${response.status}`);
      }
      
      const data = await response.json();
      const hasModel = data.models?.some((m: any) => m.name.includes(this.model));
      
      if (!hasModel) {
        throw new Error(`Model ${this.model} not found`);
      }
      
      return { success: true, model: this.model };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Health check failed'
      };
    }
  }
}

// Export singleton instance
export const aiService = new AIService();
export default aiService;

// Export types
export type {
  AIAnalysisResult,
  CodeCompletionResult,
  AnomalyExplanation,
  DocumentationResult,
  LearningContent
};