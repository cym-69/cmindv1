'use client';

import { motion, useSpring, useTransform, useInView } from 'framer-motion';
import { useRef, useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

interface NumberTickerProps {
    value: number;
    prefix?: string;
    suffix?: string;
    decimals?: number;
    className?: string;
    delay?: number;
    duration?: number;
}

export function NumberTicker({
    value,
    prefix = '',
    suffix = '',
    decimals = 0,
    className,
    delay = 0,
    duration = 1.5,
}: NumberTickerProps) {
    const ref = useRef<HTMLSpanElement>(null);
    const isInView = useInView(ref, { once: true, margin: '-50px' });
    const [hasAnimated, setHasAnimated] = useState(false);

    const springValue = useSpring(0, {
        stiffness: 50,
        damping: 20,
        duration: duration * 1000,
    });

    const displayValue = useTransform(springValue, (latest) => {
        if (decimals > 0) {
            return latest.toFixed(decimals);
        }
        return Math.round(latest).toLocaleString();
    });

    useEffect(() => {
        if (isInView && !hasAnimated) {
            const timeout = setTimeout(() => {
                springValue.set(value);
                setHasAnimated(true);
            }, delay * 1000);
            return () => clearTimeout(timeout);
        }
    }, [isInView, value, springValue, hasAnimated, delay]);

    return (
        <span ref={ref} className={cn('inline-flex items-baseline', className)}>
            {prefix && (
                <span className="text-inherit opacity-60">{prefix}</span>
            )}
            <motion.span className="text-inherit">
                {displayValue}
            </motion.span>
            {suffix && (
                <span className="text-inherit opacity-60">{suffix}</span>
            )}
        </span>
    );
}

// Animated counter with custom formatting
interface AnimatedCounterProps {
    from?: number;
    to: number;
    format?: (value: number) => string;
    className?: string;
    delay?: number;
}

export function AnimatedCounter({
    from = 0,
    to,
    format,
    className,
    delay = 0,
}: AnimatedCounterProps) {
    const ref = useRef<HTMLSpanElement>(null);
    const isInView = useInView(ref, { once: true, margin: '-50px' });
    const [displayValue, setDisplayValue] = useState(from);

    useEffect(() => {
        if (!isInView) return;

        const timeout = setTimeout(() => {
            const duration = 1500;
            const startTime = Date.now();
            const startValue = from;
            const endValue = to;

            const animate = () => {
                const elapsed = Date.now() - startTime;
                const progress = Math.min(elapsed / duration, 1);

                // Ease out cubic
                const eased = 1 - Math.pow(1 - progress, 3);
                const current = startValue + (endValue - startValue) * eased;

                setDisplayValue(current);

                if (progress < 1) {
                    requestAnimationFrame(animate);
                }
            };

            requestAnimationFrame(animate);
        }, delay * 1000);

        return () => clearTimeout(timeout);
    }, [isInView, from, to, delay]);

    const formattedValue = format ? format(displayValue) : Math.round(displayValue).toLocaleString();

    return (
        <span ref={ref} className={className}>
            {formattedValue}
        </span>
    );
}

export default NumberTicker;
