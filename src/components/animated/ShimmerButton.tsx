'use client';

import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface ShimmerButtonProps {
    children: React.ReactNode;
    className?: string;
    onClick?: () => void;
    variant?: 'default' | 'outline' | 'ghost';
    shimmerColor?: string;
    shimmerDuration?: number;
}

export function ShimmerButton({
    children,
    className,
    onClick,
    variant = 'default',
    shimmerColor = 'rgba(255, 255, 255, 0.2)',
    shimmerDuration = 2,
}: ShimmerButtonProps) {
    const variantStyles = {
        default: 'bg-gradient-to-r from-violet-600/80 to-purple-600/80',
        outline: 'bg-transparent border border-white/20',
        ghost: 'bg-transparent',
    };

    return (
        <motion.button
            className={cn(
                'relative overflow-hidden px-8 py-4 text-white font-semibold text-sm tracking-wide',
                'rounded-xl transition-all duration-300',
                variantStyles[variant],
                className
            )}
            onClick={onClick}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            style={{
                boxShadow: variant === 'default'
                    ? '0 0 30px rgba(139, 92, 246, 0.3), inset 0 1px 0 rgba(255,255,255,0.1)'
                    : 'inset 0 1px 0 rgba(255,255,255,0.05)',
            }}
        >
            {/* Shimmer effect */}
            <motion.div
                className="absolute inset-0 pointer-events-none"
                style={{
                    background: `linear-gradient(
            110deg,
            transparent 0%,
            transparent 40%,
            ${shimmerColor} 50%,
            transparent 60%,
            transparent 100%
          )`,
                    backgroundSize: '200% 100%',
                }}
                animate={{
                    backgroundPosition: ['200% 0%', '-200% 0%'],
                }}
                transition={{
                    duration: shimmerDuration,
                    repeat: Infinity,
                    ease: 'linear',
                }}
            />

            {/* Inner glow */}
            <div
                className="absolute inset-0 rounded-xl pointer-events-none"
                style={{
                    background: 'linear-gradient(180deg, rgba(255,255,255,0.1) 0%, transparent 50%)',
                }}
            />

            {/* Content */}
            <span className="relative z-10 flex items-center justify-center gap-2">
                {children}
            </span>
        </motion.button>
    );
}

// Rainbow shimmer button
interface RainbowShimmerButtonProps {
    children: React.ReactNode;
    className?: string;
    onClick?: () => void;
}

export function RainbowShimmerButton({
    children,
    className,
    onClick,
}: RainbowShimmerButtonProps) {
    return (
        <motion.button
            className={cn(
                'relative overflow-hidden px-8 py-4 text-white font-semibold text-sm tracking-wide',
                'rounded-xl bg-black/80 backdrop-blur-xl',
                'border border-white/10',
                'transition-all duration-300',
                className
            )}
            onClick={onClick}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            style={{
                boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.05)',
            }}
        >
            {/* Rainbow border animation */}
            <div
                className="absolute -inset-[1px] rounded-xl opacity-60"
                style={{
                    background: 'conic-gradient(from 0deg, #ff0080, #ff8c00, #40e0d0, #00bfff, #9b59b6, #ff0080)',
                    animation: 'rotate-rainbow 3s linear infinite',
                    zIndex: -1,
                }}
            />

            {/* Inner background */}
            <div className="absolute inset-[1px] rounded-xl bg-black/90" />

            {/* Shimmer */}
            <motion.div
                className="absolute inset-0 pointer-events-none"
                style={{
                    background: `linear-gradient(
            110deg,
            transparent 0%,
            transparent 40%,
            rgba(255, 255, 255, 0.15) 50%,
            transparent 60%,
            transparent 100%
          )`,
                    backgroundSize: '200% 100%',
                }}
                animate={{
                    backgroundPosition: ['200% 0%', '-200% 0%'],
                }}
                transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: 'linear',
                }}
            />

            {/* Content */}
            <span className="relative z-10 flex items-center justify-center gap-2">
                {children}
            </span>

            <style>{`
        @keyframes rotate-rainbow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
        </motion.button>
    );
}

export default ShimmerButton;
