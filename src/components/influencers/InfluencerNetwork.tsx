/**
 * InfluencerNetwork - Interactive network graph of voice relationships
 * Shows connections, influence flow, and community clusters
 */

'use client';

import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { mockDataService } from '@/services/MockDataService';

interface NetworkNode {
    id: string;
    name: string;
    influence: number;
    category: string;
    x: number;
    y: number;
}

interface NetworkEdge {
    source: string;
    target: string;
    weight: number;
    type: 'amplifies' | 'opposes' | 'neutral';
}

// Generate network layout
function generateNetworkLayout(voices: ReturnType<typeof mockDataService.getVoices>): {
    nodes: NetworkNode[];
    edges: NetworkEdge[];
} {
    const nodes: NetworkNode[] = voices.map((voice, i) => {
        const angle = (i / voices.length) * Math.PI * 2;
        const radius = 120 + (voice.influence / 100) * 30;
        return {
            id: voice.id,
            name: voice.name,
            influence: voice.influence,
            category: voice.category,
            x: 200 + radius * Math.cos(angle),
            y: 200 + radius * Math.sin(angle)
        };
    });

    // Generate edges based on shared topics
    const edges: NetworkEdge[] = [];
    for (let i = 0; i < voices.length; i++) {
        for (let j = i + 1; j < voices.length; j++) {
            const sharedTopics = voices[i].topics.filter(t => voices[j].topics.includes(t));
            if (sharedTopics.length > 0) {
                const sentimentDiff = Math.abs(voices[i].sentiment - voices[j].sentiment);
                edges.push({
                    source: voices[i].id,
                    target: voices[j].id,
                    weight: sharedTopics.length / 5,
                    type: sentimentDiff > 0.5 ? 'opposes' : sentimentDiff < 0.2 ? 'amplifies' : 'neutral'
                });
            }
        }
    }

    return { nodes, edges };
}

const categoryColors: Record<string, string> = {
    commentator: '#8b5cf6',
    politician: '#ef4444',
    influencer: '#22c55e',
    journalist: '#3b82f6'
};

interface NetworkVisualizationProps {
    nodes: NetworkNode[];
    edges: NetworkEdge[];
    selectedNode: string | null;
    onNodeSelect: (id: string | null) => void;
}

function NetworkVisualization({ nodes, edges, selectedNode, onNodeSelect }: NetworkVisualizationProps) {
    return (
        <svg viewBox="0 0 400 400" className="w-full h-full">
            {/* Edges */}
            {edges.map((edge, i) => {
                const source = nodes.find(n => n.id === edge.source);
                const target = nodes.find(n => n.id === edge.target);
                if (!source || !target) return null;

                const isHighlighted = selectedNode === source.id || selectedNode === target.id;
                const edgeColor = edge.type === 'amplifies' ? '#22c55e' : edge.type === 'opposes' ? '#ef4444' : '#6b7280';

                return (
                    <motion.line
                        key={`${edge.source}-${edge.target}`}
                        x1={source.x}
                        y1={source.y}
                        x2={target.x}
                        y2={target.y}
                        stroke={edgeColor}
                        strokeWidth={edge.weight * 3}
                        strokeOpacity={isHighlighted ? 0.8 : selectedNode ? 0.1 : 0.3}
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ delay: i * 0.02, duration: 0.3 }}
                    />
                );
            })}

            {/* Nodes */}
            {nodes.map((node, i) => {
                const isSelected = selectedNode === node.id;
                const isConnected = selectedNode && edges.some(
                    e => (e.source === selectedNode && e.target === node.id) ||
                        (e.target === selectedNode && e.source === node.id)
                );
                const opacity = selectedNode ? (isSelected || isConnected ? 1 : 0.2) : 1;

                return (
                    <motion.g
                        key={node.id}
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity }}
                        transition={{ delay: i * 0.05, duration: 0.3 }}
                        style={{ cursor: 'pointer' }}
                        onClick={() => onNodeSelect(isSelected ? null : node.id)}
                    >
                        {/* Glow effect for selected */}
                        {isSelected && (
                            <circle
                                cx={node.x}
                                cy={node.y}
                                r={20 + node.influence / 10}
                                fill={categoryColors[node.category]}
                                fillOpacity={0.3}
                            />
                        )}
                        {/* Node circle */}
                        <circle
                            cx={node.x}
                            cy={node.y}
                            r={10 + node.influence / 15}
                            fill={categoryColors[node.category]}
                            stroke="black"
                            strokeWidth={2}
                        />
                        {/* Label */}
                        <text
                            x={node.x}
                            y={node.y + 25 + node.influence / 15}
                            textAnchor="middle"
                            fontSize="8"
                            fill="white"
                            fillOpacity={opacity}
                        >
                            {node.name.split(' ')[0]}
                        </text>
                    </motion.g>
                );
            })}
        </svg>
    );
}

