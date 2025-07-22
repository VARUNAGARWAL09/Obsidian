'use client';

import { useEffect, useState } from 'react';

interface KeyParticle {
  id: number;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  opacity: number;
  size: number;
  color: string;
}

interface VaultDoor {
  rotation: number;
  isOpen: boolean;
}

export function KeyVaultAnimation() {
  const [keyParticles, setKeyParticles] = useState<KeyParticle[]>([]);
  const [vaultDoor, setVaultDoor] = useState<VaultDoor>({ rotation: 0, isOpen: false });
  const [generationPhase, setGenerationPhase] = useState(0);
  const [securityLevel, setSecurityLevel] = useState(0);

  // Initialize key particles
  useEffect(() => {
    const particles: KeyParticle[] = [];
    for (let i = 0; i < 20; i++) {
      particles.push({
        id: i,
        x: 200 + Math.random() * 400,
        y: 100 + Math.random() * 200,
        targetX: 400,
        targetY: 160,
        opacity: Math.random() * 0.8 + 0.2,
        size: Math.random() * 3 + 1,
        color: ['#06B6D4', '#3B82F6', '#8B5CF6', '#F59E0B'][Math.floor(Math.random() * 4)]
      });
    }
    setKeyParticles(particles);
  }, []);

  // Animate key generation process
  useEffect(() => {
    const generationInterval = setInterval(() => {
      setGenerationPhase(prev => (prev + 1) % 4);
      
      // Update security level
      setSecurityLevel(prev => {
        const target = generationPhase === 3 ? 100 : (generationPhase + 1) * 25;
        return prev + (target - prev) * 0.1;
      });

      // Animate particles towards center during generation
      if (generationPhase === 2) {
        setKeyParticles(prev => prev.map(particle => ({
          ...particle,
          targetX: 400 + (Math.random() - 0.5) * 100,
          targetY: 160 + (Math.random() - 0.5) * 100,
          opacity: Math.min(1, particle.opacity + 0.1)
        })));
      }
    }, 3000);

    return () => clearInterval(generationInterval);
  }, [generationPhase]);

  // Animate vault door
  useEffect(() => {
    const doorInterval = setInterval(() => {
      setVaultDoor(prev => ({
        rotation: (prev.rotation + 2) % 360,
        isOpen: generationPhase === 3
      }));
    }, 100);

    return () => clearInterval(doorInterval);
  }, [generationPhase]);

  // Animate particle movement
  useEffect(() => {
    const particleInterval = setInterval(() => {
      setKeyParticles(prev => prev.map(particle => ({
        ...particle,
        x: particle.x + (particle.targetX - particle.x) * 0.05,
        y: particle.y + (particle.targetY - particle.y) * 0.05,
        targetX: particle.targetX + (Math.random() - 0.5) * 2,
        targetY: particle.targetY + (Math.random() - 0.5) * 2
      })));
    }, 50);

    return () => clearInterval(particleInterval);
  }, []);

  const getPhaseDescription = (phase: number) => {
    switch (phase) {
      case 0: return 'Initializing Entropy';
      case 1: return 'Generating Prime Numbers';
      case 2: return 'Computing Key Pairs';
      case 3: return 'Securing in Vault';
      default: return 'Ready';
    }
  };

  return (
    <div className="relative w-full max-w-5xl mx-auto h-80 my-16 overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-gradient-radial from-amber-500/10 via-transparent to-transparent opacity-60"></div>
      
      {/* Main Vault Container */}
      <div className="relative w-full h-full flex items-center justify-center">
        <svg width="800" height="320" className="relative z-10">
          <defs>
            {/* Gradients */}
            <radialGradient id="vaultGradient" cx="50%" cy="50%">
              <stop offset="0%" stopColor="rgba(75, 85, 99, 0.9)" />
              <stop offset="70%" stopColor="rgba(55, 65, 81, 0.7)" />
              <stop offset="100%" stopColor="rgba(31, 41, 55, 0.5)" />
            </radialGradient>
            
            <linearGradient id="doorGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="rgba(156, 163, 175, 0.9)" />
              <stop offset="50%" stopColor="rgba(107, 114, 128, 0.8)" />
              <stop offset="100%" stopColor="rgba(75, 85, 99, 0.7)" />
            </linearGradient>

            <radialGradient id="keyGradient" cx="50%" cy="50%">
              <stop offset="0%" stopColor="rgba(245, 158, 11, 1)" />
              <stop offset="50%" stopColor="rgba(217, 119, 6, 0.8)" />
              <stop offset="100%" stopColor="rgba(180, 83, 9, 0.6)" />
            </radialGradient>

            {/* Filters */}
            <filter id="vaultGlow">
              <feGaussianBlur stdDeviation="4" result="coloredBlur"/>
              <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>

            <filter id="keyGlow">
              <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
              <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>

            <filter id="particleGlow">
              <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
              <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>

          {/* Vault Base Structure */}
          <rect
            x="250"
            y="80"
            width="300"
            height="160"
            rx="20"
            fill="url(#vaultGradient)"
            stroke="rgba(156, 163, 175, 0.6)"
            strokeWidth="3"
            filter="url(#vaultGlow)"
          />

          {/* Vault Door */}
          <g transform={`translate(400, 160)`}>
            {/* Door base */}
            <circle
              r="70"
              fill="url(#doorGradient)"
              stroke="rgba(156, 163, 175, 0.8)"
              strokeWidth="4"
              filter="url(#vaultGlow)"
            />
            
            {/* Door handle/lock mechanism */}
            <g transform={`rotate(${vaultDoor.rotation})`}>
              <circle
                r="25"
                fill="none"
                stroke="rgba(245, 158, 11, 0.8)"
                strokeWidth="3"
                strokeDasharray="8,4"
                filter="url(#keyGlow)"
              />
              
              {/* Lock spokes */}
              {[0, 60, 120, 180, 240, 300].map((angle, i) => (
                <line
                  key={i}
                  x1="0"
                  y1="-15"
                  x2="0"
                  y2="-25"
                  stroke="rgba(245, 158, 11, 0.9)"
                  strokeWidth="2"
                  transform={`rotate(${angle})`}
                  filter="url(#keyGlow)"
                />
              ))}
            </g>

            {/* Central lock indicator */}
            <circle
              r="8"
              fill={vaultDoor.isOpen ? "rgba(34, 197, 94, 0.8)" : "rgba(239, 68, 68, 0.8)"}
              filter="url(#keyGlow)"
            >
              {!vaultDoor.isOpen && (
                <animate
                  attributeName="r"
                  values="8;10;8"
                  dur="2s"
                  repeatCount="indefinite"
                />
              )}
            </circle>
          </g>

          {/* Key Generation Particles */}
          {keyParticles.map((particle) => (
            <circle
              key={particle.id}
              cx={particle.x}
              cy={particle.y}
              r={particle.size}
              fill={particle.color}
              opacity={particle.opacity}
              filter="url(#particleGlow)"
            >
              <animate
                attributeName="opacity"
                values={`${particle.opacity};${Math.min(1, particle.opacity + 0.3)};${particle.opacity}`}
                dur="2s"
                repeatCount="indefinite"
              />
            </circle>
          ))}

          {/* Generated Key Symbol (when vault is open) */}
          {vaultDoor.isOpen && (
            <g transform="translate(400, 160)">
              {/* Key body */}
              <rect
                x="-15"
                y="-3"
                width="30"
                height="6"
                rx="3"
                fill="url(#keyGradient)"
                filter="url(#keyGlow)"
              >
                <animate
                  attributeName="opacity"
                  values="0.6;1;0.6"
                  dur="2s"
                  repeatCount="indefinite"
                />
              </rect>
              
              {/* Key head */}
              <circle
                cx="-15"
                cy="0"
                r="8"
                fill="url(#keyGradient)"
                filter="url(#keyGlow)"
              >
                <animate
                  attributeName="opacity"
                  values="0.6;1;0.6"
                  dur="2s"
                  repeatCount="indefinite"
                />
              </circle>
              
              {/* Key teeth */}
              <rect x="10" y="-3" width="4" height="3" fill="url(#keyGradient)" filter="url(#keyGlow)" />
              <rect x="10" y="0" width="6" height="3" fill="url(#keyGradient)" filter="url(#keyGlow)" />
            </g>
          )}

          {/* Security Level Indicator */}
          <g transform="translate(100, 200)">
            <rect
              x="0"
              y="0"
              width="120"
              height="8"
              rx="4"
              fill="rgba(55, 65, 81, 0.8)"
              stroke="rgba(156, 163, 175, 0.4)"
              strokeWidth="1"
            />
            <rect
              x="2"
              y="2"
              width={`${(securityLevel / 100) * 116}`}
              height="4"
              rx="2"
              fill="url(#keyGradient)"
              filter="url(#keyGlow)"
            >
              <animate
                attributeName="width"
                values={`${(securityLevel / 100) * 116};${Math.min(116, (securityLevel / 100) * 116 + 10)};${(securityLevel / 100) * 116}`}
                dur="1s"
                repeatCount="indefinite"
              />
            </rect>
          </g>

          {/* Process Labels */}
          <text x="400" y="50" textAnchor="middle" className="text-sm font-medium fill-slate-300">
            {getPhaseDescription(generationPhase)}
          </text>
          
          <text x="100" y="195" className="text-xs fill-slate-400">
            Security Level: {Math.round(securityLevel)}%
          </text>
        </svg>

        {/* Status Indicators */}
        <div className="absolute top-4 right-4 space-y-2">
          <div className="flex items-center space-x-2 text-xs">
            <div className={`w-2 h-2 rounded-full animate-pulse ${generationPhase === 0 ? 'bg-yellow-400' : 'bg-slate-600'}`}></div>
            <span className={generationPhase === 0 ? 'text-yellow-400' : 'text-slate-400'}>Entropy Generation</span>
          </div>
          <div className="flex items-center space-x-2 text-xs">
            <div className={`w-2 h-2 rounded-full animate-pulse ${generationPhase === 1 ? 'bg-blue-400' : 'bg-slate-600'}`}></div>
            <span className={generationPhase === 1 ? 'text-blue-400' : 'text-slate-400'}>Prime Computation</span>
          </div>
          <div className="flex items-center space-x-2 text-xs">
            <div className={`w-2 h-2 rounded-full animate-pulse ${generationPhase === 2 ? 'bg-purple-400' : 'bg-slate-600'}`}></div>
            <span className={generationPhase === 2 ? 'text-purple-400' : 'text-slate-400'}>Key Assembly</span>
          </div>
          <div className="flex items-center space-x-2 text-xs">
            <div className={`w-2 h-2 rounded-full animate-pulse ${generationPhase === 3 ? 'bg-green-400' : 'bg-slate-600'}`}></div>
            <span className={generationPhase === 3 ? 'text-green-400' : 'text-slate-400'}>Vault Storage</span>
          </div>
        </div>

        {/* Vault Stats */}
        <div className="absolute bottom-4 left-4 space-y-1 text-xs">
          <div className="text-slate-400">Cryptographic Vault</div>
          <div className="text-amber-400 font-mono">RSA-4096 Keys</div>
          <div className="text-green-400 font-mono">Quantum Resistant</div>
          <div className="text-cyan-400 font-mono">AES-256 Encrypted</div>
        </div>
      </div>

      {/* Floating Security Elements */}
      <div className="absolute top-16 left-16 w-1 h-1 bg-amber-400 rounded-full animate-ping opacity-60" />
      <div className="absolute top-28 right-28 w-1.5 h-1.5 bg-yellow-400 rounded-full animate-pulse opacity-40" />
      <div className="absolute bottom-24 left-24 w-1 h-1 bg-orange-400 rounded-full animate-ping opacity-50" />
      <div className="absolute bottom-16 right-16 w-2 h-2 bg-amber-400 rounded-full animate-pulse opacity-30" />
    </div>
  );
}