'use client';

import { useEffect, useState } from 'react';

interface Block {
  id: number;
  y: number;
  timestamp: string;
  transactions: number;
  hash: string;
  active: boolean;
}

interface Transaction {
  id: number;
  fromBlock: number;
  toBlock: number;
  progress: number;
  type: 'fhe' | 'standard' | 'key';
}

export function BlockchainLedger() {
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [chainOffset, setChainOffset] = useState(0);

  // Initialize blockchain with blocks
  useEffect(() => {
    const initialBlocks: Block[] = [];
    for (let i = 0; i < 8; i++) {
      initialBlocks.push({
        id: i,
        y: 150,
        timestamp: new Date(Date.now() - (7 - i) * 60000).toLocaleTimeString(),
        transactions: Math.floor(Math.random() * 10) + 1,
        hash: `0x${Math.random().toString(16).substr(2, 8)}`,
        active: i === 7
      });
    }
    setBlocks(initialBlocks);
  }, []);

  // Animate chain movement and add new blocks
  useEffect(() => {
    const chainInterval = setInterval(() => {
      setChainOffset(prev => (prev + 0.5) % 120);
      
      // Occasionally add a new block
      if (Math.random() < 0.1) {
        setBlocks(prev => {
          const newBlocks = [...prev];
          const lastBlock = newBlocks[newBlocks.length - 1];
          
          // Add new block
          newBlocks.push({
            id: lastBlock.id + 1,
            y: 150,
            timestamp: new Date().toLocaleTimeString(),
            transactions: Math.floor(Math.random() * 10) + 1,
            hash: `0x${Math.random().toString(16).substr(2, 8)}`,
            active: true
          });
          
          // Mark previous block as inactive
          if (newBlocks.length > 1) {
            newBlocks[newBlocks.length - 2].active = false;
          }
          
          // Keep only last 8 blocks visible
          return newBlocks.slice(-8);
        });
      }
    }, 100);

    return () => clearInterval(chainInterval);
  }, []);

  // Generate transactions between blocks
  useEffect(() => {
    const transactionInterval = setInterval(() => {
      if (blocks.length > 1) {
        const fromBlock = Math.floor(Math.random() * (blocks.length - 1));
        const toBlock = fromBlock + 1;
        const transactionTypes = ['fhe', 'standard', 'key'] as const;
        
        const newTransaction: Transaction = {
          id: Date.now() + Math.random(),
          fromBlock,
          toBlock,
          progress: 0,
          type: transactionTypes[Math.floor(Math.random() * transactionTypes.length)]
        };
        
        setTransactions(prev => [...prev, newTransaction]);
      }
    }, 2000);

    return () => clearInterval(transactionInterval);
  }, [blocks.length]);

  // Animate transaction progress
  useEffect(() => {
    const animationInterval = setInterval(() => {
      setTransactions(prev => 
        prev.map(tx => ({
          ...tx,
          progress: tx.progress + 2
        })).filter(tx => tx.progress <= 100)
      );
    }, 50);

    return () => clearInterval(animationInterval);
  }, []);

  const getTransactionColor = (type: string) => {
    switch (type) {
      case 'fhe': return '#06B6D4'; // Cyan for FHE transactions
      case 'key': return '#F59E0B'; // Amber for key operations
      default: return '#8B5CF6'; // Purple for standard transactions
    }
  };

  return (
    <div className="relative w-full max-w-6xl mx-auto h-80 my-16 overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-gradient-radial from-blue-500/10 via-transparent to-transparent opacity-60"></div>
      
      {/* Main Blockchain Container */}
      <div className="relative w-full h-full flex items-center justify-center">
        <svg width="100%" height="320" className="relative z-10">
          <defs>
            {/* Gradients for blocks */}
            <linearGradient id="blockGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="rgba(59, 130, 246, 0.8)" />
              <stop offset="50%" stopColor="rgba(37, 99, 235, 0.6)" />
              <stop offset="100%" stopColor="rgba(29, 78, 216, 0.4)" />
            </linearGradient>
            
            <linearGradient id="activeBlockGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="rgba(6, 182, 212, 1)" />
              <stop offset="50%" stopColor="rgba(8, 145, 178, 0.8)" />
              <stop offset="100%" stopColor="rgba(14, 116, 144, 0.6)" />
            </linearGradient>

            {/* Glow filters */}
            <filter id="blockGlow">
              <feGaussianBlur stdDeviation="4" result="coloredBlur"/>
              <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>

            <filter id="transactionGlow">
              <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
              <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>

          {/* Chain connections */}
          {blocks.map((block, index) => {
            if (index === blocks.length - 1) return null;
            
            const blockRenderX = index * 120 + 50 - chainOffset;
            const nextBlockRenderX = (index + 1) * 120 + 50 - chainOffset;
            
            return (
              <line
                key={`connection-${block.id}`}
                x1={blockRenderX + 50}
                y1={block.y}
                x2={nextBlockRenderX - 50}
                y2={block.y}
                stroke="rgba(59, 130, 246, 0.6)"
                strokeWidth="3"
                strokeDasharray="8,4"
                filter="url(#blockGlow)"
              >
                <animate
                  attributeName="stroke-dashoffset"
                  values="0;12;0"
                  dur="2s"
                  repeatCount="indefinite"
                />
              </line>
            );
          })}

          {/* Blockchain blocks */}
          {blocks.map((block, index) => {
            const blockRenderX = index * 120 + 50 - chainOffset;
            
            return (
              <g key={block.id}>
                {/* Block shadow */}
                <rect
                  x={blockRenderX - 48}
                  y={block.y - 38}
                  width="96"
                  height="76"
                  rx="8"
                  fill="rgba(0, 0, 0, 0.3)"
                  transform="translate(4, 4)"
                />
                
                {/* Main block */}
                <rect
                  x={blockRenderX - 48}
                  y={block.y - 38}
                  width="96"
                  height="76"
                  rx="8"
                  fill={block.active ? "url(#activeBlockGradient)" : "url(#blockGradient)"}
                  stroke={block.active ? "#06B6D4" : "#3B82F6"}
                  strokeWidth="2"
                  filter="url(#blockGlow)"
                >
                  {block.active && (
                    <animate
                      attributeName="stroke-width"
                      values="2;4;2"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  )}
                </rect>

                {/* Block number */}
                <text
                  x={blockRenderX}
                  y={block.y - 15}
                  textAnchor="middle"
                  className="text-xs font-bold fill-white"
                  style={{ fontSize: '10px' }}
                >
                  #{block.id}
                </text>

                {/* Transaction count */}
                <text
                  x={blockRenderX}
                  y={block.y}
                  textAnchor="middle"
                  className="text-xs fill-cyan-200"
                  style={{ fontSize: '8px' }}
                >
                  {block.transactions} txs
                </text>

                {/* Hash preview */}
                <text
                  x={blockRenderX}
                  y={block.y + 15}
                  textAnchor="middle"
                  className="text-xs fill-slate-300 code-font"
                  style={{ fontSize: '7px' }}
                >
                  {block.hash}
                </text>

                {/* Active block pulse */}
                {block.active && (
                  <circle
                    cx={blockRenderX}
                    cy={block.y - 50}
                    r="4"
                    fill="#06B6D4"
                    filter="url(#blockGlow)"
                  >
                    <animate
                      attributeName="r"
                      values="4;8;4"
                      dur="1.5s"
                      repeatCount="indefinite"
                    />
                    <animate
                      attributeName="opacity"
                      values="1;0.3;1"
                      dur="1.5s"
                      repeatCount="indefinite"
                    />
                  </circle>
                )}
              </g>
            );
          })}

          {/* Transaction flows */}
          {transactions.map((tx) => {
            if (tx.fromBlock >= blocks.length || tx.toBlock >= blocks.length) return null;
            
            const fromBlockRenderX = tx.fromBlock * 120 + 50 - chainOffset;
            const toBlockRenderX = tx.toBlock * 120 + 50 - chainOffset;
            const progress = tx.progress / 100;
            
            const startX = fromBlockRenderX + 48;
            const endX = toBlockRenderX - 48;
            const currentX = startX + (endX - startX) * progress;
            
            return (
              <g key={tx.id}>
                {/* Transaction trail */}
                <line
                  x1={startX}
                  y1={blocks[tx.fromBlock].y - 60}
                  x2={currentX}
                  y2={blocks[tx.fromBlock].y - 60}
                  stroke={getTransactionColor(tx.type)}
                  strokeWidth="2"
                  opacity="0.6"
                  filter="url(#transactionGlow)"
                />
                
                {/* Transaction particle */}
                <circle
                  cx={currentX}
                  cy={blocks[tx.fromBlock].y - 60}
                  r="3"
                  fill={getTransactionColor(tx.type)}
                  filter="url(#transactionGlow)"
                >
                  <animate
                    attributeName="r"
                    values="3;5;3"
                    dur="0.8s"
                    repeatCount="indefinite"
                  />
                </circle>
              </g>
            );
          })}
        </svg>

        {/* Status Indicators */}
        <div className="absolute top-4 right-4 space-y-2">
          <div className="flex items-center space-x-2 text-xs">
            <div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse"></div>
            <span className="text-cyan-400">Active Mining</span>
          </div>
          <div className="flex items-center space-x-2 text-xs">
            <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
            <span className="text-blue-400">Block Validation</span>
          </div>
          <div className="flex items-center space-x-2 text-xs">
            <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse"></div>
            <span className="text-purple-400">Transaction Flow</span>
          </div>
        </div>

        {/* Network Stats */}
        <div className="absolute bottom-4 left-4 space-y-1 text-xs">
          <div className="text-slate-400">Blockchain Network</div>
          <div className="text-cyan-400 font-mono">{blocks.length} Blocks</div>
          <div className="text-blue-400 font-mono">{transactions.length} Active Txs</div>
          <div className="text-green-400 font-mono">99.9% Uptime</div>
        </div>
      </div>

      {/* Floating Elements */}
      <div className="absolute top-12 left-12 w-1 h-1 bg-blue-400 rounded-full animate-ping opacity-60" />
      <div className="absolute top-24 right-24 w-1.5 h-1.5 bg-cyan-400 rounded-full animate-pulse opacity-40" />
      <div className="absolute bottom-20 left-20 w-1 h-1 bg-purple-400 rounded-full animate-ping opacity-50" />
      <div className="absolute bottom-12 right-12 w-2 h-2 bg-blue-400 rounded-full animate-pulse opacity-30" />
    </div>
  );
}