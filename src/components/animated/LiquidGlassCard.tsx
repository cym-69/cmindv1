'use client';

import React, { useRef, useState, useCallback } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { cn } from '@/lib/utils';

// ============================================================================
// Types
// ============================================================================

type CardVariant = 'default' | 'elevated' | 'interactive' | 'bordered' | 'glow';
type CardSize = 'sm' | 'md' | 'lg' | 'xl';

interface LiquidGlassCardProps {
    children: React.ReactNode;
    className?: string;
    variant?: CardVariant;
    size?: CardSize;
    /** Enable hover lift animation */
    enableHover?: boolean;
    /** Enable mouse-following inner glow */
    enableMouseGlow?: boolean;
    /** Enable corner ambient glow */
    enableCornerGlow?: boolean;
    /** Enable top specular highlight */
    enableSpecular?: boolean;
    /** Custom glow color for 'glow' variant */
    glowColor?: string;
    /** Click handler for interactive variant */
    onClick?: () => void;
    /** As HTML element */
    as?: 'div' | 'article' | 'section' | 'aside';
}

// ============================================================================
// Variant Styles (70%+ Black Aesthetic)
// ============================================================================

const variantStyles: Record<CardVariant, string> = {
    default: 'bg-black/70 border-white/[0.06]',
    elevated: 'bg-black/75 border-white/[0.08] shadow-[0_24px_64px_rgba(0,0,0,0.5)]',
    interactive: 'bg-black/70 border-white/[0.06] hover:bg-black/75 hover:border-white/[0.10] cursor-pointer',
    bordered: 'bg-black/60 border-white/[0.12]',
    glow: 'bg-black/75 border-white/[0.08]',
};

const sizeStyles: Record<CardSize, string> = {
    sm: 'p-3 md:p-4 rounded-xl',
    md: 'p-4 md:p-6 rounded-2xl',
    lg: 'p-6 md:p-8 rounded-3xl',
    xl: 'p-6 md:p-10 rounded-3xl',
};

// ============================================================================
// Component
// ============================================================================

export function LiquidGlassCard({
    children,
    className,
    variant = 'default',
    size = 'md',
    enableHover = true,
    enableMouseGlow = false,
    enableCornerGlow = true,
    enableSpecular = true,
    glowColor = 'rgba(139, 92, 246, 0.15)',
    onClick,
    as: Component = 'div',
    ...props
}: LiquidGlassCardProps & React.ComponentProps<typeof motion.div>) {
    const cardRef = useRef<HTMLDivElement>(null);
    const [isHovered, setIsHovered] = useState(false);

    // Mouse glow position
    const mouseX = useMotionValue(50);
    const mouseY = useMotionValue(50);
    const springX = useSpring(mouseX, { stiffness: 200, damping: 30 });
    const springY = useSpring(mouseY, { stiffness: 200, damping: 30 });

    const handleMouseMove = useCallback((e: React.MouseEvent) => {
        if (!enableMouseGlow || !cardRef.current) return;
        const rect = cardRef.current.getBoundingClientRect();
        mouseX.set(((e.clientX - rect.left) / rect.width) * 100);
        mouseY.set(((e.clientY - rect.top) / rect.height) * 100);
    }, [enableMouseGlow, mouseX, mouseY]);

    const MotionComponent = motion[Component] as typeof motion.div;

    return (
        <MotionComponent
            ref={cardRef}
            className={cn(
                'relative overflow-hidden border backdrop-blur-2xl',
                'transition-all duration-300 ease-out',
                variantStyles[variant],
                sizeStyles[size],
                className
            )}
            onClick={onClick}
            onMouseMove={handleMouseMove}
            onHoverStart={() => setIsHovered(true)}
            onHoverEnd={() => setIsHovered(false)}
            whileHover={enableHover ? { y: -4, scale: 1.01 } : undefined}
            style={variant === 'glow' ? {
                boxShadow: isHovered
                    ? `0 24px 80px ${glowColor}, 0 0 60px ${glowColor}`
                    : `0 16px 48px ${glowColor.replace('0.15', '0.08')}`,
            } : undefined}
            {...props}
        >
            {/* Top specular highlight - premium glossy effect */}
            {enableSpecular && (
                <div
                    className={cn(
                        'absolute inset-x-0 top-0 h-[1px] z-10 pointer-events-none',
                        'bg-gradient-to-r from-transparent via-white/15 to-transparent',
                        'transition-all duration-300',
                        isHovered && 'via-white/25'
                    )}
                />
            )}

            {/* Left edge subtle highlight */}
            <div
                className="absolute left-0 inset-y-0 w-[1px] pointer-events-none opacity-30"
                style={{
                    background: 'linear-gradient(180deg, rgba(255,255,255,0.1) 0%, transparent 30%, transparent 70%, rgba(255,255,255,0.05) 100%)',
                }}
            />

            {/* Corner glow effect */}
            {enableCornerGlow && (
                <>
                    <div
                        className="absolute -top-24 -right-24 w-48 h-48 rounded-full pointer-events-none transition-opacity duration-500"
                        style={{
                            background: 'radial-gradient(circle, rgba(255,255,255,0.03) 0%, transparent 70%)',
                            filter: 'blur(40px)',
                            opacity: isHovered ? 1 : 0.6,
                        }}
                    />
                    <div
                        className="absolute -bottom-16 -left-16 w-32 h-32 rounded-full pointer-events-none transition-opacity duration-500"
                        style={{
                            background: 'radial-gradient(circle, rgba(255,255,255,0.02) 0%, transparent 70%)',
                            filter: 'blur(30px)',
                            opacity: isHovered ? 0.8 : 0.4,
                        }}
                    />
                </>
            )}

            {/* Mouse-following inner glow */}
            {enableMouseGlow && isHovered && (
                <motion.div
                    className="absolute pointer-events-none"
                    style={{
                        left: springX,
                        top: springY,
                        width: 200,
                        height: 200,
                        marginLeft: -100,
                        marginTop: -100,
                        background: 'radial-gradient(circle, rgba(255,255,255,0.06) 0%, transparent 60%)',
                        filter: 'blur(20px)',
                    }}
                />
            )}

            {/* Inner gradient for depth */}
            <div
                className="absolute inset-0 pointer-events-none"
                style={{
                    background: 'linear-gradient(180deg, rgba(255,255,255,0.04) 0%, transparent 30%, transparent 70%, rgba(0,0,0,0.1) 100%)',
                    borderRadius: 'inherit',
                }}
            />

            {/* Content */}
            <div className="relative z-10">
                {children}
            </div>
        </MotionComponent>
    );
}

