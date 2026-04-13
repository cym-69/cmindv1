'use client';

import { useEffect, useRef, useState, useMemo } from 'react';
import * as d3 from 'd3';
import { motion, AnimatePresence, useMotionValue, useSpring } from 'framer-motion';

// =============================================================================
// TYPES
// =============================================================================

export interface TopicNode {
    id: string;
    label: string;
    mentions: number;
    velocity: number;       // -1 to 1
    sentiment: number;      // -1 to 1
    category: 'politics' | 'tech' | 'culture' | 'media' | 'social';
}

interface PremiumTopicFieldProps {
    data: TopicNode[];
    width?: number;
    height?: number;
    onTopicClick?: (topic: TopicNode) => void;
    className?: string;
}

// =============================================================================
// PREMIUM DESIGN SYSTEM
// =============================================================================

const THEME = {
    // Base - Ultra dark
    background: '#000000',
    surface: 'rgba(0, 0, 0, 0.85)',
    surfaceHover: 'rgba(0, 0, 0, 0.95)',

    // Glass effects
    glassBorder: 'rgba(255, 255, 255, 0.06)',
    glassBorderHover: 'rgba(255, 255, 255, 0.15)',
    glassHighlight: 'rgba(255, 255, 255, 0.08)',

    // Glow/heatmap colors (like Concept B)
    heatmapColors: {
        core: 'rgba(0, 255, 200, 0.9)',      // Cyan core
        mid: 'rgba(0, 200, 150, 0.5)',       // Teal mid
        outer: 'rgba(0, 150, 100, 0.15)',    // Dark teal outer
        ambient: 'rgba(0, 100, 80, 0.05)',   // Ambient glow
    },

    // Category accent with glow
    categories: {
        politics: {
            color: '#ef4444',
            glow: 'rgba(239, 68, 68, 0.6)',
            gradient: 'radial-gradient(circle, rgba(239,68,68,0.4) 0%, rgba(239,68,68,0.1) 50%, transparent 70%)'
        },
        tech: {
            color: '#06b6d4',
            glow: 'rgba(6, 182, 212, 0.6)',
            gradient: 'radial-gradient(circle, rgba(6,182,212,0.4) 0%, rgba(6,182,212,0.1) 50%, transparent 70%)'
        },
        culture: {
            color: '#a855f7',
            glow: 'rgba(168, 85, 247, 0.6)',
            gradient: 'radial-gradient(circle, rgba(168,85,247,0.4) 0%, rgba(168,85,247,0.1) 50%, transparent 70%)'
        },
        media: {
            color: '#f97316',
            glow: 'rgba(249, 115, 22, 0.6)',
            gradient: 'radial-gradient(circle, rgba(249,115,22,0.4) 0%, rgba(249,115,22,0.1) 50%, transparent 70%)'
        },
        social: {
            color: '#22c55e',
            glow: 'rgba(34, 197, 94, 0.6)',
            gradient: 'radial-gradient(circle, rgba(34,197,94,0.4) 0%, rgba(34,197,94,0.1) 50%, transparent 70%)'
        },
    },

    // Velocity
    velocityRising: '#22c55e',
    velocityFalling: '#ef4444',
    velocityStable: '#eab308',

    // Text
    textPrimary: '#ffffff',
    textSecondary: 'rgba(255, 255, 255, 0.7)',
    textMuted: 'rgba(255, 255, 255, 0.4)',
};

// =============================================================================
// PREMIUM TOOLTIP
// =============================================================================

interface TooltipData {
    topic: TopicNode;
    x: number;
    y: number;
}

