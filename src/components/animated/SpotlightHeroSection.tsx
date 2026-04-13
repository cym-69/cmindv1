'use client';

import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';

interface SpotlightHeroSectionProps {
    children: React.ReactNode;
    className?: string;
    gridOpacity?: number;
    spotlightSize?: number;
    spotlightIntensity?: number;
}

export function SpotlightHeroSection({
    children,
    className,
    gridOpacity = 0.02,
    spotlightSize = 600,
    spotlightIntensity = 0.15,
}: SpotlightHeroSectionProps) {
    const containerRef = useRef<HTMLDivElement>(null);

    const mouseX = useMotionValue(0.5);
    const mouseY = useMotionValue(0.5);

    const springX = useSpring(mouseX, { stiffness: 30, damping: 25 });
    const springY = useSpring(mouseY, { stiffness: 30, damping: 25 });

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            const rect = containerRef.current?.getBoundingClientRect();
            if (rect) {
                mouseX.set((e.clientX - rect.left) / rect.width);
                mouseY.set((e.clientY - rect.top) / rect.height);
            }
        };

        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, [mouseX, mouseY]);

    const spotlightX = useTransform(springX, [0, 1], ['0%', '100%']);
    const spotlightY = useTransform(springY, [0, 1], ['0%', '100%']);

    return (
        <div
            ref={containerRef}
            className={cn(
                'relative min-h-screen flex items-center justify-center overflow-hidden',
                className
            )}
        >
            {/* Grid overlay */}
            <div
                className="absolute inset-0 pointer-events-none"
                style={{
                    backgroundImage: `
            linear-gradient(rgba(255, 255, 255, ${gridOpacity}) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255, 255, 255, ${gridOpacity}) 1px, transparent 1px)
          `,
                    backgroundSize: '60px 60px',
                }}
            />

            {/* Spotlight effect */}
            <motion.div
                className="absolute inset-0 pointer-events-none"
                style={{
                    background: `radial-gradient(${spotlightSize}px circle at ${spotlightX.get()} ${spotlightY.get()}, rgba(139, 92, 246, ${spotlightIntensity}), transparent 40%)`,
                }}
            />

            {/* Secondary spotlight (cyan) */}
            <motion.div
                className="absolute inset-0 pointer-events-none"
                style={{
                    background: `radial-gradient(${spotlightSize * 0.7}px circle at calc(100% - ${spotlightX.get()}) calc(100% - ${spotlightY.get()}), rgba(6, 182, 212, ${spotlightIntensity * 0.6}), transparent 40%)`,
                }}
            />

            {/* Content */}
            <div className="relative z-10 w-full">
                {children}
            </div>
        </div>
    );
}

// Animated headline for hero
interface AnimatedHeadlineProps {
    text: string;
    className?: string;
    as?: 'h1' | 'h2' | 'h3';
}

export function AnimatedHeadline({ text, className, as: Component = 'h1' }: AnimatedHeadlineProps) {
    const words = text.split(' ');

    const containerVariants = {
        hidden: {},
        visible: {
            transition: {
                staggerChildren: 0.08,
            },
        },
    };

    const wordVariants = {
        hidden: {
            opacity: 0,
            y: 40,
            filter: 'blur(8px)',
        },
        visible: {
            opacity: 1,
            y: 0,
            filter: 'blur(0px)',
            transition: {
                type: 'spring' as const,
                stiffness: 100,
                damping: 15,
            }
        },
    };

    return (
        <Component className={cn(className)}>
            <motion.span
                className="inline-flex flex-wrap justify-center"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
            >
                {words.map((word, index) => (
                    <motion.span
                        key={index}
                        variants={wordVariants}
                        className="inline-block mr-[0.25em]"
                        style={{ willChange: 'transform, opacity, filter' }}
                    >
                        {word}
                    </motion.span>
                ))}
            </motion.span>
        </Component>
    );
}

// Gradient text shimmer effect
interface GradientShimmerTextProps {
    text: string;
    className?: string;
}

export function GradientShimmerText({ text, className }: GradientShimmerTextProps) {
    return (
        <motion.span
            className={cn(
                'inline-block bg-clip-text text-transparent',
                className
            )}
            style={{
                backgroundImage: 'linear-gradient(90deg, #ff0080, #ff8c00, #40e0d0, #00bfff, #9b59b6, #ff0080)',
                backgroundSize: '200% 100%',
            }}
            animate={{
                backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
            }}
            transition={{
                duration: 4,
                repeat: Infinity,
                ease: 'linear',
            }}
        >
            {text}
        </motion.span>
    );
}

export default SpotlightHeroSection;