// ============================================================================
// Card Header
// ============================================================================

interface CardHeaderProps {
    children: React.ReactNode;
    className?: string;
    /** Optional action element */
    action?: React.ReactNode;
}

export function LiquidGlassCardHeader({ children, className, action }: CardHeaderProps) {
    return (
        <div className={cn('flex items-start justify-between mb-4', className)}>
            <div className="flex-1">{children}</div>
            {action && <div className="ml-4">{action}</div>}
        </div>
    );
}

// ============================================================================
// Card Title
// ============================================================================

interface CardTitleProps {
    children: React.ReactNode;
    className?: string;
    as?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
}

export function LiquidGlassCardTitle({ children, className, as: Tag = 'h3' }: CardTitleProps) {
    return (
        <Tag className={cn('text-lg font-bold text-white', className)}>
            {children}
        </Tag>
    );
}

// ============================================================================
// Card Description
// ============================================================================

interface CardDescriptionProps {
    children: React.ReactNode;
    className?: string;
}

export function LiquidGlassCardDescription({ children, className }: CardDescriptionProps) {
    return (
        <p className={cn('text-sm text-white/60 mt-1', className)}>
            {children}
        </p>
    );
}

// ============================================================================
// Card Content
// ============================================================================

interface CardContentProps {
    children: React.ReactNode;
    className?: string;
}

export function LiquidGlassCardContent({ children, className }: CardContentProps) {
    return (
        <div className={cn('text-white/80', className)}>
            {children}
        </div>
    );
}

// ============================================================================
// Card Footer
// ============================================================================

interface CardFooterProps {
    children: React.ReactNode;
    className?: string;
}

export function LiquidGlassCardFooter({ children, className }: CardFooterProps) {
    return (
        <div className={cn('flex items-center gap-3 mt-6 pt-4 border-t border-white/[0.06]', className)}>
            {children}
        </div>
    );
}

// ============================================================================
// Card Grid
// ============================================================================

interface CardGridProps {
    children: React.ReactNode;
    className?: string;
    columns?: 2 | 3 | 4;
}

export function LiquidGlassCardGrid({ children, className, columns = 3 }: CardGridProps) {
    const colClasses = {
        2: 'grid-cols-1 md:grid-cols-2',
        3: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
        4: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
    };

    return (
        <div className={cn('grid gap-6', colClasses[columns], className)}>
            {children}
        </div>
    );
}

// ============================================================================
// Stat Card (Pre-built pattern)
// ============================================================================

interface StatCardProps {
    title: string;
    value: string | number;
    change?: string;
    changeType?: 'positive' | 'negative' | 'neutral';
    icon?: React.ReactNode;
    className?: string;
}

export function LiquidGlassStatCard({
    title,
    value,
    change,
    changeType = 'neutral',
    icon,
    className,
}: StatCardProps) {
    const changeColors = {
        positive: 'text-emerald-400',
        negative: 'text-red-400',
        neutral: 'text-white/50',
    };

    return (
        <LiquidGlassCard
            variant="elevated"
            size="md"
            enableMouseGlow
            className={className}
        >
            <div className="flex items-start justify-between">
                <div>
                    <p className="text-sm text-white/50 font-medium">{title}</p>
                    <p className="text-3xl font-bold text-white mt-1">{value}</p>
                    {change && (
                        <p className={cn('text-sm mt-2', changeColors[changeType])}>
                            {changeType === 'positive' && '↑ '}
                            {changeType === 'negative' && '↓ '}
                            {change}
                        </p>
                    )}
                </div>
                {icon && (
                    <div className="p-3 rounded-xl bg-white/[0.04] border border-white/[0.06]">
                        {icon}
                    </div>
                )}
            </div>
        </LiquidGlassCard>
    );
}

export default LiquidGlassCard;
