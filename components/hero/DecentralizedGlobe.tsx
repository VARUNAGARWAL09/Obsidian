'use client';

import { useEffect, useState } from 'react';

interface Node {
  id: number;
  x: number;
  y: number;
  z: number;
  lat: number;
  lng: number;
  active: boolean;
  connections: number[];
}

export function DecentralizedGlobe() {
  const [rotation, setRotation] = useState(0);
  const [activeNodes, setActiveNodes] = useState<number[]>([]);

  // Generate network nodes positioned around the globe
  const nodes: Node[] = [
    { id: 1, x: 0, y: -80, z: 0, lat: 90, lng: 0, active: true, connections: [2, 3, 8] },
    { id: 2, x: 60, y: -40, z: 40, lat: 45, lng: 45, active: true, connections: [1, 4, 5] },
    { id: 3, x: -60, y: -40, z: 40, lat: 45, lng: -45, active: true, connections: [1, 6, 7] },
    { id: 4, x: 80, y: 0, z: 0, lat: 0, lng: 90, active: true, connections: [2, 5, 9] },
    { id: 5, x: 40, y: 0, z: 70, lat: 0, lng: 60, active: true, connections: [2, 4, 6] },
    { id: 6, x: -40, y: 0, z: 70, lat: 0, lng: -60, active: true, connections: [3, 5, 7] },
    { id: 7, x: -80, y: 0, z: 0, lat: 0, lng: -90, active: true, connections: [3, 6, 10] },
    { id: 8, x: 0, y: 40, z: -80, lat: -30, lng: 0, active: true, connections: [1, 9, 10] },
    { id: 9, x: 60, y: 40, z: -40, lat: -30, lng: 45, active: true, connections: [4, 8, 11] },
    { id: 10, x: -60, y: 40, z: -40, lat: -30, lng: -45, active: true, connections: [7, 8, 12] },
    { id: 11, x: 40, y: 70, z: 40, lat: -60, lng: 30, active: true, connections: [9, 12] },
    { id: 12, x: -40, y: 70, z: 40, lat: -60, lng: -30, active: true, connections: [10, 11] },
  ];

  useEffect(() => {
    // Continuous rotation
    const rotationInterval = setInterval(() => {
      setRotation(prev => (prev + 0.5) % 360);
    }, 50);

    // Animate active nodes
    const nodeInterval = setInterval(() => {
      setActiveNodes(prev => {
        const newActive = [...prev];
        const randomNode = Math.floor(Math.random() * nodes.length) + 1;
        if (!newActive.includes(randomNode)) {
          newActive.push(randomNode);
        }
        if (newActive.length > 6) {
          newActive.shift();
        }
        return newActive;
      });
    }, 1500);

    return () => {
      clearInterval(rotationInterval);
      clearInterval(nodeInterval);
    };
  }, []);

  const projectNode = (node: Node, rotation: number) => {
    const rad = (rotation * Math.PI) / 180;
    const x = node.x * Math.cos(rad) - node.z * Math.sin(rad);
    const z = node.x * Math.sin(rad) + node.z * Math.cos(rad);
    const scale = (z + 100) / 200; // Perspective scaling
    return {
      x: x * scale + 200,
      y: node.y * scale + 150,
      scale: Math.max(0.3, scale),
      visible: z > -80
    };
  };

  return (
    <div className="relative w-full max-w-5xl mx-auto h-80 my-16 overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-gradient-radial from-cyan-500/10 via-transparent to-transparent opacity-60"></div>
      
      {/* Main Globe Container */}
      <div className="relative w-full h-full flex items-center justify-center">
        <svg width="400" height="300" className="relative z-10">
          <defs>
            {/* Gradients and Filters */}
            <radialGradient id="globeGradient" cx="50%" cy="30%">
              <stop offset="0%" stopColor="rgba(6, 182, 212, 0.1)" />
              <stop offset="70%" stopColor="rgba(59, 130, 246, 0.05)" />
              <stop offset="100%" stopColor="rgba(15, 23, 42, 0.8)" />
            </radialGradient>
            
            <filter id="nodeGlow">
              <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
              <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
            
            <filter id="connectionGlow">
              <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
              <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>

            {/* Globe wireframe pattern */}
            <pattern id="globeWireframe" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
              <circle cx="20" cy="20" r="18" fill="none" stroke="rgba(6, 182, 212, 0.2)" strokeWidth="0.5"/>
              <path d="M0,20 L40,20 M20,0 L20,40" stroke="rgba(6, 182, 212, 0.15)" strokeWidth="0.5"/>
            </pattern>
          </defs>

          {/* Globe Base */}
          <circle
            cx="200"
            cy="150"
            r="90"
            fill="url(#globeGradient)"
            stroke="rgba(6, 182, 212, 0.3)"
            strokeWidth="1"
            strokeDasharray="4,2"
            className="animate-pulse"
          />
          
          {/* Globe Wireframe Overlay */}
          <circle
            cx="200"
            cy="150"
            r="88"
            fill="url(#globeWireframe)"
            opacity="0.6"
            style={{
              transform: `rotate(${rotation}deg)`,
              transformOrigin: '200px 150px'
            }}
          />

          {/* Latitude Lines */}
          {[-60, -30, 0, 30, 60].map((lat, i) => (
            <ellipse
              key={`lat-${i}`}
              cx="200"
              cy="150"
              rx={90 * Math.cos((lat * Math.PI) / 180)}
              ry="4"
              fill="none"
              stroke="rgba(6, 182, 212, 0.2)"
              strokeWidth="0.5"
              transform={`translate(0, ${lat * 0.8})`}
              opacity="0.6"
            />
          ))}

          {/* Connection Lines */}
          {nodes.map(node => {
            const projectedNode = projectNode(node, rotation);
            if (!projectedNode.visible) return null;

            return node.connections.map(connId => {
              const connectedNode = nodes.find(n => n.id === connId);
              if (!connectedNode) return null;

              const projectedConn = projectNode(connectedNode, rotation);
              if (!projectedConn.visible) return null;

              const isActive = activeNodes.includes(node.id) || activeNodes.includes(connId);
              
              return (
                <line
                  key={`conn-${node.id}-${connId}`}
                  x1={projectedNode.x}
                  y1={projectedNode.y}
                  x2={projectedConn.x}
                  y2={projectedConn.y}
                  stroke={isActive ? "#06B6D4" : "rgba(6, 182, 212, 0.3)"}
                  strokeWidth={isActive ? "2" : "1"}
                  strokeDasharray={isActive ? "none" : "3,3"}
                  filter={isActive ? "url(#connectionGlow)" : "none"}
                  opacity={isActive ? "0.8" : "0.4"}
                >
                  {isActive && (
                    <animate
                      attributeName="stroke-dasharray"
                      values="0,100;50,50;100,0"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  )}
                </line>
              );
            });
          })}

          {/* Network Nodes */}
          {nodes.map(node => {
            const projected = projectNode(node, rotation);
            if (!projected.visible) return null;

            const isActive = activeNodes.includes(node.id);
            const nodeSize = 3 + (isActive ? 2 : 0);

            return (
              <g key={`node-${node.id}`}>
                {/* Node Pulse Ring */}
                {isActive && (
                  <circle
                    cx={projected.x}
                    cy={projected.y}
                    r={nodeSize + 4}
                    fill="none"
                    stroke="#06B6D4"
                    strokeWidth="1"
                    opacity="0.6"
                  >
                    <animate
                      attributeName="r"
                      values={`${nodeSize + 2};${nodeSize + 8};${nodeSize + 2}`}
                      dur="2s"
                      repeatCount="indefinite"
                    />
                    <animate
                      attributeName="opacity"
                      values="0.8;0.2;0.8"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  </circle>
                )}
                
                {/* Main Node */}
                <circle
                  cx={projected.x}
                  cy={projected.y}
                  r={nodeSize * projected.scale}
                  fill={isActive ? "#06B6D4" : "#64748B"}
                  filter={isActive ? "url(#nodeGlow)" : "none"}
                  opacity={projected.scale}
                >
                  {isActive && (
                    <animate
                      attributeName="fill"
                      values="#06B6D4;#3B82F6;#06B6D4"
                      dur="1.5s"
                      repeatCount="indefinite"
                    />
                  )}
                </circle>
                
                {/* Node Core */}
                <circle
                  cx={projected.x}
                  cy={projected.y}
                  r={(nodeSize - 1) * projected.scale}
                  fill={isActive ? "#FFFFFF" : "#94A3B8"}
                  opacity={isActive ? "0.8" : "0.6"}
                />
              </g>
            );
          })}

          {/* Data Flow Particles */}
          {activeNodes.slice(0, 3).map((nodeId, i) => {
            const node = nodes.find(n => n.id === nodeId);
            if (!node || node.connections.length === 0) return null;

            const targetId = node.connections[0];
            const targetNode = nodes.find(n => n.id === targetId);
            if (!targetNode) return null;

            const startProjected = projectNode(node, rotation);
            const endProjected = projectNode(targetNode, rotation);

            if (!startProjected.visible || !endProjected.visible) return null;

            return (
              <circle
                key={`particle-${nodeId}-${i}`}
                r="1.5"
                fill="#F59E0B"
                filter="url(#nodeGlow)"
              >
                <animateMotion
                  dur="3s"
                  repeatCount="indefinite"
                  begin={`${i * 0.5}s`}
                >
                  <mpath href={`#path-${nodeId}-${targetId}`} />
                </animateMotion>
              </circle>
            );
          })}

          {/* Hidden paths for particle animation */}
          {activeNodes.slice(0, 3).map((nodeId) => {
            const node = nodes.find(n => n.id === nodeId);
            if (!node || node.connections.length === 0) return null;

            const targetId = node.connections[0];
            const targetNode = nodes.find(n => n.id === targetId);
            if (!targetNode) return null;

            const startProjected = projectNode(node, rotation);
            const endProjected = projectNode(targetNode, rotation);

            return (
              <path
                key={`path-${nodeId}-${targetId}`}
                id={`path-${nodeId}-${targetId}`}
                d={`M ${startProjected.x} ${startProjected.y} L ${endProjected.x} ${endProjected.y}`}
                fill="none"
                opacity="0"
              />
            );
          })}
        </svg>

        {/* Status Indicators */}
        <div className="absolute top-4 right-4 space-y-2">
          <div className="flex items-center space-x-2 text-xs">
            <div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse"></div>
            <span className="text-cyan-400">Network Active</span>
          </div>
          <div className="flex items-center space-x-2 text-xs">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
            <span className="text-green-400">{activeNodes.length} Nodes Online</span>
          </div>
          <div className="flex items-center space-x-2 text-xs">
            <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse"></div>
            <span className="text-yellow-400">FHE Processing</span>
          </div>
        </div>

        {/* Network Stats */}
        <div className="absolute bottom-4 left-4 space-y-1 text-xs">
          <div className="text-slate-400">Global Network</div>
          <div className="text-cyan-400 font-mono">{nodes.length} Validators</div>
          <div className="text-green-400 font-mono">99.9% Uptime</div>
        </div>
      </div>

      {/* Floating Elements */}
      <div className="absolute top-10 left-10 w-1 h-1 bg-cyan-400 rounded-full animate-ping opacity-60" />
      <div className="absolute top-20 right-20 w-1.5 h-1.5 bg-blue-400 rounded-full animate-pulse opacity-40" />
      <div className="absolute bottom-16 left-16 w-1 h-1 bg-purple-400 rounded-full animate-ping opacity-50" />
      <div className="absolute bottom-10 right-10 w-2 h-2 bg-green-400 rounded-full animate-pulse opacity-30" />
    </div>
  );
}