'use client';

import { useEffect, useState } from 'react';

export function FHEDataFlowVisual() {
  const [animationPhase, setAnimationPhase] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setAnimationPhase((prev) => (prev + 1) % 4);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative w-full max-w-4xl mx-auto h-64 my-12 overflow-hidden">
      {/* Background Grid */}
      <div className="absolute inset-0 opacity-20">
        <svg width="100%" height="100%">
          <defs>
            <pattern id="fhe-grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#06B6D4" strokeWidth="0.5" opacity="0.3"/>
            </pattern>
            <linearGradient id="dataGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#06B6D4" stopOpacity="0.8"/>
              <stop offset="50%" stopColor="#3B82F6" stopOpacity="1"/>
              <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.8"/>
            </linearGradient>
            <linearGradient id="processGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.6"/>
              <stop offset="50%" stopColor="#EF4444" stopOpacity="1"/>
              <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.6"/>
            </linearGradient>
            <filter id="glow">
              <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
              <feMerge> 
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>
          <rect width="100%" height="100%" fill="url(#fhe-grid)" />
        </svg>
      </div>

      {/* Main SVG Container */}
      <svg className="absolute inset-0 w-full h-full" viewBox="0 0 800 256">
        <defs>
          {/* Animated gradient for data flow */}
          <linearGradient id="flowGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#06B6D4" stopOpacity="0">
              <animate attributeName="stop-opacity" values="0;1;0" dur="3s" repeatCount="indefinite"/>
            </stop>
            <stop offset="50%" stopColor="#3B82F6" stopOpacity="1"/>
            <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0">
              <animate attributeName="stop-opacity" values="0;1;0" dur="3s" repeatCount="indefinite" begin="1.5s"/>
            </stop>
          </linearGradient>
        </defs>

        {/* Data Input Stream */}
        <g className="fhe-input-stream">
          <path
            d="M 50 128 Q 150 100 250 128"
            fill="none"
            stroke="url(#dataGradient)"
            strokeWidth="3"
            filter="url(#glow)"
            className="fhe-data-path"
          />
          {/* Flowing particles */}
          {[...Array(8)].map((_, i) => (
            <circle
              key={`input-${i}`}
              r="2"
              fill="#06B6D4"
              filter="url(#glow)"
              className="fhe-particle"
              style={{
                animationDelay: `${i * 0.3}s`,
                animationDuration: '2.4s'
              }}
            >
              <animateMotion dur="2.4s" repeatCount="indefinite" begin={`${i * 0.3}s`}>
                <mpath href="#inputPath"/>
              </animateMotion>
            </circle>
          ))}
          <path id="inputPath" d="M 50 128 Q 150 100 250 128" fill="none" opacity="0"/>
        </g>

        {/* Homomorphic Processing Zone */}
        <g className="fhe-processing-zone">
          {/* Processing container */}
          <rect
            x="280"
            y="80"
            width="240"
            height="96"
            rx="12"
            fill="rgba(59, 130, 246, 0.1)"
            stroke="#3B82F6"
            strokeWidth="2"
            strokeDasharray="8,4"
            filter="url(#glow)"
            className={`fhe-processing-container ${animationPhase === 1 ? 'active' : ''}`}
          />
          
          {/* Processing streams */}
          <path
            d="M 250 128 L 320 108 L 380 128 L 440 108 L 480 128 L 550 128"
            fill="none"
            stroke="url(#processGradient)"
            strokeWidth="2"
            strokeDasharray="6,3"
            filter="url(#glow)"
            className="fhe-process-path"
          />
          
          {/* Encryption operations visualization */}
          {[...Array(5)].map((_, i) => (
            <g key={`op-${i}`} className="fhe-operation">
              <circle
                cx={320 + i * 40}
                cy={128 + (i % 2 === 0 ? -15 : 15)}
                r="4"
                fill="#F59E0B"
                filter="url(#glow)"
                className="fhe-op-node"
                style={{
                  animationDelay: `${i * 0.2}s`,
                  animationDuration: '1.5s'
                }}
              />
              <text
                x={320 + i * 40}
                y={128 + (i % 2 === 0 ? -25 : 25)}
                textAnchor="middle"
                className="text-xs fill-cyan-400 opacity-60"
                style={{ fontSize: '8px' }}
              >
                {['ADD', 'MUL', 'CMP', 'XOR', 'ROT'][i]}
              </text>
            </g>
          ))}
        </g>

        {/* Output Stream */}
        <g className="fhe-output-stream">
          <path
            d="M 550 128 Q 650 156 750 128"
            fill="none"
            stroke="url(#dataGradient)"
            strokeWidth="3"
            filter="url(#glow)"
            className="fhe-data-path"
          />
          {/* Output particles */}
          {[...Array(6)].map((_, i) => (
            <circle
              key={`output-${i}`}
              r="2"
              fill="#8B5CF6"
              filter="url(#glow)"
              className="fhe-particle"
              style={{
                animationDelay: `${1.2 + i * 0.3}s`,
                animationDuration: '2.4s'
              }}
            >
              <animateMotion dur="2.4s" repeatCount="indefinite" begin={`${1.2 + i * 0.3}s`}>
                <mpath href="#outputPath"/>
              </animateMotion>
            </circle>
          ))}
          <path id="outputPath" d="M 550 128 Q 650 156 750 128" fill="none" opacity="0"/>
        </g>

        {/* Key Management Indicators */}
        <g className="fhe-keys">
          <circle
            cx="100"
            cy="80"
            r="8"
            fill="rgba(6, 182, 212, 0.2)"
            stroke="#06B6D4"
            strokeWidth="2"
            filter="url(#glow)"
            className="fhe-key-indicator"
          />
          <text x="100" y="65" textAnchor="middle" className="text-xs fill-cyan-400" style={{ fontSize: '10px' }}>
            PUB KEY
          </text>
          
          <circle
            cx="700"
            cy="80"
            r="8"
            fill="rgba(34, 197, 94, 0.2)"
            stroke="#22C55E"
            strokeWidth="2"
            filter="url(#glow)"
            className="fhe-key-indicator"
          />
          <text x="700" y="65" textAnchor="middle" className="text-xs fill-green-400" style={{ fontSize: '10px' }}>
            PRIV KEY
          </text>
        </g>

        {/* Data Labels */}
        <text x="50" y="200" className="text-sm fill-slate-400" style={{ fontSize: '12px' }}>
          Plaintext Input
        </text>
        <text x="400" y="200" textAnchor="middle" className="text-sm fill-blue-400" style={{ fontSize: '12px' }}>
          Homomorphic Operations
        </text>
        <text x="750" y="200" textAnchor="end" className="text-sm fill-purple-400" style={{ fontSize: '12px' }}>
          Encrypted Result
        </text>
      </svg>

      {/* Status Indicators */}
      <div className="absolute top-4 right-4 space-y-2">
        <div className="flex items-center space-x-2 text-xs">
          <div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse"></div>
          <span className="text-cyan-400">Encryption Active</span>
        </div>
        <div className="flex items-center space-x-2 text-xs">
          <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse"></div>
          <span className="text-yellow-400">Computing on Encrypted Data</span>
        </div>
        <div className="flex items-center space-x-2 text-xs">
          <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse"></div>
          <span className="text-purple-400">Privacy Preserved</span>
        </div>
      </div>
    </div>
  );
}