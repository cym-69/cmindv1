'use client';

import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface RainbowBorderCardProps {
    children: React.ReactNode;
    className?: string;
    contentClassName?: string;
    animationDuration?: number;
    glowIntensity?: 'low' | 'medium' | 'high';
}

export function RainbowBorderCard({
    children,
    className,
    contentClassName,
    animationDuration = 3,
    glowIntensity = 'medium',
}: RainbowBorderCardProps) {
    const glowStyles = {
        low: '0 0 20px',
        medium: '0 0 40px',
        high: '0 0 60px',
    };

    return (
        <motion.div
            className={cn('relative p-[2px] rounded-[22px]', className)}
            style={{
                background: 'conic-gradient(from var(--angle, 0deg), #ff0080, #ff8c00, #40e0d0, #00bfff, #9b59b6, #ff0080)',
                boxShadow: `${glowStyles[glowIntensity]} rgba(255, 0, 128, 0.3)`,
            }}
            animate={{
                '--angle': '360deg',
            } as Record<string, string>}
            transition={{
                duration: animationDuration,
                repeat: Infinity,
                ease: 'linear',
            }}
        >
            {/* Inner card content */}
            <div
                className={cn(
                    'relative rounded-[20px] bg-black/90 backdrop-blur-xl',
                    'h-full w-full',
                    contentClassName
                )}
            >
                {/* Inner border */}
                <div
                    className="absolute inset-0 rounded-[20px] pointer-events-none"
                    style={{
                        border: '1px solid rgba(255, 255, 255, 0.05)',
                    }}
                />

                {/* Inner glow */}
                <div
                    className="absolute inset-0 rounded-[20px] pointer-events-none"
                    style={{
                        background: 'linear-gradient(180deg, rgba(255,255,255,0.03) 0%, transparent 50%)',
                    }}
                />

                {children}
            </div>
        </motion.div>
    );
}

// Alternative version using pseudo-element approach
interface RainbowBorderCardV2Props {
    children: React.ReactNode;
    className?: string;
    contentClassName?: string;
}

export function RainbowBorderCardV2({
    children,
    className,
    contentClassName,
}: RainbowBorderCardV2Props) {
    return (
        <div className={cn('relative group', className)}>
            {/* Animated rainbow border */}
            <div
                className="absolute -inset-[2px] rounded-[22px] opacity-100 group-hover:opacity-100 transition-opacity duration-300"
                style={{
                    background: 'conic-gradient(from 0deg, #ff0080, #ff8c00, #40e0d0, #00bfff, #9b59b6, #ff0080)',
                    animation: 'rotate-rainbow 3s linear infinite',
                }}
            />

            {/* Glow effect */}
            <div
                className="absolute -inset-[2px] rounded-[22px] blur-lg opacity-50 group-hover:opacity-70 transition-opacity duration-300"
                style={{
                    background: 'conic-gradient(from 0deg, #ff0080, #ff8c00, #40e0d0, #00bfff, #9b59b6, #ff0080)',
                    animation: 'rotate-rainbow 3s linear infinite',
                }}
            />

            {/* Card content */}
            <div
                className={cn(
                    'relative rounded-[20px] bg-black/95 backdrop-blur-xl',
                    'h-full w-full',
                    contentClassName
                )}
            >
                {children}
            </div>

            <style>{`
        @keyframes rotate-rainbow {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }
      `}</style>
        </div>
    );
}

export default RainbowBorderCard;
