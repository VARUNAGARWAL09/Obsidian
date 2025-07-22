'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { FHEDataFlowVisual } from './FHEDataFlowVisual';
import { DecentralizedGlobe } from './DecentralizedGlobe';
import { BlockchainLedger } from './BlockchainLedger';
import { KeyVaultAnimation } from './KeyVaultAnimation';
import { 
  Shield, 
  Lock, 
  Zap, 
  Code, 
  ArrowRight, 
  Play,
  Network,
  Key
} from 'lucide-react';

export function HeroSection() {
  const [activeFeature, setActiveFeature] = useState(0);

  const features = [
    {
      icon: <Lock className="h-5 w-5" />,
      title: "Fully Homomorphic Encryption",
      description: "Compute on encrypted data without revealing sensitive information"
    },
    {
      icon: <Code className="h-5 w-5" />,
      title: "Solidity Integration",
      description: "Write confidential smart contracts with familiar syntax"
    },
    {
      icon: <Network className="h-5 w-5" />,
      title: "fhEVM Compatible",
      description: "Deploy on Zama's encrypted virtual machine"
    },
    {
      icon: <Key className="h-5 w-5" />,
      title: "Key Management",
      description: "Secure cryptographic key generation and storage"
    }
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveFeature((prev) => (prev + 1) % features.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [features.length]);

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden">
      {/* Gradient Overlays */}
      <div className="absolute inset-0 bg-gradient-to-r from-slate-900/90 via-transparent to-slate-900/90" />
      <div className="absolute inset-0 bg-gradient-to-b from-slate-900/50 via-transparent to-slate-900/80" />

      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 text-center">
        <div className="space-y-8">
          {/* Badge */}
          <div className="flex justify-center">
            <Badge variant="outline" className="border-cyan-500/50 text-cyan-400 bg-cyan-500/10 px-4 py-2">
              <Shield className="h-4 w-4 mr-2" />
              Powered by Zama's fhEVM
            </Badge>
          </div>

          {/* Main Heading */}
          <div className="space-y-4">
            <h1 className="text-6xl md:text-8xl font-bold">
              <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
                Obsidian
              </span>
            </h1>
            <h2 className="text-2xl md:text-4xl font-semibold text-slate-200">
              Confidential Smart Contract Platform
            </h2>
            <p className="text-lg md:text-xl text-slate-400 max-w-3xl mx-auto leading-relaxed">
              Build, test, and deploy privacy-preserving smart contracts using Fully Homomorphic Encryption. 
              The future of confidential computing is here.
            </p>
          </div>

          {/* Decentralized Globe Visual */}
          <DecentralizedGlobe />

          {/* FHE Data Flow Visual */}
          <FHEDataFlowVisual />

          {/* Blockchain Ledger Visual */}
          <BlockchainLedger />

          {/* Key Vault Animation */}
          <KeyVaultAnimation />

          {/* Feature Highlights */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
            {features.map((feature, index) => (
              <div
                key={index}
                className={`p-6 rounded-xl border transition-all duration-500 ${
                  activeFeature === index
                    ? 'glass-morphism border-cyan-500/50 cyber-glow'
                    : 'glass-morphism border-slate-700/50'
                }`}
              >
                <div className={`mb-3 ${activeFeature === index ? 'text-cyan-400' : 'text-slate-400'}`}>
                  {feature.icon}
                </div>
                <h3 className="text-sm font-semibold text-slate-200 mb-2">
                  {feature.title}
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button 
              size="lg" 
              className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white px-8 py-3 text-lg"
            >
              <Play className="h-5 w-5 mr-2" />
              Start Building
              <ArrowRight className="h-5 w-5 ml-2" />
            </Button>
            <Button 
              variant="outline" 
              size="lg" 
              className="border-slate-600 text-slate-300 hover:bg-slate-800/50 px-8 py-3 text-lg"
            >
              <Code className="h-5 w-5 mr-2" />
              View Documentation
            </Button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-2xl mx-auto pt-8">
            <div className="text-center">
              <div className="text-3xl font-bold text-cyan-400">100%</div>
              <div className="text-sm text-slate-400">Privacy Preserved</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-400">1,000+</div>
              <div className="text-sm text-slate-400">FHE Operations</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-400">24/7</div>
              <div className="text-sm text-slate-400">Network Uptime</div>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Elements */}
      <div className="absolute top-20 left-10 w-2 h-2 bg-cyan-400 rounded-full animate-pulse opacity-60" />
      <div className="absolute top-40 right-20 w-1 h-1 bg-blue-400 rounded-full animate-pulse opacity-40" />
      <div className="absolute bottom-32 left-20 w-1.5 h-1.5 bg-purple-400 rounded-full animate-pulse opacity-50" />
      <div className="absolute bottom-20 right-10 w-2 h-2 bg-green-400 rounded-full animate-pulse opacity-30" />
    </div>
  );
}