export function InfluencerNetwork() {
    const [selectedNode, setSelectedNode] = useState<string | null>(null);
    const [filter, setFilter] = useState<string | null>(null);

    const network = useMemo(() => {
        const voices = mockDataService.getVoices();
        const filtered = filter ? voices.filter(v => v.category === filter) : voices;
        return generateNetworkLayout(filtered);
    }, [filter]);

    const selectedVoice = selectedNode ? mockDataService.getVoices().find(v => v.id === selectedNode) : null;
    const connections = selectedNode ? network.edges.filter(e => e.source === selectedNode || e.target === selectedNode) : [];

    return (
        <div className="space-y-4">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500/20 to-blue-500/20 flex items-center justify-center">
                        <span className="text-xl">🕸️</span>
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-white">Influencer Network</h3>
                        <p className="text-xs text-white/40">Relationship mapping</p>
                    </div>
                </div>

                {/* Category filter */}
                <div className="flex gap-1 p-1 bg-white/5 rounded-lg">
                    <button
                        onClick={() => setFilter(null)}
                        className={`px-3 py-1 text-xs font-medium rounded transition-all ${filter === null ? 'bg-white/10 text-white' : 'text-white/50 hover:text-white/70'
                            }`}
                    >
                        All
                    </button>
                    {Object.keys(categoryColors).map((cat) => (
                        <button
                            key={cat}
                            onClick={() => setFilter(cat)}
                            className={`px-3 py-1 text-xs font-medium rounded transition-all capitalize ${filter === cat ? 'bg-white/10 text-white' : 'text-white/50 hover:text-white/70'
                                }`}
                        >
                            {cat}
                        </button>
                    ))}
                </div>
            </div>

            {/* Network visualization */}
            <div className="grid lg:grid-cols-3 gap-4">
                <div className="lg:col-span-2 aspect-square bg-white/[0.02] border border-white/10 rounded-xl overflow-hidden">
                    <NetworkVisualization
                        nodes={network.nodes}
                        edges={network.edges}
                        selectedNode={selectedNode}
                        onNodeSelect={setSelectedNode}
                    />
                </div>

                {/* Info panel */}
                <div className="space-y-4">
                    {selectedVoice ? (
                        <>
                            <div className="p-4 bg-white/[0.03] border border-white/10 rounded-xl">
                                <div className="flex items-center gap-3 mb-3">
                                    <div
                                        className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold"
                                        style={{ backgroundColor: categoryColors[selectedVoice.category] }}
                                    >
                                        {selectedVoice.name.charAt(0)}
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-white">{selectedVoice.name}</h4>
                                        <p className="text-xs text-white/40 capitalize">{selectedVoice.category}</p>
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                    <div className="p-2 bg-white/5 rounded text-center">
                                        <p className="text-lg font-bold text-white">{selectedVoice.influence}</p>
                                        <p className="text-[10px] text-white/40">Influence</p>
                                    </div>
                                    <div className="p-2 bg-white/5 rounded text-center">
                                        <p className="text-lg font-bold text-white">{connections.length}</p>
                                        <p className="text-[10px] text-white/40">Connections</p>
                                    </div>
                                </div>
                            </div>

                            {/* Connections list */}
                            <div className="p-4 bg-white/[0.03] border border-white/10 rounded-xl">
                                <h5 className="text-sm font-semibold text-white/70 mb-3">Connections</h5>
                                <div className="space-y-2 max-h-48 overflow-y-auto">
                                    {connections.map((conn) => {
                                        const otherId = conn.source === selectedNode ? conn.target : conn.source;
                                        const other = network.nodes.find(n => n.id === otherId);
                                        if (!other) return null;

                                        return (
                                            <div
                                                key={otherId}
                                                className="flex items-center justify-between p-2 bg-white/5 rounded cursor-pointer hover:bg-white/10 transition-colors"
                                                onClick={() => setSelectedNode(otherId)}
                                            >
                                                <span className="text-sm text-white">{other.name}</span>
                                                <span className={`text-xs px-2 py-0.5 rounded ${conn.type === 'amplifies' ? 'bg-green-500/20 text-green-400' :
                                                    conn.type === 'opposes' ? 'bg-red-500/20 text-red-400' :
                                                        'bg-gray-500/20 text-gray-400'
                                                    }`}>
                                                    {conn.type}
                                                </span>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="p-6 bg-white/[0.03] border border-white/10 rounded-xl text-center">
                            <p className="text-white/50 text-sm">Click a node to see details</p>
                        </div>
                    )}

                    {/* Legend */}
                    <div className="p-4 bg-white/[0.03] border border-white/10 rounded-xl">
                        <h5 className="text-xs font-semibold text-white/50 mb-2">Legend</h5>
                        <div className="space-y-2">
                            {Object.entries(categoryColors).map(([cat, color]) => (
                                <div key={cat} className="flex items-center gap-2">
                                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: color }} />
                                    <span className="text-xs text-white/60 capitalize">{cat}</span>
                                </div>
                            ))}
                        </div>
                        <div className="mt-3 pt-3 border-t border-white/10 space-y-1">
                            <div className="flex items-center gap-2">
                                <div className="w-8 h-0.5 bg-green-500" />
                                <span className="text-[10px] text-white/40">Amplifies</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-8 h-0.5 bg-red-500" />
                                <span className="text-[10px] text-white/40">Opposes</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-8 h-0.5 bg-gray-500" />
                                <span className="text-[10px] text-white/40">Neutral</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default InfluencerNetwork;
