'use client';

import { motion, useSpring, useMotionValue } from 'framer-motion';
import { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';

interface GradientBlob {
    id: number;
    size: number;
    color: string;
    x: string;
    y: string;
    duration: number;
    delay: number;
}

// Muted, dark gradient blobs for 70%+ black aesthetic
const blobs: GradientBlob[] = [
    { id: 1, size: 700, color: 'rgba(99, 102, 241, 0.15)', x: '10%', y: '20%', duration: 30, delay: 0 },
    { id: 2, size: 600, color: 'rgba(139, 92, 246, 0.12)', x: '70%', y: '60%', duration: 35, delay: 2 },
    { id: 3, size: 500, color: 'rgba(6, 182, 212, 0.08)', x: '50%', y: '30%', duration: 28, delay: 4 },
    { id: 4, size: 650, color: 'rgba(59, 130, 246, 0.10)', x: '80%', y: '10%', duration: 32, delay: 1 },
];

interface AnimatedGradientBackgroundProps {
    className?: string;
    followCursor?: boolean;
    /** Opacity of color blobs (0-1, lower = darker) */
    blobOpacity?: number;
}

/**
 * Premium animated background with subtle dark gradient blobs.
 * Designed for 70%+ black aesthetic - colors are heavily muted.
 */
export function AnimatedGradientBackground({
    className,
    followCursor = true,
    blobOpacity = 0.4,
}: AnimatedGradientBackgroundProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const mouseX = useMotionValue(50);
    const mouseY = useMotionValue(50);

    const springX = useSpring(mouseX, { stiffness: 30, damping: 25 });
    const springY = useSpring(mouseY, { stiffness: 30, damping: 25 });

    useEffect(() => {
        if (!followCursor) return;

        const handleMouseMove = (e: MouseEvent) => {
            const rect = containerRef.current?.getBoundingClientRect();
            if (rect) {
                mouseX.set((e.clientX / rect.width) * 100);
                mouseY.set((e.clientY / rect.height) * 100);
            }
        };

        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, [followCursor, mouseX, mouseY]);

    return (
        <div
            ref={containerRef}
            className={cn(
                'fixed inset-0 overflow-hidden pointer-events-none',
                'z-0',
                className
            )}
        >
            {/* Completely black base */}
            <div className="absolute inset-0 bg-black" />

            {/* Subtle gradient blobs - heavily muted */}
            {blobs.map((blob, index) => (
                <motion.div
                    key={blob.id}
                    className="absolute rounded-full will-change-transform"
                    style={{
                        width: blob.size,
                        height: blob.size,
                        background: `radial-gradient(circle at center, ${blob.color} 0%, transparent 60%)`,
                        filter: 'blur(100px)',
                        left: index === 0 ? springX : blob.x,
                        top: index === 0 ? springY : blob.y,
                        transform: 'translate(-50%, -50%)',
                        opacity: blobOpacity,
                    }}
                    animate={{
                        opacity: [blobOpacity * 0.6, blobOpacity, blobOpacity * 0.7, blobOpacity * 0.9, blobOpacity * 0.6],
                        scale: [1, 1.05, 1, 1.08, 1],
                        x: index === 0 ? undefined : [0, 30, 0, -20, 0],
                        y: index === 0 ? undefined : [0, -20, 25, -15, 0],
                    }}
                    transition={{
                        opacity: {
                            duration: blob.duration,
                            repeat: Infinity,
                            ease: 'easeInOut',
                            delay: blob.delay,
                        },
                        scale: {
                            duration: blob.duration * 0.8,
                            repeat: Infinity,
                            ease: 'easeInOut',
                            delay: blob.delay,
                        },
                        x: index === 0 ? undefined : {
                            duration: blob.duration,
                            repeat: Infinity,
                            ease: 'easeInOut',
                            delay: blob.delay,
                        },
                        y: index === 0 ? undefined : {
                            duration: blob.duration,
                            repeat: Infinity,
                            ease: 'easeInOut',
                            delay: blob.delay,
                        },
                    }}
                />
            ))}

            {/* Dark overlay to ensure 70%+ black dominance */}
            <div className="absolute inset-0 bg-black/50" />

            {/* Noise texture overlay */}
            <div
                className="absolute inset-0 opacity-[0.02]"
                style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
                }}
            />
        </div>
    );
}

export default AnimatedGradientBackground;