function PremiumTooltip({ topic, x, y }: TooltipData) {
    const velocityLabel = topic.velocity > 0.1 ? 'Rising' : topic.velocity < -0.1 ? 'Declining' : 'Stable';
    const velocityColor = topic.velocity > 0.1 ? THEME.velocityRising : topic.velocity < -0.1 ? THEME.velocityFalling : THEME.velocityStable;
    const sentimentLabel = topic.sentiment > 0.2 ? 'Positive' : topic.sentiment < -0.2 ? 'Negative' : 'Mixed';
    const categoryColor = THEME.categories[topic.category].color;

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
                className="relative px-5 py-4 rounded-2xl overflow-hidden min-w-[220px]"
                style={{
                    background: THEME.surface,
                    backdropFilter: 'blur(40px) saturate(180%)',
                    WebkitBackdropFilter: 'blur(40px) saturate(180%)',
                    border: `1px solid ${THEME.glassBorderHover}`,
                    boxShadow: `
                        0 0 0 1px rgba(255,255,255,0.05) inset,
                        0 25px 50px -12px rgba(0,0,0,0.8),
                        0 0 80px ${THEME.categories[topic.category].glow}
                    `,
                }}
            >
                {/* Top specular highlight */}
                <div
                    className="absolute inset-x-0 top-0 h-px"
                    style={{
                        background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.25) 50%, transparent 100%)',
                    }}
                />

                {/* Inner glow */}
                <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                        background: 'linear-gradient(135deg, rgba(255,255,255,0.06) 0%, transparent 50%)',
                    }}
                />

                <div className="relative z-10 space-y-3">
                    {/* Header */}
                    <div className="flex items-center gap-2.5">
                        <div
                            className="w-2.5 h-2.5 rounded-full"
                            style={{
                                background: categoryColor,
                                boxShadow: `0 0 12px ${THEME.categories[topic.category].glow}`,
                            }}
                        />
                        <span className="font-semibold text-white text-base">{topic.label}</span>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <div className="text-[10px] uppercase tracking-widest text-white/35 font-medium mb-0.5">Mentions</div>
                            <div className="text-white font-semibold text-lg">{(topic.mentions / 1000).toFixed(0)}K</div>
                        </div>
                        <div>
                            <div className="text-[10px] uppercase tracking-widest text-white/35 font-medium mb-0.5">Velocity</div>
                            <div className="font-semibold text-lg flex items-center gap-1" style={{ color: velocityColor }}>
                                {velocityLabel}
                                <span className="text-sm">{topic.velocity > 0 ? '↑' : topic.velocity < 0 ? '↓' : '→'}</span>
                            </div>
                        </div>
                        <div>
                            <div className="text-[10px] uppercase tracking-widest text-white/35 font-medium mb-0.5">Sentiment</div>
                            <div className="text-white/90 font-medium">{sentimentLabel}</div>
                        </div>
                        <div>
                            <div className="text-[10px] uppercase tracking-widest text-white/35 font-medium mb-0.5">Category</div>
                            <div className="capitalize font-medium" style={{ color: categoryColor }}>{topic.category}</div>
                        </div>
                    </div>

                    {/* Velocity bar */}
                    <div className="pt-2 border-t border-white/5">
                        <div className="flex items-center justify-between text-[10px] text-white/40 mb-1">
                            <span>Momentum</span>
                            <span>{(topic.velocity * 100).toFixed(0)}%</span>
                        </div>
                        <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${Math.abs(topic.velocity) * 100}%` }}
                                transition={{ duration: 0.5, ease: 'easeOut' }}
                                className="h-full rounded-full"
                                style={{ background: velocityColor }}
                            />
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
    );
}

// =============================================================================
// PREMIUM LEGEND
// =============================================================================

function PremiumLegend() {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="absolute bottom-5 left-5 px-5 py-4 rounded-2xl"
            style={{
                background: THEME.surface,
                backdropFilter: 'blur(40px)',
                border: `1px solid ${THEME.glassBorder}`,
                boxShadow: '0 20px 40px rgba(0,0,0,0.5)',
            }}
        >
            {/* Top glint */}
            <div
                className="absolute inset-x-0 top-0 h-px rounded-t-2xl"
                style={{ background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.15) 50%, transparent 100%)' }}
            />

            <div className="relative z-10 space-y-4">
                <div className="text-[10px] uppercase tracking-widest text-white/40 font-semibold">Legend</div>

                {/* Size */}
                <div className="flex items-center gap-3">
                    <div className="flex items-end gap-1">
                        <div className="w-3 h-3 rounded-full border border-white/30" />
                        <div className="w-4 h-4 rounded-full border border-white/30" />
                        <div className="w-5 h-5 rounded-full border border-white/30" />
                    </div>
                    <span className="text-xs text-white/60">Volume</span>
                </div>

                {/* Categories */}
                <div className="flex flex-wrap gap-2">
                    {Object.entries(THEME.categories).map(([cat, { color }]) => (
                        <div key={cat} className="flex items-center gap-1.5">
                            <div
                                className="w-2 h-2 rounded-full"
                                style={{
                                    background: color,
                                    boxShadow: `0 0 8px ${color}60`,
                                }}
                            />
                            <span className="text-[10px] text-white/50 capitalize">{cat}</span>
                        </div>
                    ))}
                </div>

                {/* Velocity */}
                <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full" style={{ background: THEME.velocityRising, boxShadow: `0 0 8px ${THEME.velocityRising}60` }} />
                        <span className="text-[10px] text-white/50">Rising</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full" style={{ background: THEME.velocityFalling, boxShadow: `0 0 8px ${THEME.velocityFalling}60` }} />
                        <span className="text-[10px] text-white/50">Falling</span>
                    </div>
                </div>
            </div>
        </motion.div>
    );
}

// =============================================================================
// MAIN COMPONENT
// =============================================================================

export function PremiumTopicField({
    data,
    width = 800,
    height = 550,
    onTopicClick,
    className = '',
}: PremiumTopicFieldProps) {
    const svgRef = useRef<SVGSVGElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const [tooltip, setTooltip] = useState<TooltipData | null>(null);
    const [hoveredId, setHoveredId] = useState<string | null>(null);

    // Mouse position for ambient effects
    const mouseX = useMotionValue(width / 2);
    const mouseY = useMotionValue(height / 2);
    const smoothMouseX = useSpring(mouseX, { stiffness: 50, damping: 20 });
    const smoothMouseY = useSpring(mouseY, { stiffness: 50, damping: 20 });

    // Radius scale with strong minimum
    const radiusScale = useMemo(() => {
        const maxMentions = d3.max(data, d => d.mentions) || 1;
        return d3.scaleSqrt()
            .domain([0, maxMentions])
            .range([40, Math.min(width, height) / 4.5]);
    }, [data, width, height]);

    // D3 Force Simulation
    useEffect(() => {
        if (!svgRef.current || data.length === 0) return;

        const svg = d3.select(svgRef.current);
        svg.selectAll('*').remove();

        const defs = svg.append('defs');

        // Create radial heatmap gradients for each category
        Object.entries(THEME.categories).forEach(([category, { color, glow }]) => {
            // Heatmap glow gradient
            const heatGrad = defs.append('radialGradient')
                .attr('id', `heatmap-${category}`)
                .attr('cx', '50%').attr('cy', '50%')
                .attr('r', '50%');

            heatGrad.append('stop')
                .attr('offset', '0%')
                .attr('stop-color', color)
                .attr('stop-opacity', 0.6);
            heatGrad.append('stop')
                .attr('offset', '40%')
                .attr('stop-color', color)
                .attr('stop-opacity', 0.25);
            heatGrad.append('stop')
                .attr('offset', '70%')
                .attr('stop-color', color)
                .attr('stop-opacity', 0.08);
            heatGrad.append('stop')
                .attr('offset', '100%')
                .attr('stop-color', color)
                .attr('stop-opacity', 0);

            // Glow filter
            const filter = defs.append('filter')
                .attr('id', `glow-${category}`)
                .attr('x', '-100%').attr('y', '-100%')
                .attr('width', '300%').attr('height', '300%');

            filter.append('feGaussianBlur')
                .attr('in', 'SourceGraphic')
                .attr('stdDeviation', '20')
                .attr('result', 'blur');
            filter.append('feFlood')
                .attr('flood-color', glow)
                .attr('result', 'color');
            filter.append('feComposite')
                .attr('in', 'color')
                .attr('in2', 'blur')
                .attr('operator', 'in')
                .attr('result', 'glow');
            const merge = filter.append('feMerge');
            merge.append('feMergeNode').attr('in', 'glow');
            merge.append('feMergeNode').attr('in', 'SourceGraphic');
        });

        // Glass surface gradient
        const surfaceGrad = defs.append('linearGradient')
            .attr('id', 'glass-surface')
            .attr('x1', '0%').attr('y1', '0%')
            .attr('x2', '0%').attr('y2', '100%');
        surfaceGrad.append('stop').attr('offset', '0%').attr('stop-color', 'rgba(255,255,255,0.1)');
        surfaceGrad.append('stop').attr('offset', '100%').attr('stop-color', 'rgba(255,255,255,0)');

        const g = svg.append('g')
            .attr('transform', `translate(${width / 2}, ${height / 2})`);

        const nodes = data.map(d => ({
            ...d,
            radius: radiusScale(d.mentions),
            x: (Math.random() - 0.5) * width * 0.4,
            y: (Math.random() - 0.5) * height * 0.4,
        }));

        // ULTRA STRONG collision
        const simulation = d3.forceSimulation(nodes)
            .force('charge', d3.forceManyBody().strength(30))
            .force('center', d3.forceCenter(0, 0).strength(0.02))
            .force('collision', d3.forceCollide<typeof nodes[0]>()
                .radius(d => d.radius + 35) // HUGE padding
                .strength(1.0)
                .iterations(6))
            .force('x', d3.forceX(0).strength(0.02))
            .force('y', d3.forceY(0).strength(0.02));

        // Bubble groups with staggered entrance
        const bubbleGroups = g.selectAll('.bubble-group')
            .data(nodes)
            .join('g')
            .attr('class', 'bubble-group')
            .style('cursor', 'pointer')
            .style('opacity', 0)
            .attr('transform', 'translate(0, 0) scale(0.3)');

        // Staggered entrance animation
        bubbleGroups.transition()
            .delay((d, i) => i * 80 + 200)
            .duration(600)
            .ease(d3.easeBackOut.overshoot(1.2))
            .style('opacity', 1)
            .attr('transform', d => `translate(${d.x}, ${d.y}) scale(1)`);

        // === LAYER 1: Heatmap glow (largest, more visible) ===
        bubbleGroups.append('circle')
            .attr('class', 'heatmap-outer')
            .attr('r', d => d.radius * 2.8)
            .attr('fill', d => `url(#heatmap-${d.category})`)
            .attr('opacity', 0.55);

        // === LAYER 2: Mid glow ===
        bubbleGroups.append('circle')
            .attr('class', 'heatmap-mid')
            .attr('r', d => d.radius * 1.6)
            .attr('fill', d => THEME.categories[d.category].color)
            .attr('opacity', 0.15)
            .attr('filter', d => `url(#glow-${d.category})`);

        // === LAYER 3: Core bubble (glass surface) ===
        bubbleGroups.append('circle')
            .attr('class', 'bubble-core')
            .attr('r', d => d.radius)
            .attr('fill', THEME.surface)
            .attr('stroke', THEME.glassBorder)
            .attr('stroke-width', 1);

        // === LAYER 4: Glass specular overlay ===
        bubbleGroups.append('circle')
            .attr('class', 'bubble-specular')
            .attr('r', d => d.radius)
            .attr('fill', 'url(#glass-surface)')
            .attr('pointer-events', 'none');

        // === LAYER 5: Top crescent highlight ===
        bubbleGroups.append('ellipse')
            .attr('class', 'bubble-glint')
            .attr('rx', d => d.radius * 0.65)
            .attr('ry', d => d.radius * 0.12)
            .attr('cy', d => -d.radius * 0.72)
            .attr('fill', 'rgba(255,255,255,0.12)')
            .attr('pointer-events', 'none');

        // === LAYER 6: Category accent ring ===
        bubbleGroups.append('circle')
            .attr('class', 'accent-ring')
            .attr('r', d => d.radius + 3)
            .attr('fill', 'none')
            .attr('stroke', d => THEME.categories[d.category].color)
            .attr('stroke-width', 2)
            .attr('opacity', 0.6);

        // === LAYER 7: Velocity pulse ring (for trending) ===
        bubbleGroups.filter(d => Math.abs(d.velocity) > 0.2)
            .append('circle')
            .attr('class', 'pulse-ring')
            .attr('r', d => d.radius)
            .attr('fill', 'none')
            .attr('stroke', d => d.velocity > 0 ? THEME.velocityRising : THEME.velocityFalling)
            .attr('stroke-width', 3)
            .attr('opacity', 0);

        // === LABELS ===
        bubbleGroups.append('text')
            .attr('class', 'label-main')
            .attr('text-anchor', 'middle')
            .attr('dy', '-0.2em')
            .attr('fill', THEME.textPrimary)
            .attr('font-weight', '600')
            .attr('font-size', d => Math.max(12, Math.min(18, d.radius / 3)))
            .attr('pointer-events', 'none')
            .attr('filter', 'drop-shadow(0 2px 6px rgba(0,0,0,0.9))')
            .text(d => d.label);

        bubbleGroups.filter(d => d.radius > 55)
            .append('text')
            .attr('class', 'label-sub')
            .attr('text-anchor', 'middle')
            .attr('dy', '1.4em')
            .attr('fill', THEME.textSecondary)
            .attr('font-size', 11)
            .attr('font-weight', '500')
            .attr('pointer-events', 'none')
            .text(d => `${(d.mentions / 1000).toFixed(0)}K`);

        // === INTERACTIONS ===
        bubbleGroups
            .on('mouseenter', function (event, d) {
                setHoveredId(d.id);
                setTooltip({ topic: d, x: event.clientX, y: event.clientY });

                const bubble = d3.select(this);

                // Enhance hovered bubble
                bubble.select('.heatmap-outer')
                    .transition().duration(200)
                    .attr('opacity', 0.8)
                    .attr('r', d.radius * 3);

                bubble.select('.heatmap-mid')
                    .transition().duration(200)
                    .attr('opacity', 0.35);

                bubble.select('.bubble-core')
                    .transition().duration(200)
                    .attr('fill', THEME.surfaceHover)
                    .attr('stroke', THEME.glassBorderHover);

                bubble.select('.accent-ring')
                    .transition().duration(200)
                    .attr('opacity', 1)
                    .attr('stroke-width', 3);

                bubble.select('.bubble-glint')
                    .transition().duration(200)
                    .attr('fill', 'rgba(255,255,255,0.2)');

                // Dim others
                bubbleGroups.filter(n => n.id !== d.id)
                    .transition().duration(200)
                    .attr('opacity', 0.25);
            })
            .on('mousemove', function (event) {
                setTooltip(prev => prev ? { ...prev, x: event.clientX, y: event.clientY } : null);
            })
            .on('mouseleave', function () {
                setHoveredId(null);
                setTooltip(null);

                const bubble = d3.select(this);
                const d = d3.select(this).datum() as typeof nodes[0];

                bubble.select('.heatmap-outer')
                    .transition().duration(200)
                    .attr('opacity', 0.4)
                    .attr('r', d.radius * 2.5);

                bubble.select('.heatmap-mid')
                    .transition().duration(200)
                    .attr('opacity', 0.15);

                bubble.select('.bubble-core')
                    .transition().duration(200)
                    .attr('fill', THEME.surface)
                    .attr('stroke', THEME.glassBorder);

                bubble.select('.accent-ring')
                    .transition().duration(200)
                    .attr('opacity', 0.6)
                    .attr('stroke-width', 2);

                bubble.select('.bubble-glint')
                    .transition().duration(200)
                    .attr('fill', 'rgba(255,255,255,0.12)');

                bubbleGroups.transition().duration(200).attr('opacity', 1);
            })
            .on('click', (_event, d) => {
                onTopicClick?.(d);
            });

        // Position update
        simulation.on('tick', () => {
            bubbleGroups.attr('transform', d => `translate(${d.x}, ${d.y})`);
        });

        // Pulse animation
        const animatePulse = () => {
            bubbleGroups.selectAll<SVGCircleElement, typeof nodes[0]>('.pulse-ring')
                .transition()
                .duration(2500)
                .ease(d3.easeQuadOut)
                .attr('r', d => d.radius * 1.8)
                .attr('opacity', 0)
                .transition().duration(0)
                .attr('r', d => d.radius)
                .attr('opacity', 0.7)
                .on('end', animatePulse);
        };
        setTimeout(animatePulse, 500);

        simulation.alpha(1).restart();

        return () => { simulation.stop(); };
    }, [data, width, height, radiusScale, onTopicClick]);

    // Mouse tracking
    const handleMouseMove = (e: React.MouseEvent) => {
        const rect = containerRef.current?.getBoundingClientRect();
        if (rect) {
            mouseX.set(e.clientX - rect.left);
            mouseY.set(e.clientY - rect.top);
        }
    };

    return (
        <div
            ref={containerRef}
            className={`relative overflow-hidden rounded-3xl ${className}`}
            style={{
                width,
                height,
                background: THEME.background,
            }}
            onMouseMove={handleMouseMove}
        >
            {/* Ambient mouse-following glow */}
            <motion.div
                className="absolute pointer-events-none"
                style={{
                    width: 400,
                    height: 400,
                    x: smoothMouseX,
                    y: smoothMouseY,
                    translateX: '-50%',
                    translateY: '-50%',
                    background: 'radial-gradient(circle, rgba(255,255,255,0.015) 0%, transparent 60%)',
                    filter: 'blur(30px)',
                }}
            />

            <svg
                ref={svgRef}
                width={width}
                height={height}
                style={{ overflow: 'visible' }}
            />

            <PremiumLegend />

            <AnimatePresence>
                {tooltip && <PremiumTooltip {...tooltip} />}
            </AnimatePresence>
        </div>
    );
}

