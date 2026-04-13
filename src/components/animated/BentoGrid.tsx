'use client';

import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import { cn } from '@/lib/utils';

interface BentoItem {
    id: string;
    content: React.ReactNode;
    className?: string;
    colSpan?: number;
    rowSpan?: number;
    featured?: boolean;
}

interface BentoGridProps {
    items: BentoItem[];
    className?: string;
    gap?: number;
}

export function BentoGrid({ items, className, gap = 4 }: BentoGridProps) {
    const ref = useRef<HTMLDivElement>(null);
    const isInView = useInView(ref, { once: true, margin: '-100px' });

    const containerVariants = {
        hidden: {},
        visible: {
            transition: {
                staggerChildren: 0.1,
            },
        },
    };

    const itemVariants = {
        hidden: {
            opacity: 0,
            y: 30,
            filter: 'blur(8px)',
            scale: 0.95,
        },
        visible: {
            opacity: 1,
            y: 0,
            filter: 'blur(0px)',
            scale: 1,
            transition: {
                type: 'spring' as const,
                stiffness: 100,
                damping: 15,
            }
        },
    };

    return (
        <motion.div
            ref={ref}
            className={cn(
                'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 auto-rows-min',
                className
            )}
            style={{ gap: `${gap * 4}px` }}
            variants={containerVariants}
            initial="hidden"
            animate={isInView ? 'visible' : 'hidden'}
        >
            {items.map((item) => (
                <motion.div
                    key={item.id}
                    variants={itemVariants}
                    className={cn(
                        'relative',
                        item.colSpan === 2 && 'md:col-span-2',
                        item.colSpan === 3 && 'md:col-span-3',
                        item.rowSpan === 2 && 'row-span-2',
                        item.className
                    )}
                    whileHover={{
                        scale: 1.02,
                        transition: { duration: 0.3 }
                    }}
                >
                    {item.featured ? (
                        <FeaturedBentoCard>
                            {item.content}
                        </FeaturedBentoCard>
                    ) : (
                        <BentoCard>
                            {item.content}
                        </BentoCard>
                    )}
                </motion.div>
            ))}
        </motion.div>
    );
}

// Standard bento card
interface BentoCardProps {
    children: React.ReactNode;
    className?: string;
}

export function BentoCard({ children, className }: BentoCardProps) {
    return (
        <div
            className={cn(
                'relative h-full rounded-2xl overflow-hidden',
                'bg-black/80 backdrop-blur-xl',
                'border border-white/[0.08]',
                'group',
                className
            )}
            style={{
                boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.05)',
            }}
        >
            {/* Hover glow */}
            <div
                className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                style={{
                    background: 'radial-gradient(ellipse at center, rgba(139,92,246,0.1) 0%, transparent 70%)',
                }}
            />

            {/* Content */}
            <div className="relative z-10 h-full p-6">
                {children}
            </div>
        </div>
    );
}

// Featured bento card with rainbow border
interface FeaturedBentoCardProps {
    children: React.ReactNode;
    className?: string;
}

export function FeaturedBentoCard({ children, className }: FeaturedBentoCardProps) {
    return (
        <div className={cn('relative h-full group', className)}>
            {/* Rainbow border */}
            <div
                className="absolute -inset-[1px] rounded-[18px] opacity-70 group-hover:opacity-100 transition-opacity duration-300"
                style={{
                    background: 'conic-gradient(from 0deg, #ff0080, #ff8c00, #40e0d0, #00bfff, #9b59b6, #ff0080)',
                    animation: 'rotate-rainbow 4s linear infinite',
                }}
            />

            {/* Glow */}
            <div
                className="absolute -inset-[1px] rounded-[18px] blur-md opacity-40 group-hover:opacity-60 transition-opacity duration-300"
                style={{
                    background: 'conic-gradient(from 0deg, #ff0080, #ff8c00, #40e0d0, #00bfff, #9b59b6, #ff0080)',
                    animation: 'rotate-rainbow 4s linear infinite',
                }}
            />

            {/* Card content */}
            <div
                className={cn(
                    'relative h-full rounded-2xl overflow-hidden',
                    'bg-black/95 backdrop-blur-xl',
                )}
                style={{
                    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.05)',
                }}
            >
                <div className="h-full p-6">
                    {children}
                </div>
            </div>

            <style>{`
        @keyframes rotate-rainbow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
        </div>
    );
}

export default BentoGrid;
