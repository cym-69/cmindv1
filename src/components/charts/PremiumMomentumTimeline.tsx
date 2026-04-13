'use client';

import { useEffect, useRef, useState, useMemo } from 'react';
import * as d3 from 'd3';
import { motion, AnimatePresence } from 'framer-motion';

// =============================================================================
// TYPES
// =============================================================================

export interface TimelinePoint {
    timestamp: Date;
    value: number;
    event?: string;
}

export interface TimelineSeries {
    id: string;
    label: string;
    color: string;
    data: TimelinePoint[];
}

interface EventMarker {
    timestamp: Date;
    label: string;
    category: 'peak' | 'dip' | 'event' | 'milestone';
}

interface PremiumMomentumTimelineProps {
    series: TimelineSeries[];
    events?: EventMarker[];
    width?: number;
    height?: number;
    onPointHover?: (point: TimelinePoint, series: TimelineSeries) => void;
    className?: string;
}

// =============================================================================
// PREMIUM DESIGN SYSTEM
// =============================================================================

const THEME = {
    background: '#000000',
    surface: 'rgba(0, 0, 0, 0.85)',
    glassBorder: 'rgba(255, 255, 255, 0.08)',
    glassBorderHover: 'rgba(255, 255, 255, 0.2)',

    gridLine: 'rgba(255, 255, 255, 0.04)',
    axisText: 'rgba(255, 255, 255, 0.35)',

    eventColors: {
        peak: '#22c55e',
        dip: '#ef4444',
        event: '#8b5cf6',
        milestone: '#eab308',
    },

    textPrimary: '#ffffff',
    textMuted: 'rgba(255, 255, 255, 0.4)',
};

// =============================================================================
// TOOLTIP
// =============================================================================

interface TooltipData {
    point: TimelinePoint;
    series: TimelineSeries;
    x: number;
    y: number;
}

function TimelineTooltip({ point, series, x, y }: TooltipData) {
    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 4 }}
            transition={{ type: 'spring', stiffness: 400, damping: 25 }}
            className="fixed z-[100] pointer-events-none"
            style={{ left: x + 15, top: y - 60 }}
        >
            <div
                className="relative px-3 py-2 rounded-xl overflow-hidden min-w-[140px]"
                style={{
                    background: THEME.surface,
                    backdropFilter: 'blur(40px) saturate(180%)',
                    WebkitBackdropFilter: 'blur(40px) saturate(180%)',
                    border: `1px solid ${THEME.glassBorderHover}`,
                    boxShadow: `0 20px 40px rgba(0,0,0,0.7), 0 0 30px ${series.color}40`,
                }}
            >
                <div className="absolute inset-x-0 top-0 h-px" style={{ background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.2) 50%, transparent 100%)' }} />

                <div className="relative z-10 space-y-1">
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full" style={{ background: series.color, boxShadow: `0 0 8px ${series.color}` }} />
                        <span className="text-sm font-medium text-white">{series.label}</span>
                    </div>
                    <div className="text-xs text-white/50">
                        {d3.timeFormat('%b %d, %H:%M')(point.timestamp)}
                    </div>
                    <div className="text-lg font-bold" style={{ color: series.color }}>
                        {point.value.toLocaleString()}
                    </div>
                    {point.event && (
                        <div className="text-[10px] text-white/40 pt-1 border-t border-white/10">
                            📌 {point.event}
                        </div>
                    )}
                </div>
            </div>
        </motion.div>
    );
}

// =============================================================================
// LEGEND
// =============================================================================

function TimelineLegend({ series }: { series: TimelineSeries[] }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="absolute top-4 right-4 px-3 py-2 rounded-xl flex gap-4"
            style={{
                background: THEME.surface,
                backdropFilter: 'blur(40px)',
                border: `1px solid ${THEME.glassBorder}`,
            }}
        >
            <div className="absolute inset-x-0 top-0 h-px rounded-t-xl" style={{ background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.1) 50%, transparent 100%)' }} />

            {series.map(s => (
                <div key={s.id} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ background: s.color, boxShadow: `0 0 8px ${s.color}60` }} />
                    <span className="text-xs text-white/60">{s.label}</span>
                </div>
            ))}
        </motion.div>
    );
}

