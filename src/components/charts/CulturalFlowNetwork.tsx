'use client';

import { useEffect, useRef, useState, useMemo } from 'react';
import * as d3 from 'd3';
import { motion, AnimatePresence } from 'framer-motion';

// =============================================================================
// TYPES
// =============================================================================

type NodeType = 'voice' | 'topic' | 'audience' | 'platform';

export interface FlowNode {
    id: string;
    label: string;
    type: NodeType;
    influence: number;     // 0-1, affects node size
    momentum?: number;     // -1 to 1, velocity
}

export interface FlowEdge {
    source: string;
    target: string;
    weight: number;        // Edge thickness
    sentiment?: number;    // -1 to 1
}

interface PremiumFlowNetworkProps {
    nodes: FlowNode[];
    edges: FlowEdge[];
    width?: number;
    height?: number;
    onNodeClick?: (node: FlowNode) => void;
    className?: string;
}

// =============================================================================
// PREMIUM DESIGN SYSTEM
// =============================================================================

const THEME = {
    background: '#000000',
    surface: 'rgba(0, 0, 0, 0.85)',
    surfaceHover: 'rgba(0, 0, 0, 0.95)',
    glassBorder: 'rgba(255, 255, 255, 0.08)',
    glassBorderHover: 'rgba(255, 255, 255, 0.2)',

    nodeTypes: {
        voice: {
            color: '#f97316',
            glow: 'rgba(249, 115, 22, 0.6)',
            gradient: ['#f97316', '#ea580c'],
        },
        topic: {
            color: '#8b5cf6',
            glow: 'rgba(139, 92, 246, 0.6)',
            gradient: ['#8b5cf6', '#7c3aed'],
        },
        audience: {
            color: '#22c55e',
            glow: 'rgba(34, 197, 94, 0.6)',
            gradient: ['#22c55e', '#16a34a'],
        },
        platform: {
            color: '#06b6d4',
            glow: 'rgba(6, 182, 212, 0.6)',
            gradient: ['#06b6d4', '#0891b2'],
        },
    },

    edgeSentiment: {
        positive: '#22c55e',
        negative: '#ef4444',
        neutral: '#64748b',
    },

    textPrimary: '#ffffff',
    textSecondary: 'rgba(255, 255, 255, 0.7)',
    textMuted: 'rgba(255, 255, 255, 0.4)',
};

// =============================================================================
// TOOLTIP
// =============================================================================

interface TooltipData {
    node: FlowNode;
    x: number;
    y: number;
}

function FlowTooltip({ node, x, y }: TooltipData) {
    const typeColor = THEME.nodeTypes[node.type].color;
    const momentum = node.momentum || 0;
    const momentumLabel = momentum > 0.1 ? 'Rising' : momentum < -0.1 ? 'Declining' : 'Stable';
    const momentumColor = momentum > 0.1 ? '#22c55e' : momentum < -0.1 ? '#ef4444' : '#eab308';

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 4 }}
            transition={{ type: 'spring', stiffness: 400, damping: 25 }}
            className="fixed z-[100] pointer-events-none"
            style={{ left: x + 20, top: y - 15 }}
        >
            <div
                className="relative px-4 py-3 rounded-xl overflow-hidden min-w-[180px]"
                style={{
                    background: THEME.surface,
                    backdropFilter: 'blur(40px) saturate(180%)',
                    WebkitBackdropFilter: 'blur(40px) saturate(180%)',
                    border: `1px solid ${THEME.glassBorderHover}`,
                    boxShadow: `0 20px 40px rgba(0,0,0,0.7), 0 0 60px ${THEME.nodeTypes[node.type].glow}`,
                }}
            >
                {/* Top glint */}
                <div className="absolute inset-x-0 top-0 h-px" style={{ background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.2) 50%, transparent 100%)' }} />

                <div className="relative z-10 space-y-2">
                    <div className="flex items-center gap-2">
                        <div className="w-2.5 h-2.5 rounded-full" style={{ background: typeColor, boxShadow: `0 0 10px ${THEME.nodeTypes[node.type].glow}` }} />
                        <span className="font-semibold text-white">{node.label}</span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-sm">
                        <div>
                            <div className="text-[10px] uppercase tracking-widest text-white/40">Type</div>
                            <div className="capitalize" style={{ color: typeColor }}>{node.type}</div>
                        </div>
                        <div>
                            <div className="text-[10px] uppercase tracking-widest text-white/40">Influence</div>
                            <div className="text-white">{(node.influence * 100).toFixed(0)}%</div>
                        </div>
                        <div className="col-span-2">
                            <div className="text-[10px] uppercase tracking-widest text-white/40">Momentum</div>
                            <div className="flex items-center gap-1" style={{ color: momentumColor }}>
                                {momentumLabel}
                                <span>{momentum > 0 ? '↑' : momentum < 0 ? '↓' : '→'}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
    );
}

