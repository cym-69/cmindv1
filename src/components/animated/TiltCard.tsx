'use client';

import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { useRef, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface TiltCardProps {
    children: ReactNode;
    className?: string;
    tiltAmount?: number;
    perspective?: number;
    glareEnabled?: boolean;
    scale?: number;
}

export function TiltCard({
    children,
    className,
    tiltAmount = 15,
    perspective = 1000,
    glareEnabled = true,
    scale = 1.02,
}: TiltCardProps) {
    const ref = useRef<HTMLDivElement>(null);

    const x = useMotionValue(0.5);
    const y = useMotionValue(0.5);

    const springConfig = { stiffness: 300, damping: 30 };
    const rotateX = useSpring(useTransform(y, [0, 1], [tiltAmount, -tiltAmount]), springConfig);
    const rotateY = useSpring(useTransform(x, [0, 1], [-tiltAmount, tiltAmount]), springConfig);

    // Glare position
    const glareX = useTransform(x, [0, 1], ['0%', '100%']);
    const glareY = useTransform(y, [0, 1], ['0%', '100%']);

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!ref.current) return;

        const rect = ref.current.getBoundingClientRect();
        const xPos = (e.clientX - rect.left) / rect.width;
        const yPos = (e.clientY - rect.top) / rect.height;

        x.set(xPos);
        y.set(yPos);
    };

    const handleMouseLeave = () => {
        x.set(0.5);
        y.set(0.5);
    };

    return (
        <motion.div
            ref={ref}
            className={cn('relative group', className)}
            style={{
                perspective: `${perspective}px`,
                transformStyle: 'preserve-3d',
            }}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
        >
            <motion.div
                className={cn(
                    'relative w-full h-full rounded-2xl overflow-hidden',
                    'bg-black/90 backdrop-blur-xl',
                    'border border-white/[0.08]',
                )}
                style={{
                    rotateX,
                    rotateY,
                    transformStyle: 'preserve-3d',
                    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.05)',
                }}
                whileHover={{ scale }}
                transition={{ duration: 0.3 }}
            >
                {/* Glare effect */}
                {glareEnabled && (
                    <motion.div
                        className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                        style={{
                            background: `radial-gradient(circle at ${glareX} ${glareY}, rgba(255,255,255,0.15) 0%, transparent 50%)`,
                        }}
                    />
                )}

                {/* Reflection layer */}
                <div
                    className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    style={{
                        background: 'linear-gradient(135deg, rgba(255,255,255,0.1) 0%, transparent 40%, transparent 60%, rgba(255,255,255,0.05) 100%)',
                    }}
                />

                {/* Content with depth layers */}
                <div
                    className="relative z-10 p-6"
                    style={{ transform: 'translateZ(20px)' }}
                >
                    {children}
                </div>
            </motion.div>
        </motion.div>
    );
}

// 3D Card with multiple depth layers
interface LayeredTiltCardProps {
    children: ReactNode;
    className?: string;
    layers?: Array<{
        content: ReactNode;
        depth: number;
        className?: string;
    }>;
}

export function LayeredTiltCard({ children, className, layers = [] }: LayeredTiltCardProps) {
    const ref = useRef<HTMLDivElement>(null);

    const x = useMotionValue(0.5);
    const y = useMotionValue(0.5);

    const springConfig = { stiffness: 300, damping: 30 };
    const rotateX = useSpring(useTransform(y, [0, 1], [10, -10]), springConfig);
    const rotateY = useSpring(useTransform(x, [0, 1], [-10, 10]), springConfig);

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!ref.current) return;

        const rect = ref.current.getBoundingClientRect();
        const xPos = (e.clientX - rect.left) / rect.width;
        const yPos = (e.clientY - rect.top) / rect.height;

        x.set(xPos);
        y.set(yPos);
    };

    const handleMouseLeave = () => {
        x.set(0.5);
        y.set(0.5);
    };

    return (
        <motion.div
            ref={ref}
            className={cn('relative group', className)}
            style={{
                perspective: '1000px',
                transformStyle: 'preserve-3d',
            }}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
        >
            <motion.div
                className={cn(
                    'relative w-full h-full rounded-2xl overflow-hidden',
                    'bg-black/90 backdrop-blur-xl',
                    'border border-white/[0.08]',
                )}
                style={{
                    rotateX,
                    rotateY,
                    transformStyle: 'preserve-3d',
                    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.05)',
                }}
            >
                {/* Background layer */}
                <div
                    className="absolute inset-0"
                    style={{ transform: 'translateZ(0px)' }}
                />

                {/* Additional layers */}
                {layers.map((layer, index) => (
                    <div
                        key={index}
                        className={cn('absolute', layer.className)}
                        style={{
                            transform: `translateZ(${layer.depth}px)`,
                        }}
                    >
                        {layer.content}
                    </div>
                ))}

                {/* Main content */}
                <div
                    className="relative z-10 p-6"
                    style={{ transform: 'translateZ(40px)' }}
                >
                    {children}
                </div>
            </motion.div>
        </motion.div>
    );
}

export default TiltCard;