// =============================================================================
// MAIN COMPONENT
// =============================================================================

export function PremiumMomentumTimeline({
    series,
    events = [],
    width = 800,
    height = 280,
    onPointHover,
    className = '',
}: PremiumMomentumTimelineProps) {
    const svgRef = useRef<SVGSVGElement>(null);
    const [tooltip, setTooltip] = useState<TooltipData | null>(null);

    // Scales
    const { xScale, yScale, allPoints } = useMemo(() => {
        const allData = series.flatMap(s => s.data);
        if (allData.length === 0) return { xScale: null, yScale: null, allPoints: [] };

        const xDomain = d3.extent(allData, d => d.timestamp) as [Date, Date];
        const yMax = d3.max(allData, d => d.value) || 100;

        const margin = { top: 30, right: 30, bottom: 40, left: 50 };
        const innerWidth = width - margin.left - margin.right;
        const innerHeight = height - margin.top - margin.bottom;

        return {
            xScale: d3.scaleTime().domain(xDomain).range([0, innerWidth]),
            yScale: d3.scaleLinear().domain([0, yMax * 1.1]).range([innerHeight, 0]),
        };
    }, [series, width, height]);

    useEffect(() => {
        if (!svgRef.current || !xScale || !yScale || series.length === 0) return;

        const svg = d3.select(svgRef.current);
        svg.selectAll('*').remove();

        const margin = { top: 30, right: 30, bottom: 40, left: 50 };
        const innerWidth = width - margin.left - margin.right;
        const innerHeight = height - margin.top - margin.bottom;

        const defs = svg.append('defs');

        // Create gradients for each series
        series.forEach(s => {
            // Area gradient (top to bottom fade)
            const areaGrad = defs.append('linearGradient')
                .attr('id', `area-gradient-${s.id}`)
                .attr('x1', '0%').attr('y1', '0%')
                .attr('x2', '0%').attr('y2', '100%');
            areaGrad.append('stop').attr('offset', '0%').attr('stop-color', s.color).attr('stop-opacity', 0.4);
            areaGrad.append('stop').attr('offset', '100%').attr('stop-color', s.color).attr('stop-opacity', 0);

            // Glow filter
            const filter = defs.append('filter')
                .attr('id', `line-glow-${s.id}`)
                .attr('x', '-50%').attr('y', '-50%')
                .attr('width', '200%').attr('height', '200%');
            filter.append('feGaussianBlur').attr('in', 'SourceGraphic').attr('stdDeviation', '3');
        });

        const g = svg.append('g')
            .attr('transform', `translate(${margin.left},${margin.top})`);

        // Draw grid lines
        const yTicks = yScale.ticks(5);
        g.selectAll('.grid-line')
            .data(yTicks)
            .join('line')
            .attr('class', 'grid-line')
            .attr('x1', 0)
            .attr('x2', innerWidth)
            .attr('y1', d => yScale(d))
            .attr('y2', d => yScale(d))
            .attr('stroke', THEME.gridLine)
            .attr('stroke-dasharray', '4,4');

        // Draw Y axis
        g.selectAll('.y-tick-label')
            .data(yTicks)
            .join('text')
            .attr('class', 'y-tick-label')
            .attr('x', -10)
            .attr('y', d => yScale(d))
            .attr('dy', '0.35em')
            .attr('text-anchor', 'end')
            .attr('fill', THEME.axisText)
            .attr('font-size', 10)
            .text(d => d3.format('.0s')(d));

        // Draw X axis
        const xTicks = xScale.ticks(6);
        g.selectAll('.x-tick-label')
            .data(xTicks)
            .join('text')
            .attr('class', 'x-tick-label')
            .attr('x', d => xScale(d))
            .attr('y', innerHeight + 20)
            .attr('text-anchor', 'middle')
            .attr('fill', THEME.axisText)
            .attr('font-size', 10)
            .text(d => d3.timeFormat('%b %d')(d));

        // Area generator
        const areaGen = d3.area<TimelinePoint>()
            .x(d => xScale(d.timestamp))
            .y0(innerHeight)
            .y1(d => yScale(d.value))
            .curve(d3.curveMonotoneX);

        // Line generator
        const lineGen = d3.line<TimelinePoint>()
            .x(d => xScale(d.timestamp))
            .y(d => yScale(d.value))
            .curve(d3.curveMonotoneX);

        // Draw each series
        series.forEach((s, i) => {
            const seriesGroup = g.append('g')
                .attr('class', `series-${s.id}`)
                .style('opacity', 0);

            // Staggered entrance
            seriesGroup.transition()
                .delay(i * 150 + 200)
                .duration(600)
                .style('opacity', 1);

            // Area fill
            seriesGroup.append('path')
                .attr('class', 'area-fill')
                .attr('d', areaGen(s.data))
                .attr('fill', `url(#area-gradient-${s.id})`);

            // Line glow (behind)
            seriesGroup.append('path')
                .attr('class', 'line-glow')
                .attr('d', lineGen(s.data))
                .attr('fill', 'none')
                .attr('stroke', s.color)
                .attr('stroke-width', 4)
                .attr('stroke-opacity', 0.3)
                .attr('filter', `url(#line-glow-${s.id})`);

            // Main line
            seriesGroup.append('path')
                .attr('class', 'main-line')
                .attr('d', lineGen(s.data))
                .attr('fill', 'none')
                .attr('stroke', s.color)
                .attr('stroke-width', 2)
                .attr('stroke-linecap', 'round')
                .attr('stroke-linejoin', 'round');

            // Data points (only for sparse data or events)
            const importantPoints = s.data.filter(p => p.event);
            seriesGroup.selectAll('.data-point')
                .data(importantPoints)
                .join('circle')
                .attr('class', 'data-point')
                .attr('cx', d => xScale(d.timestamp))
                .attr('cy', d => yScale(d.value))
                .attr('r', 5)
                .attr('fill', s.color)
                .attr('stroke', '#000')
                .attr('stroke-width', 2)
                .style('filter', `drop-shadow(0 0 6px ${s.color})`);
        });

        // Draw event markers
        const eventGroup = g.append('g').attr('class', 'events');
        events.forEach((evt, i) => {
            const x = xScale(evt.timestamp);
            const color = THEME.eventColors[evt.category];

            // Vertical line
            eventGroup.append('line')
                .attr('x1', x)
                .attr('x2', x)
                .attr('y1', 0)
                .attr('y2', innerHeight)
                .attr('stroke', color)
                .attr('stroke-width', 1)
                .attr('stroke-dasharray', '4,4')
                .attr('opacity', 0.5);

            // Event label
            eventGroup.append('text')
                .attr('x', x)
                .attr('y', -8)
                .attr('text-anchor', 'middle')
                .attr('fill', color)
                .attr('font-size', 10)
                .attr('font-weight', '500')
                .text(evt.label);
        });

        // Hover overlay for live tracking
        const hoverLine = g.append('line')
            .attr('class', 'hover-line')
            .attr('y1', 0)
            .attr('y2', innerHeight)
            .attr('stroke', 'rgba(255,255,255,0.3)')
            .attr('stroke-width', 1)
            .attr('stroke-dasharray', '4,2')
            .style('opacity', 0);

        const hoverDots = g.append('g').attr('class', 'hover-dots');

        // Create invisible overlay for mouse tracking
        g.append('rect')
            .attr('class', 'overlay')
            .attr('width', innerWidth)
            .attr('height', innerHeight)
            .attr('fill', 'transparent')
            .on('mousemove', function (event) {
                const [mouseX] = d3.pointer(event);
                const timestamp = xScale.invert(mouseX);

                hoverLine
                    .attr('x1', mouseX)
                    .attr('x2', mouseX)
                    .style('opacity', 1);

                // Find closest point for each series
                hoverDots.selectAll('*').remove();
                series.forEach(s => {
                    const bisect = d3.bisector<TimelinePoint, Date>(d => d.timestamp).left;
                    const idx = bisect(s.data, timestamp, 1);
                    const d0 = s.data[idx - 1];
                    const d1 = s.data[idx];
                    if (!d0) return;

                    const point = d1 && (timestamp.getTime() - d0.timestamp.getTime() > d1.timestamp.getTime() - timestamp.getTime()) ? d1 : d0;

                    hoverDots.append('circle')
                        .attr('cx', xScale(point.timestamp))
                        .attr('cy', yScale(point.value))
                        .attr('r', 6)
                        .attr('fill', s.color)
                        .attr('stroke', '#000')
                        .attr('stroke-width', 2)
                        .style('filter', `drop-shadow(0 0 8px ${s.color})`);

                    // Update tooltip for first series (could be expanded)
                    if (s === series[0]) {
                        setTooltip({
                            point,
                            series: s,
                            x: event.clientX,
                            y: event.clientY,
                        });
                        onPointHover?.(point, s);
                    }
                });
            })
            .on('mouseleave', function () {
                hoverLine.style('opacity', 0);
                hoverDots.selectAll('*').remove();
                setTooltip(null);
            });

    }, [series, events, width, height, xScale, yScale, onPointHover]);

    return (
        <div
            className={`relative overflow-hidden rounded-3xl ${className}`}
            style={{ width, height, background: THEME.background }}
        >
            {/* Ambient glow at bottom */}
            <div
                className="absolute bottom-0 left-0 right-0 h-24 pointer-events-none"
                style={{
                    background: `linear-gradient(to top, ${series[0]?.color || '#8b5cf6'}15 0%, transparent 100%)`,
                }}
            />

            <svg ref={svgRef} width={width} height={height} style={{ overflow: 'visible' }} />

            <TimelineLegend series={series} />

            <AnimatePresence>
                {tooltip && <TimelineTooltip {...tooltip} />}
            </AnimatePresence>
        </div>
    );
}