// =============================================================================
// LEGEND
// =============================================================================

function FlowLegend() {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="absolute bottom-4 left-4 px-4 py-3 rounded-xl"
            style={{
                background: THEME.surface,
                backdropFilter: 'blur(40px)',
                border: `1px solid ${THEME.glassBorder}`,
            }}
        >
            <div className="absolute inset-x-0 top-0 h-px rounded-t-xl" style={{ background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.1) 50%, transparent 100%)' }} />

            <div className="relative z-10 space-y-2">
                <div className="text-[10px] uppercase tracking-widest text-white/40 font-medium">Node Types</div>
                <div className="flex flex-wrap gap-3">
                    {Object.entries(THEME.nodeTypes).map(([type, { color }]) => (
                        <div key={type} className="flex items-center gap-1.5">
                            <div className="w-2 h-2 rounded-full" style={{ background: color, boxShadow: `0 0 6px ${color}60` }} />
                            <span className="text-[10px] text-white/50 capitalize">{type}</span>
                        </div>
                    ))}
                </div>
            </div>
        </motion.div>
    );
}

// =============================================================================
// MAIN COMPONENT
// =============================================================================

export function PremiumFlowNetwork({
    nodes,
    edges,
    width = 800,
    height = 500,
    onNodeClick,
    className = '',
}: PremiumFlowNetworkProps) {
    const svgRef = useRef<SVGSVGElement>(null);
    const [tooltip, setTooltip] = useState<TooltipData | null>(null);

    // Node radius scale
    const radiusScale = useMemo(() => {
        return d3.scaleSqrt()
            .domain([0, 1])
            .range([20, 55]);
    }, []);

    // D3 Force Simulation
    useEffect(() => {
        if (!svgRef.current || nodes.length === 0) return;

        const svg = d3.select(svgRef.current);
        svg.selectAll('*').remove();

        const defs = svg.append('defs');

        // Create radial gradients for each node type
        Object.entries(THEME.nodeTypes).forEach(([type, { color, glow, gradient }]) => {
            // Radial glow gradient
            const radGrad = defs.append('radialGradient')
                .attr('id', `node-glow-${type}`)
                .attr('cx', '50%').attr('cy', '50%').attr('r', '50%');
            radGrad.append('stop').attr('offset', '0%').attr('stop-color', color).attr('stop-opacity', 0.7);
            radGrad.append('stop').attr('offset', '50%').attr('stop-color', color).attr('stop-opacity', 0.2);
            radGrad.append('stop').attr('offset', '100%').attr('stop-color', color).attr('stop-opacity', 0);

            // Glow filter
            const filter = defs.append('filter')
                .attr('id', `glow-filter-${type}`)
                .attr('x', '-100%').attr('y', '-100%')
                .attr('width', '300%').attr('height', '300%');
            filter.append('feGaussianBlur').attr('in', 'SourceGraphic').attr('stdDeviation', '12');
            filter.append('feFlood').attr('flood-color', glow);
            filter.append('feComposite').attr('in2', 'SourceGraphic').attr('operator', 'in');
            const merge = filter.append('feMerge');
            merge.append('feMergeNode');
            merge.append('feMergeNode').attr('in', 'SourceGraphic');

            // Surface gradient for glass look
            const surfGrad = defs.append('linearGradient')
                .attr('id', `node-surface-${type}`)
                .attr('x1', '0%').attr('y1', '0%').attr('x2', '0%').attr('y2', '100%');
            surfGrad.append('stop').attr('offset', '0%').attr('stop-color', gradient[0]).attr('stop-opacity', 0.3);
            surfGrad.append('stop').attr('offset', '100%').attr('stop-color', gradient[1]).attr('stop-opacity', 0.1);
        });

        // Edge gradient
        defs.append('linearGradient')
            .attr('id', 'edge-gradient')
            .attr('gradientUnits', 'userSpaceOnUse');

        // Arrow marker
        defs.append('marker')
            .attr('id', 'arrowhead')
            .attr('viewBox', '-5 -5 10 10')
            .attr('refX', 20)
            .attr('refY', 0)
            .attr('markerWidth', 6)
            .attr('markerHeight', 6)
            .attr('orient', 'auto')
            .append('path')
            .attr('d', 'M-3,-3L3,0L-3,3')
            .attr('fill', 'rgba(255,255,255,0.3)');

        const g = svg.append('g')
            .attr('transform', `translate(${width / 2}, ${height / 2})`);

        // Prepare simulation nodes
        const simNodes = nodes.map(n => ({
            ...n,
            radius: radiusScale(n.influence),
            x: (Math.random() - 0.5) * width * 0.5,
            y: (Math.random() - 0.5) * height * 0.5,
        }));

        // Create node lookup
        const nodeById = new Map(simNodes.map(n => [n.id, n]));

        // Prepare edges
        const simEdges = edges.map(e => ({
            ...e,
            sourceNode: nodeById.get(e.source),
            targetNode: nodeById.get(e.target),
        })).filter(e => e.sourceNode && e.targetNode);

        // Build links for simulation using string IDs
        const simLinks = simEdges.map(e => ({
            source: e.source,
            target: e.target,
            sentiment: e.sentiment,
            weight: e.weight,
        }));

        // Force simulation
        const simulation = d3.forceSimulation(simNodes)
            .force('charge', d3.forceManyBody().strength(-200))
            .force('center', d3.forceCenter(0, 0).strength(0.05))
            .force('collision', d3.forceCollide<typeof simNodes[0]>()
                .radius(d => d.radius + 30)
                .strength(0.9)
                .iterations(4))
            .force('link', d3.forceLink(simLinks)
                .id((d: d3.SimulationNodeDatum) => (d as typeof simNodes[0]).id)
                .distance(120)
                .strength(0.3))
            .force('x', d3.forceX(0).strength(0.02))
            .force('y', d3.forceY(0).strength(0.02));

        // Draw edges first (behind nodes)
        const edgeGroup = g.append('g').attr('class', 'edges');

        const edgeElements = edgeGroup.selectAll('.edge')
            .data(simEdges)
            .join('line')
            .attr('class', 'edge')
            .attr('stroke', d => {
                const sentiment = d.sentiment || 0;
                if (sentiment > 0.2) return THEME.edgeSentiment.positive;
                if (sentiment < -0.2) return THEME.edgeSentiment.negative;
                return THEME.edgeSentiment.neutral;
            })
            .attr('stroke-width', d => Math.max(1.5, d.weight * 3))
            .attr('stroke-opacity', 0.35)
            .attr('marker-end', 'url(#arrowhead)');

        // Draw edge glow (behind main edge)
        edgeGroup.selectAll('.edge-glow')
            .data(simEdges)
            .join('line')
            .attr('class', 'edge-glow')
            .attr('stroke', d => {
                const sentiment = d.sentiment || 0;
                if (sentiment > 0.2) return THEME.edgeSentiment.positive;
                if (sentiment < -0.2) return THEME.edgeSentiment.negative;
                return THEME.edgeSentiment.neutral;
            })
            .attr('stroke-width', d => Math.max(4, d.weight * 6))
            .attr('stroke-opacity', 0.08)
            .attr('filter', 'blur(4px)');

        // Draw nodes
        const nodeGroup = g.append('g').attr('class', 'nodes');

        const nodeElements = nodeGroup.selectAll('.node-group')
            .data(simNodes)
            .join('g')
            .attr('class', 'node-group')
            .style('cursor', 'pointer')
            .style('opacity', 0);

        // Staggered entrance
        nodeElements.transition()
            .delay((d, i) => i * 60 + 300)
            .duration(500)
            .ease(d3.easeBackOut.overshoot(1.3))
            .style('opacity', 1);

        // === LAYER 1: Outer glow ===
        nodeElements.append('circle')
            .attr('class', 'node-glow')
            .attr('r', d => d.radius * 2.2)
            .attr('fill', d => `url(#node-glow-${d.type})`)
            .attr('opacity', 0.5);

        // === LAYER 2: Core node (glass) ===
        nodeElements.append('circle')
            .attr('class', 'node-core')
            .attr('r', d => d.radius)
            .attr('fill', THEME.surface)
            .attr('stroke', d => THEME.nodeTypes[d.type].color)
            .attr('stroke-width', 2)
            .attr('stroke-opacity', 0.6);

        // === LAYER 3: Surface gradient ===
        nodeElements.append('circle')
            .attr('class', 'node-surface')
            .attr('r', d => d.radius)
            .attr('fill', d => `url(#node-surface-${d.type})`)
            .attr('pointer-events', 'none');

        // === LAYER 4: Top glint ===
        nodeElements.append('ellipse')
            .attr('class', 'node-glint')
            .attr('rx', d => d.radius * 0.6)
            .attr('ry', d => d.radius * 0.1)
            .attr('cy', d => -d.radius * 0.65)
            .attr('fill', 'rgba(255,255,255,0.15)')
            .attr('pointer-events', 'none');

        // === LAYER 5: Label ===
        nodeElements.append('text')
            .attr('class', 'node-label')
            .attr('text-anchor', 'middle')
            .attr('dy', '0.35em')
            .attr('fill', THEME.textPrimary)
            .attr('font-size', d => Math.max(10, Math.min(14, d.radius / 3)))
            .attr('font-weight', '500')
            .attr('pointer-events', 'none')
            .attr('filter', 'drop-shadow(0 2px 4px rgba(0,0,0,0.8))')
            .text(d => d.label.length > 12 ? d.label.slice(0, 10) + '...' : d.label);

        // === LAYER 6: Type icon ===
        const typeIcons = { voice: '👤', topic: '📌', audience: '👥', platform: '🌐' };
        nodeElements.append('text')
            .attr('class', 'node-icon')
            .attr('text-anchor', 'middle')
            .attr('dy', d => d.radius * 0.55)
            .attr('font-size', d => Math.max(10, d.radius / 4))
            .attr('pointer-events', 'none')
            .text(d => typeIcons[d.type]);

        // === INTERACTIONS ===
        nodeElements
            .on('mouseenter', function (event, d) {
                setTooltip({ node: d, x: event.clientX, y: event.clientY });

                const node = d3.select(this);
                node.select('.node-glow')
                    .transition().duration(200)
                    .attr('r', d.radius * 2.8)
                    .attr('opacity', 0.8);
                node.select('.node-core')
                    .transition().duration(200)
                    .attr('stroke-opacity', 1)
                    .attr('stroke-width', 3);
                node.select('.node-glint')
                    .transition().duration(200)
                    .attr('fill', 'rgba(255,255,255,0.25)');

                // Highlight connected edges
                edgeElements
                    .transition().duration(200)
                    .attr('stroke-opacity', e =>
                        e.source === d.id || e.target === d.id ? 0.7 : 0.15);

                // Dim other nodes
                nodeElements.filter(n => n.id !== d.id)
                    .transition().duration(200)
                    .style('opacity', 0.35);
            })
            .on('mousemove', function (event) {
                setTooltip(prev => prev ? { ...prev, x: event.clientX, y: event.clientY } : null);
            })
            .on('mouseleave', function (_event, d) {
                setTooltip(null);

                const node = d3.select(this);
                node.select('.node-glow')
                    .transition().duration(200)
                    .attr('r', d.radius * 2.2)
                    .attr('opacity', 0.5);
                node.select('.node-core')
                    .transition().duration(200)
                    .attr('stroke-opacity', 0.6)
                    .attr('stroke-width', 2);
                node.select('.node-glint')
                    .transition().duration(200)
                    .attr('fill', 'rgba(255,255,255,0.15)');

                edgeElements
                    .transition().duration(200)
                    .attr('stroke-opacity', 0.35);

                nodeElements.transition().duration(200).style('opacity', 1);
            })
            .on('click', (_event, d) => {
                onNodeClick?.(d);
            });

        // Update positions on tick
        simulation.on('tick', () => {
            nodeElements.attr('transform', d => `translate(${d.x}, ${d.y})`);

            edgeElements
                .attr('x1', d => d.sourceNode!.x || 0)
                .attr('y1', d => d.sourceNode!.y || 0)
                .attr('x2', d => d.targetNode!.x || 0)
                .attr('y2', d => d.targetNode!.y || 0);

            // Update edge glow positions using the same data
            edgeGroup.selectAll<SVGLineElement, typeof simEdges[0]>('.edge-glow')
                .attr('x1', d => d.sourceNode!.x || 0)
                .attr('y1', d => d.sourceNode!.y || 0)
                .attr('x2', d => d.targetNode!.x || 0)
                .attr('y2', d => d.targetNode!.y || 0);
        });

        simulation.alpha(1).restart();

        return () => { simulation.stop(); };
    }, [nodes, edges, width, height, radiusScale, onNodeClick]);

    return (
        <div
            className={`relative overflow-hidden rounded-3xl ${className}`}
            style={{ width, height, background: THEME.background }}
        >
            <svg ref={svgRef} width={width} height={height} style={{ overflow: 'visible' }} />

            <FlowLegend />

            <AnimatePresence>
                {tooltip && <FlowTooltip {...tooltip} />}
            </AnimatePresence>
        </div>
    );
}

