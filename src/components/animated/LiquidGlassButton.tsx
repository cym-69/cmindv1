'use client';

import { motion, useMotionValue, AnimatePresence } from 'framer-motion';
import { useId, useRef, useState, useEffect, useCallback } from 'react';
import { cn } from '@/lib/utils';

// ============================================================================
// Types
// ============================================================================

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'success';
type ButtonSize = 'sm' | 'md' | 'lg' | 'xl';

interface LiquidGlassButtonProps {
    children: React.ReactNode;
    className?: string;
    onClick?: () => void;
    variant?: ButtonVariant;
    size?: ButtonSize;
    /** Enable liquid distortion SVG filter */
    enableLiquidEffect?: boolean;
    /** Enable click ripple animation */
    enableRipple?: boolean;
    /** Enable top specular highlight */
    enableSpecular?: boolean;
    /** Disabled state */
    disabled?: boolean;
    /** Loading state */
    loading?: boolean;
    /** Button type for forms */
    type?: 'button' | 'submit' | 'reset';
    /** Full width button */
    fullWidth?: boolean;
    /** Icon-only button (circular) */
    iconOnly?: boolean;
}

interface Ripple {
    id: number;
    x: number;
    y: number;
}

// ============================================================================
// Variant Styles (70%+ Black Aesthetic)
// ============================================================================

const variantStyles: Record<ButtonVariant, string> = {
    primary: 'bg-black/75 hover:bg-black/85 border-white/[0.08] hover:border-white/[0.15]',
    secondary: 'bg-black/60 hover:bg-black/70 border-white/[0.06] hover:border-white/[0.12]',
    ghost: 'bg-transparent hover:bg-white/[0.04] border-transparent hover:border-white/[0.06]',
    danger: 'bg-red-950/60 hover:bg-red-950/80 border-red-500/20 hover:border-red-500/30',
    success: 'bg-emerald-950/60 hover:bg-emerald-950/80 border-emerald-500/20 hover:border-emerald-500/30',
};

const variantTextColors: Record<ButtonVariant, string> = {
    primary: 'text-white',
    secondary: 'text-white/90',
    ghost: 'text-white/70 hover:text-white',
    danger: 'text-red-200',
    success: 'text-emerald-200',
};

const variantGlowColors: Record<ButtonVariant, string> = {
    primary: 'rgba(255,255,255,0.06)',
    secondary: 'rgba(255,255,255,0.04)',
    ghost: 'transparent',
    danger: 'rgba(239,68,68,0.15)',
    success: 'rgba(16,185,129,0.15)',
};

const sizeStyles: Record<ButtonSize, string> = {
    sm: 'px-4 py-2 text-xs rounded-xl',
    md: 'px-6 py-3 text-sm rounded-2xl',
    lg: 'px-8 py-4 text-base rounded-2xl',
    xl: 'px-10 py-5 text-lg rounded-3xl',
};

const iconOnlySizes: Record<ButtonSize, string> = {
    sm: 'w-8 h-8 rounded-xl',
    md: 'w-10 h-10 rounded-xl',
    lg: 'w-12 h-12 rounded-2xl',
    xl: 'w-14 h-14 rounded-2xl',
};

// ============================================================================
// Component
// ============================================================================