// =============================================================================
// DEMO DATA
// =============================================================================

export function generateDemoTimelineData(): TimelineSeries[] {
    const now = new Date();
    const hours = 48;

    const generateSeries = (id: string, label: string, color: string, baseValue: number, volatility: number): TimelineSeries => {
        const data: TimelinePoint[] = [];
        let value = baseValue;

        for (let i = hours; i >= 0; i--) {
            const timestamp = new Date(now.getTime() - i * 60 * 60 * 1000);

            // Organic movement
            const trend = Math.sin(i * 0.1) * volatility * 0.3;
            const noise = (Math.random() - 0.5) * volatility;
            value = Math.max(10, value + trend + noise);

            const point: TimelinePoint = { timestamp, value: Math.round(value) };

            // Add some events at peaks
            if (i % 12 === 0 && Math.random() > 0.5) {
                point.event = ['Trending spike', 'Viral moment', 'Breaking news'][Math.floor(Math.random() * 3)];
            }

            data.push(point);
        }

        return { id, label, color, data };
    };

    return [
        generateSeries('mentions', 'Mentions', '#8b5cf6', 500, 80),
        generateSeries('sentiment', 'Positive Sentiment', '#22c55e', 350, 50),
        generateSeries('reach', 'Reach', '#06b6d4', 800, 120),
    ];
}

export const demoTimelineEvents: EventMarker[] = [
    { timestamp: new Date(Date.now() - 36 * 60 * 60 * 1000), label: 'Campaign Launch', category: 'milestone' },
    { timestamp: new Date(Date.now() - 18 * 60 * 60 * 1000), label: 'Peak Engagement', category: 'peak' },
    { timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000), label: 'News Coverage', category: 'event' },
];

// =============================================================================
// BACKWARD COMPATIBLE EXPORTS
// =============================================================================

/** @deprecated Use PremiumMomentumTimeline instead */
export const MomentumTimeline = PremiumMomentumTimeline;
