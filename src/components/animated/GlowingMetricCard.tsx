'use client';

import { motion, useSpring, useTransform, useInView } from 'framer-motion';
import { useRef, useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import { TrendingUp, TrendingDown, type LucideIcon } from 'lucide-react';

interface GlowingMetricCardProps {
    label: string;
    value: number;
    prefix?: string;
    suffix?: string;
    trend?: number;
    icon?: LucideIcon;
    sparklineData?: number[];
    className?: string;
    delay?: number;
    glowColor?: string;
}

export function GlowingMetricCard({
    label,
    value,
    prefix = '',
    suffix = '',
    trend = 0,
    icon: Icon,
    sparklineData = [30, 45, 35, 50, 40, 60, 55, 70, 65, 80],
    className,
    delay = 0,
    glowColor = '#8b5cf6',
}: GlowingMetricCardProps) {
    const ref = useRef<HTMLDivElement>(null);
    const isInView = useInView(ref, { once: true, margin: '-50px' });
    const [hasAnimated, setHasAnimated] = useState(false);
    const [isHovered, setIsHovered] = useState(false);

    const springValue = useSpring(0, {
        stiffness: 50,
        damping: 20,
    });

    const displayValue = useTransform(springValue, (latest) =>
        Math.round(latest).toLocaleString()
    );

    useEffect(() => {
        if (isInView && !hasAnimated) {
            const timeout = setTimeout(() => {
                springValue.set(value);
                setHasAnimated(true);
            }, delay * 1000);
            return () => clearTimeout(timeout);
        }
    }, [isInView, value, springValue, hasAnimated, delay]);

    // Generate sparkline path
    const maxValue = Math.max(...sparklineData);
    const minValue = Math.min(...sparklineData);
    const range = maxValue - minValue || 1;

    const sparklinePath = sparklineData
        .map((point, i) => {
            const x = (i / (sparklineData.length - 1)) * 100;
            const y = 100 - ((point - minValue) / range * 80 + 10);
            return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
        })
        .join(' ');

    const trendPositive = trend > 0;
    const trendNegative = trend < 0;
    const TrendIcon = trendPositive ? TrendingUp : TrendingDown;
    const trendColor = trendPositive ? 'text-emerald-400' : trendNegative ? 'text-rose-400' : 'text-zinc-400';

    return (
        <motion.div
            ref={ref}
            className={cn(
                'relative overflow-hidden rounded-2xl p-6',
                'bg-black/90 backdrop-blur-xl',
                'border border-white/[0.08]',
                'group cursor-pointer',
                className
            )}
            onHoverStart={() => setIsHovered(true)}
            onHoverEnd={() => setIsHovered(false)}
            initial={{ opacity: 0, y: 30, filter: 'blur(8px)' }}
            animate={isInView ? {
                opacity: 1,
                y: 0,
                filter: 'blur(0px)',
            } : {}}
            whileHover={{
                y: -4,
                transition: { duration: 0.3 }
            }}
            transition={{
                type: 'spring',
                stiffness: 100,
                damping: 15,
                delay,
            }}
            style={{
                boxShadow: isHovered
                    ? `0 0 40px ${glowColor}40, inset 0 1px 0 rgba(255,255,255,0.05)`
                    : `0 0 20px ${glowColor}20, inset 0 1px 0 rgba(255,255,255,0.05)`,
            }}
        >
            {/* Animated glow pulse */}
            <motion.div
                className="absolute inset-0 rounded-2xl pointer-events-none"
                animate={{
                    boxShadow: [
                        `inset 0 0 20px ${glowColor}10`,
                        `inset 0 0 40px ${glowColor}20`,
                        `inset 0 0 20px ${glowColor}10`,
                    ],
                }}
                transition={{
                    duration: 3,
                    repeat: Infinity,
                    ease: 'easeInOut',
                }}
            />

            {/* Sparkline background */}
            <svg
                className="absolute bottom-0 left-0 right-0 h-20 w-full opacity-10"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
            >
                <defs>
                    <linearGradient id={`sparklineGrad-${label}`} x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor={glowColor} />
                        <stop offset="100%" stopColor={glowColor} stopOpacity="0.3" />
                    </linearGradient>
                </defs>
                <motion.path
                    d={sparklinePath}
                    fill="none"
                    stroke={`url(#sparklineGrad-${label})`}
                    strokeWidth="2"
                    vectorEffect="non-scaling-stroke"
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={isInView ? { pathLength: 1, opacity: 1 } : {}}
                    transition={{ duration: 1.5, delay: delay + 0.5, ease: 'easeOut' }}
                />
            </svg>

            {/* Content */}
            <div className="relative z-10">
                {/* Header with icon */}
                <div className="flex items-center justify-between mb-4">
                    <p className="text-xs font-medium uppercase tracking-[0.15em] text-white/50">
                        {label}
                    </p>
                    {Icon && (
                        <motion.div
                            className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center"
                            animate={{ y: [-2, 2, -2] }}
                            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                        >
                            <Icon className="w-5 h-5" style={{ color: glowColor }} />
                        </motion.div>
                    )}
                </div>

                {/* Value */}
                <div className="flex items-baseline gap-1 mb-2">
                    {prefix && (
                        <span className="text-2xl font-semibold text-white/60">{prefix}</span>
                    )}
                    <motion.span className="text-4xl md:text-5xl font-bold text-white">
                        {displayValue}
                    </motion.span>
                    {suffix && (
                        <span className="text-xl font-semibold text-white/60">{suffix}</span>
                    )}
                </div>

                {/* Trend */}
                <div className="flex items-center gap-2">
                    <motion.div
                        className={cn('flex items-center gap-1', trendColor)}
                        animate={{ scale: [1, 1.1, 1] }}
                        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                    >
                        <TrendIcon className="w-4 h-4" />
                        <span className="text-sm font-medium">
                            {trend > 0 ? '+' : ''}{trend}%
                        </span>
                    </motion.div>
                    <span className="text-xs text-white/40">vs last period</span>
                </div>
            </div>
        </motion.div>
    );
}

export default GlowingMetricCard;