// =============================================================================
// DEMO DATA
// =============================================================================

export const premiumDemoData: TopicNode[] = [
    { id: '1', label: 'Immigration', mentions: 145000, velocity: 0.45, sentiment: -0.3, category: 'politics' },
    { id: '2', label: 'AI Safety', mentions: 98000, velocity: 0.65, sentiment: 0.2, category: 'tech' },
    { id: '3', label: 'Campus Protests', mentions: 67000, velocity: 0.15, sentiment: -0.5, category: 'culture' },
    { id: '4', label: 'TikTok Ban', mentions: 125000, velocity: -0.32, sentiment: -0.1, category: 'tech' },
    { id: '5', label: 'Climate Action', mentions: 72000, velocity: 0.08, sentiment: 0.15, category: 'politics' },
    { id: '6', label: 'Trans Rights', mentions: 54000, velocity: -0.18, sentiment: -0.4, category: 'culture' },
    { id: '7', label: 'Crypto', mentions: 48000, velocity: 0.38, sentiment: 0.35, category: 'tech' },
    { id: '8', label: 'Censorship', mentions: 86000, velocity: 0.52, sentiment: -0.25, category: 'media' },
    { id: '9', label: '2024 Election', mentions: 310000, velocity: 0.78, sentiment: -0.2, category: 'politics' },
    { id: '10', label: 'Ukraine War', mentions: 62000, velocity: -0.12, sentiment: 0.05, category: 'politics' },
];

// =============================================================================
// BACKWARD COMPATIBLE EXPORTS
// =============================================================================

/** @deprecated Use TopicNode instead */
export type TopicData = TopicNode;

/** @deprecated Use PremiumTopicField instead */
export const TopicBubbleField = PremiumTopicField;

/** @deprecated Use premiumDemoData instead */
export const demoTopicData = premiumDemoData;