// =============================================================================
// DEMO DATA
// =============================================================================

export const demoFlowNodes: FlowNode[] = [
    { id: 'elon', label: 'Elon Musk', type: 'voice', influence: 0.95, momentum: 0.4 },
    { id: 'tucker', label: 'Tucker Carlson', type: 'voice', influence: 0.85, momentum: 0.2 },
    { id: 'aoc', label: 'AOC', type: 'voice', influence: 0.75, momentum: -0.1 },
    { id: 'ai-safety', label: 'AI Safety', type: 'topic', influence: 0.9, momentum: 0.6 },
    { id: 'immigration', label: 'Immigration', type: 'topic', influence: 0.8, momentum: 0.3 },
    { id: 'crypto', label: 'Crypto', type: 'topic', influence: 0.6, momentum: 0.5 },
    { id: 'gen-z', label: 'Gen Z', type: 'audience', influence: 0.7, momentum: 0.2 },
    { id: 'boomers', label: 'Boomers', type: 'audience', influence: 0.65, momentum: -0.2 },
    { id: 'twitter', label: 'X/Twitter', type: 'platform', influence: 0.85, momentum: 0.1 },
    { id: 'youtube', label: 'YouTube', type: 'platform', influence: 0.9, momentum: 0.3 },
];

export const demoFlowEdges: FlowEdge[] = [
    { source: 'elon', target: 'ai-safety', weight: 0.9, sentiment: 0.3 },
    { source: 'elon', target: 'twitter', weight: 0.95, sentiment: 0.5 },
    { source: 'elon', target: 'crypto', weight: 0.7, sentiment: 0.4 },
    { source: 'tucker', target: 'immigration', weight: 0.85, sentiment: -0.3 },
    { source: 'tucker', target: 'youtube', weight: 0.8, sentiment: 0.2 },
    { source: 'aoc', target: 'immigration', weight: 0.6, sentiment: 0.4 },
    { source: 'ai-safety', target: 'gen-z', weight: 0.5, sentiment: 0.2 },
    { source: 'ai-safety', target: 'twitter', weight: 0.6, sentiment: 0.1 },
    { source: 'immigration', target: 'boomers', weight: 0.7, sentiment: -0.4 },
    { source: 'crypto', target: 'gen-z', weight: 0.8, sentiment: 0.5 },
    { source: 'twitter', target: 'gen-z', weight: 0.75, sentiment: 0.2 },
    { source: 'youtube', target: 'boomers', weight: 0.6, sentiment: 0.3 },
];

// =============================================================================
// BACKWARD COMPATIBLE EXPORTS
// =============================================================================

/** @deprecated Use PremiumFlowNetwork instead */
export const CulturalFlowNetwork = PremiumFlowNetwork;
