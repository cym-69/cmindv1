'use client';

import { motion, useInView } from 'framer-motion';
import { useRef, useState } from 'react';
import { cn } from '@/lib/utils';

interface DataPoint {
    value: number;
    label?: string;
}

interface TrendSparklineProps {
    data: DataPoint[];
    width?: number;
    height?: number;
    className?: string;
    strokeColor?: string;
    fillGradient?: boolean;
    showTooltip?: boolean;
    delay?: number;
}

export function TrendSparkline({
    data,
    width = 300,
    height = 80,
    className,
    strokeColor = '#8b5cf6',
    fillGradient = true,
    showTooltip = true,
    delay = 0,
}: TrendSparklineProps) {
    const ref = useRef<HTMLDivElement>(null);
    const isInView = useInView(ref, { once: true, margin: '-50px' });
    const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

    if (data.length === 0) return null;

    const maxValue = Math.max(...data.map(d => d.value));
    const minValue = Math.min(...data.map(d => d.value));
    const range = maxValue - minValue || 1;

    // Generate path
    const points = data.map((point, i) => {
        const x = (i / (data.length - 1)) * width;
        const y = height - ((point.value - minValue) / range * (height - 20) + 10);
        return { x, y, value: point.value, label: point.label };
    });

    const linePath = points.map((p, i) =>
        `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`
    ).join(' ');

    // Area path for gradient fill
    const areaPath = `${linePath} L ${width} ${height} L 0 ${height} Z`;

    return (
        <motion.div
            ref={ref}
            className={cn('relative', className)}
            initial={{ opacity: 0 }}
            animate={isInView ? { opacity: 1 } : {}}
            transition={{ delay }}
        >
            <svg width={width} height={height} className="overflow-visible">
                <defs>
                    {/* Gradient for fill */}
                    {fillGradient && (
                        <linearGradient id={`sparklineFill-${delay}`} x1="0%" y1="0%" x2="0%" y2="100%">
                            <stop offset="0%" stopColor={strokeColor} stopOpacity="0.3" />
                            <stop offset="100%" stopColor={strokeColor} stopOpacity="0" />
                        </linearGradient>
                    )}

                    {/* Glow filter */}
                    <filter id={`sparklineGlow-${delay}`}>
                        <feGaussianBlur stdDeviation="2" result="coloredBlur" />
                        <feMerge>
                            <feMergeNode in="coloredBlur" />
                            <feMergeNode in="SourceGraphic" />
                        </feMerge>
                    </filter>
                </defs>

                {/* Area fill */}
                {fillGradient && (
                    <motion.path
                        d={areaPath}
                        fill={`url(#sparklineFill-${delay})`}
                        initial={{ opacity: 0 }}
                        animate={isInView ? { opacity: 1 } : {}}
                        transition={{ delay: delay + 0.3 }}
                    />
                )}

                {/* Line */}
                <motion.path
                    d={linePath}
                    fill="none"
                    stroke={strokeColor}
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    filter={`url(#sparklineGlow-${delay})`}
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={isInView ? { pathLength: 1, opacity: 1 } : {}}
                    transition={{
                        pathLength: { duration: 1.5, delay: delay + 0.2, ease: 'easeOut' },
                        opacity: { duration: 0.3, delay: delay + 0.2 }
                    }}
                />

                {/* Data points */}
                {points.map((point, i) => (
                    <motion.circle
                        key={i}
                        cx={point.x}
                        cy={point.y}
                        r={hoveredIndex === i ? 5 : 3}
                        fill={strokeColor}
                        initial={{ scale: 0, opacity: 0 }}
                        animate={isInView ? { scale: 1, opacity: 1 } : {}}
                        transition={{ delay: delay + 0.5 + i * 0.05 }}
                        onMouseEnter={() => setHoveredIndex(i)}
                        onMouseLeave={() => setHoveredIndex(null)}
                        style={{ cursor: showTooltip ? 'pointer' : 'default' }}
                    />
                ))}

                {/* Hover line */}
                {hoveredIndex !== null && showTooltip && (
                    <line
                        x1={points[hoveredIndex].x}
                        y1={0}
                        x2={points[hoveredIndex].x}
                        y2={height}
                        stroke="rgba(255,255,255,0.1)"
                        strokeWidth="1"
                        strokeDasharray="4 4"
                    />
                )}
            </svg>

            {/* Tooltip */}
            {showTooltip && hoveredIndex !== null && (
                <motion.div
                    className="absolute px-3 py-2 rounded-lg bg-black/90 backdrop-blur-xl border border-white/10 text-white text-sm"
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    style={{
                        left: Math.min(Math.max(points[hoveredIndex].x - 40, 0), width - 80),
                        top: points[hoveredIndex].y - 50,
                    }}
                >
                    <div className="font-semibold">{points[hoveredIndex].value.toLocaleString()}</div>
                    {points[hoveredIndex].label && (
                        <div className="text-xs text-white/50">{points[hoveredIndex].label}</div>
                    )}
                </motion.div>
            )}
        </motion.div>
    );
}

// Mini sparkline for compact displays
interface MiniSparklineProps {
    data: number[];
    width?: number;
    height?: number;
    color?: string;
    className?: string;
}

export function MiniSparkline({
    data,
    width = 100,
    height = 30,
    color = '#8b5cf6',
    className,
}: MiniSparklineProps) {
    const ref = useRef<HTMLDivElement>(null);
    const isInView = useInView(ref, { once: true });

    if (data.length === 0) return null;

    const maxValue = Math.max(...data);
    const minValue = Math.min(...data);
    const range = maxValue - minValue || 1;

    const points = data.map((value, i) => {
        const x = (i / (data.length - 1)) * width;
        const y = height - ((value - minValue) / range * (height - 4) + 2);
        return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
    }).join(' ');

    return (
        <motion.div
            ref={ref}
            className={cn('inline-block', className)}
            initial={{ opacity: 0 }}
            animate={isInView ? { opacity: 1 } : {}}
        >
            <svg width={width} height={height}>
                <motion.path
                    d={points}
                    fill="none"
                    stroke={color}
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0 }}
                    animate={isInView ? { pathLength: 1 } : {}}
                    transition={{ duration: 1, ease: 'easeOut' }}
                />
            </svg>
        </motion.div>
    );
}

export default TrendSparkline;
