'use client';

import React, { useEffect, useRef, useCallback } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';

interface MouseSpotlightProps {
    /** Primary spotlight diameter in pixels */
    size?: number;
    /** Core light intensity (0-1) */
    intensity?: number;
    /** Secondary ambient glow size multiplier */
    ambientScale?: number;
    /** Enable soft edge falloff with multiple layers */
    softEdge?: boolean;
    /** Spring stiffness for mouse following (higher = faster) */
    stiffness?: number;
    /** Spring damping (higher = less bouncy) */
    damping?: number;
    /** Enable secondary ambient pulse */
    enablePulse?: boolean;
    /** Z-index for spotlight layer */
    zIndex?: number;
}

/**
 * Premium mouse-following spotlight component with layered glow effects.
 * Uses Framer Motion spring physics for smooth cursor tracking.
 * 
 * Features:
 * - Primary focused spotlight
 * - Secondary ambient glow layer
 * - Soft multi-step gradient falloff
 * - Optional subtle pulse animation
 * - Hardware-accelerated transforms
 */
export function MouseSpotlight({
    size = 500,
    intensity = 0.12,
    ambientScale = 1.8,
    softEdge = true,
    stiffness = 120,
    damping = 25,
    enablePulse = true,
    zIndex = 5,
}: MouseSpotlightProps) {
    const containerRef = useRef<HTMLDivElement>(null);

    // Core mouse position with spring physics
    const mouseX = useMotionValue(typeof window !== 'undefined' ? window.innerWidth / 2 : 0);
    const mouseY = useMotionValue(typeof window !== 'undefined' ? window.innerHeight / 2 : 0);

    // Smoothed spring values for primary spotlight
    const springX = useSpring(mouseX, { stiffness, damping });
    const springY = useSpring(mouseY, { stiffness, damping });

    // Slower spring for ambient layer (creates parallax effect)
    const ambientSpringX = useSpring(mouseX, { stiffness: stiffness * 0.6, damping: damping * 1.2 });
    const ambientSpringY = useSpring(mouseY, { stiffness: stiffness * 0.6, damping: damping * 1.2 });

    // Velocity-based intensity boost
    const velocityX = useMotionValue(0);
    const velocityY = useMotionValue(0);
    const velocityMagnitude = useTransform([velocityX, velocityY], ([vx, vy]) => {
        const v = Math.sqrt((vx as number) ** 2 + (vy as number) ** 2);
        return Math.min(v / 50, 0.3); // Cap at 0.3 boost
    });

    // Event handler with useCallback for performance
    const handleMouseMove = useCallback((e: MouseEvent) => {
        if (!containerRef.current) return;
        const rect = containerRef.current.getBoundingClientRect();
        const newX = e.clientX - rect.left;
        const newY = e.clientY - rect.top;

        // Calculate velocity for intensity boost
        velocityX.set(Math.abs(newX - mouseX.get()));
        velocityY.set(Math.abs(newY - mouseY.get()));

        mouseX.set(newX);
        mouseY.set(newY);
    }, [mouseX, mouseY, velocityX, velocityY]);

    useEffect(() => {
        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, [handleMouseMove]);

    // Gradient definitions for soft falloff
    const primaryGradient = softEdge
        ? `radial-gradient(circle,
            rgba(255,255,255,${intensity * 1.5}) 0%,
            rgba(255,255,255,${intensity}) 15%,
            rgba(255,255,255,${intensity * 0.6}) 35%,
            rgba(255,255,255,${intensity * 0.2}) 55%,
            transparent 75%
          )`
        : `radial-gradient(circle, rgba(255,255,255,${intensity}) 0%, transparent 60%)`;

    const ambientGradient = `radial-gradient(circle,
        rgba(255,255,255,${intensity * 0.3}) 0%,
        rgba(255,255,255,${intensity * 0.1}) 40%,
        transparent 70%
    )`;

    const ambientSize = size * ambientScale;

    return (
        <div
            ref={containerRef}
            className="fixed inset-0 overflow-hidden pointer-events-none"
            style={{ zIndex }}
            aria-hidden="true"
        >
            {/* Ambient glow layer (slower, larger, dimmer) */}
            <motion.div
                className="absolute rounded-full will-change-transform"
                style={{
                    x: ambientSpringX,
                    y: ambientSpringY,
                    width: ambientSize,
                    height: ambientSize,
                    marginLeft: -ambientSize / 2,
                    marginTop: -ambientSize / 2,
                    background: ambientGradient,
                    filter: 'blur(60px)',
                }}
            />

            {/* Primary spotlight layer */}
            <motion.div
                className="absolute rounded-full will-change-transform"
                style={{
                    x: springX,
                    y: springY,
                    width: size,
                    height: size,
                    marginLeft: -size / 2,
                    marginTop: -size / 2,
                    background: primaryGradient,
                    filter: 'blur(35px)',
                }}
                animate={enablePulse ? {
                    scale: [1, 1.03, 1],
                    opacity: [1, 0.95, 1],
                } : undefined}
                transition={enablePulse ? {
                    duration: 4,
                    repeat: Infinity,
                    ease: 'easeInOut',
                } : undefined}
            />

            {/* Inner bright core */}
            <motion.div
                className="absolute rounded-full will-change-transform"
                style={{
                    x: springX,
                    y: springY,
                    width: size * 0.4,
                    height: size * 0.4,
                    marginLeft: -(size * 0.4) / 2,
                    marginTop: -(size * 0.4) / 2,
                    background: `radial-gradient(circle, rgba(255,255,255,${intensity * 0.5}) 0%, transparent 70%)`,
                    filter: 'blur(20px)',
                }}
            />
        </div>
    );
}

/**
 * Illumination zone component for element-specific hover glow effects.
 * Adds a subtle radial gradient that follows cursor within the element bounds.
 */
interface IlluminationZoneProps {
    children: React.ReactNode;
    className?: string;
    intensity?: number;
}

export function IlluminationZone({
    children,
    className = '',
    intensity = 0.04,
}: IlluminationZoneProps) {
    const ref = useRef<HTMLDivElement>(null);
    const [mousePos, setMousePos] = React.useState({ x: 50, y: 50 });
    const [isHovered, setIsHovered] = React.useState(false);

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!ref.current) return;
        const rect = ref.current.getBoundingClientRect();
        setMousePos({
            x: ((e.clientX - rect.left) / rect.width) * 100,
            y: ((e.clientY - rect.top) / rect.height) * 100,
        });
    };

    return (
        <div
            ref={ref}
            onMouseMove={handleMouseMove}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            className={`relative overflow-hidden transition-all duration-300 ${className}`}
            style={{
                background: isHovered
                    ? `radial-gradient(circle at ${mousePos.x}% ${mousePos.y}%, rgba(255,255,255,${intensity}) 0%, transparent 50%)`
                    : 'transparent',
            }}
        >
            {children}
        </div>
    );
}

export default MouseSpotlight;