export function LiquidGlassButton({
    children,
    className,
    onClick,
    variant = 'primary',
    size = 'md',
    enableLiquidEffect = true,
    enableRipple = true,
    enableSpecular = true,
    disabled = false,
    loading = false,
    type = 'button',
    fullWidth = false,
    iconOnly = false,
}: LiquidGlassButtonProps) {
    const id = useId();
    const buttonRef = useRef<HTMLButtonElement>(null);
    const [ripples, setRipples] = useState<Ripple[]>([]);
    const [isHovered, setIsHovered] = useState(false);

    // SVG filter animation values
    const baseFrequency = useMotionValue(0.015);
    const turbulenceScale = useMotionValue(6);

    // Liquid effect oscillation
    useEffect(() => {
        if (!enableLiquidEffect) return;

        let animationId: number;
        const animate = () => {
            const time = Date.now() / 1000;
            const value = 0.012 + Math.sin(time * 0.4) * 0.004;
            baseFrequency.set(value);
            animationId = requestAnimationFrame(animate);
        };
        animationId = requestAnimationFrame(animate);
        return () => cancelAnimationFrame(animationId);
    }, [baseFrequency, enableLiquidEffect]);

    // Hover turbulence boost
    useEffect(() => {
        turbulenceScale.set(isHovered ? 10 : 6);
    }, [isHovered, turbulenceScale]);

    // Ripple click handler
    const handleClick = useCallback((e: React.MouseEvent<HTMLButtonElement>) => {
        if (disabled || loading) return;

        if (enableRipple) {
            const rect = buttonRef.current?.getBoundingClientRect();
            if (rect) {
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                const newRipple = { id: Date.now(), x, y };
                setRipples((prev) => [...prev, newRipple]);
                setTimeout(() => {
                    setRipples((prev) => prev.filter((r) => r.id !== newRipple.id));
                }, 700);
            }
        }
        onClick?.();
    }, [disabled, loading, enableRipple, onClick]);

    const filterId = `liquid-${id.replace(/:/g, '')}`;

    return (
        <motion.button
            ref={buttonRef}
            type={type}
            disabled={disabled || loading}
            className={cn(
                // Base styles
                'relative overflow-hidden font-semibold tracking-wide',
                'transition-all duration-300 ease-out',
                'backdrop-blur-xl border',
                'disabled:opacity-50 disabled:cursor-not-allowed',
                // Size
                iconOnly ? iconOnlySizes[size] : sizeStyles[size],
                // Variant
                variantStyles[variant],
                variantTextColors[variant],
                // Width
                fullWidth && 'w-full',
                // Icon-only centering
                iconOnly && 'flex items-center justify-center p-0',
                className
            )}
            onClick={handleClick}
            onHoverStart={() => setIsHovered(true)}
            onHoverEnd={() => setIsHovered(false)}
            whileHover={!disabled ? { scale: 1.02 } : undefined}
            whileTap={!disabled ? { scale: 0.98 } : undefined}
            style={{
                boxShadow: isHovered && !disabled
                    ? `inset 0 1px 0 rgba(255,255,255,0.12), 0 8px 32px ${variantGlowColors[variant]}`
                    : 'inset 0 1px 0 rgba(255,255,255,0.06), 0 4px 16px rgba(0,0,0,0.3)',
            }}
        >
            {/* SVG Filter for liquid distortion */}
            {enableLiquidEffect && (
                <svg className="absolute w-0 h-0" aria-hidden="true">
                    <defs>
                        <filter id={filterId} x="-20%" y="-20%" width="140%" height="140%">
                            <feTurbulence
                                type="fractalNoise"
                                baseFrequency={baseFrequency.get()}
                                numOctaves="2"
                                result="noise"
                            />
                            <feDisplacementMap
                                in="SourceGraphic"
                                in2="noise"
                                scale={turbulenceScale.get()}
                                xChannelSelector="R"
                                yChannelSelector="G"
                            />
                        </filter>
                    </defs>
                </svg>
            )}

            {/* Top specular highlight - premium glossy effect */}
            {enableSpecular && (
                <div
                    className={cn(
                        'absolute inset-x-0 top-0 h-[1px] pointer-events-none',
                        'bg-gradient-to-r from-transparent via-white/25 to-transparent',
                        'transition-all duration-300',
                        isHovered && 'via-white/40'
                    )}
                />
            )}

            {/* Inner glow gradient */}
            <div
                className="absolute inset-0 pointer-events-none transition-opacity duration-300"
                style={{
                    background: 'linear-gradient(180deg, rgba(255,255,255,0.08) 0%, transparent 40%)',
                    opacity: isHovered ? 1 : 0.5,
                    borderRadius: 'inherit',
                }}
            />

            {/* Bottom inner shadow for depth */}
            <div
                className="absolute inset-0 pointer-events-none"
                style={{
                    background: 'linear-gradient(0deg, rgba(0,0,0,0.2) 0%, transparent 30%)',
                    borderRadius: 'inherit',
                }}
            />

            {/* Ripple effects */}
            <AnimatePresence>
                {ripples.map((ripple) => (
                    <motion.span
                        key={ripple.id}
                        className="absolute rounded-full bg-white/25 pointer-events-none"
                        style={{
                            left: ripple.x,
                            top: ripple.y,
                        }}
                        initial={{ width: 0, height: 0, x: 0, y: 0, opacity: 0.6 }}
                        animate={{
                            width: 400,
                            height: 400,
                            x: -200,
                            y: -200,
                            opacity: 0,
                        }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.7, ease: 'easeOut' }}
                    />
                ))}
            </AnimatePresence>

            {/* Loading spinner */}
            {loading && (
                <motion.div
                    className="absolute inset-0 flex items-center justify-center bg-black/40"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                >
                    <motion.div
                        className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                    />
                </motion.div>
            )}

            {/* Content */}
            <span className={cn(
                'relative z-10 flex items-center justify-center gap-2',
                loading && 'opacity-0'
            )}>
                {children}
            </span>
        </motion.button>
    );
}

// ============================================================================
// Icon Button Variant
// ============================================================================

interface IconButtonProps extends Omit<LiquidGlassButtonProps, 'iconOnly' | 'children'> {
    icon: React.ReactNode;
    'aria-label': string;
}

export function LiquidGlassIconButton({
    icon,
    'aria-label': ariaLabel,
    size = 'md',
    ...props
}: IconButtonProps) {
    return (
        <LiquidGlassButton
            {...props}
            size={size}
            iconOnly
            aria-label={ariaLabel}
        >
            {icon}
        </LiquidGlassButton>
    );
}

// ============================================================================
// Button Group
// ============================================================================

interface ButtonGroupProps {
    children: React.ReactNode;
    className?: string;
}

export function LiquidGlassButtonGroup({ children, className }: ButtonGroupProps) {
    return (
        <div className={cn(
            'flex gap-1 p-1 rounded-2xl',
            'bg-black/50 backdrop-blur-xl border border-white/[0.06]',
            className
        )}>
            {children}
        </div>
    );
}

export default LiquidGlassButton;
