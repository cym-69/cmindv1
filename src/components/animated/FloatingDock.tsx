'use client';

import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { useState, useRef } from 'react';
import { cn } from '@/lib/utils';

interface DockItem {
    id: string;
    icon: React.ReactNode;
    label: string;
    onClick?: () => void;
    active?: boolean;
}

interface FloatingDockProps {
    items: DockItem[];
    className?: string;
    magnification?: number;
    distance?: number;
}

export function FloatingDock({
    items,
    className,
    magnification = 1.5,
    distance = 150,
}: FloatingDockProps) {
    const [hoveredId, setHoveredId] = useState<string | null>(null);
    const dockRef = useRef<HTMLDivElement>(null);
    const mouseX = useMotionValue<number | null>(null);

    return (
        <motion.div
            ref={dockRef}
            className={cn(
                'fixed bottom-8 left-1/2 -translate-x-1/2',
                'flex items-end gap-2 px-4 pb-3 pt-4',
                'bg-black/80 backdrop-blur-2xl',
                'border border-white/[0.08]',
                'rounded-3xl',
                'z-50',
                className
            )}
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{
                type: 'spring',
                stiffness: 300,
                damping: 30,
            }}
            style={{
                boxShadow: '0 8px 32px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.05)',
            }}
            onMouseMove={(e) => {
                const rect = dockRef.current?.getBoundingClientRect();
                if (rect) {
                    mouseX.set(e.clientX - rect.left);
                }
            }}
            onMouseLeave={() => {
                mouseX.set(null);
                setHoveredId(null);
            }}
        >
            {items.map((item) => (
                <DockIcon
                    key={item.id}
                    item={item}
                    mouseX={mouseX}
                    dockRef={dockRef}
                    hoveredId={hoveredId}
                    setHoveredId={setHoveredId}
                    magnification={magnification}
                    distance={distance}
                />
            ))}
        </motion.div>
    );
}

interface DockIconProps {
    item: DockItem;
    mouseX: ReturnType<typeof useMotionValue<number | null>>;
    dockRef: React.RefObject<HTMLDivElement | null>;
    hoveredId: string | null;
    setHoveredId: (id: string | null) => void;
    magnification: number;
    distance: number;
}

function DockIcon({
    item,
    mouseX,
    dockRef,
    hoveredId,
    setHoveredId,
    magnification,
    distance,
}: DockIconProps) {
    const iconRef = useRef<HTMLButtonElement>(null);

    const distanceFromMouse = useTransform(mouseX, (val) => {
        if (val === null) return 0;
        const rect = iconRef.current?.getBoundingClientRect();
        const dockRect = dockRef.current?.getBoundingClientRect();
        if (!rect || !dockRect) return 0;
        const iconCenter = rect.left - dockRect.left + rect.width / 2;
        return val - iconCenter;
    });

    const scale = useTransform(
        distanceFromMouse,
        [-distance, 0, distance],
        [1, magnification, 1]
    );

    const springScale = useSpring(scale, {
        stiffness: 400,
        damping: 25,
    });

    const isHovered = item.id === hoveredId;

    return (
        <motion.div className="relative">
            {/* Tooltip */}
            <motion.div
                className={cn(
                    'absolute -top-12 left-1/2 -translate-x-1/2',
                    'px-3 py-1.5 rounded-lg',
                    'bg-black/90 backdrop-blur-xl border border-white/10',
                    'text-white text-xs font-medium whitespace-nowrap',
                    'pointer-events-none'
                )}
                initial={{ opacity: 0, y: 10 }}
                animate={{
                    opacity: isHovered ? 1 : 0,
                    y: isHovered ? 0 : 10
                }}
                transition={{
                    type: 'spring',
                    stiffness: 500,
                    damping: 20,
                }}
            >
                {item.label}
            </motion.div>

            {/* Icon button */}
            <motion.button
                ref={iconRef}
                className={cn(
                    'relative flex items-center justify-center',
                    'w-12 h-12 rounded-xl',
                    'transition-colors duration-200',
                    item.active
                        ? 'bg-violet-500/20 text-violet-400'
                        : 'text-white/70 hover:text-white hover:bg-white/5',
                    'focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500'
                )}
                onHoverStart={() => setHoveredId(item.id)}
                onHoverEnd={() => setHoveredId(null)}
                onClick={item.onClick}
                style={{ scale: springScale }}
                whileTap={{ scale: 0.9 }}
            >
                {/* Active indicator */}
                {item.active && (
                    <motion.div
                        className="absolute -bottom-1 left-1/2 w-1 h-1 rounded-full bg-violet-500"
                        layoutId="activeIndicator"
                        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                        style={{ x: '-50%' }}
                    />
                )}

                {/* Icon */}
                <motion.div
                    className="w-6 h-6"
                    animate={{
                        rotateY: isHovered ? 15 : 0,
                    }}
                    transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                    style={{ perspective: '500px' }}
                >
                    {item.icon}
                </motion.div>
            </motion.button>
        </motion.div>
    );
}

export default FloatingDock;
