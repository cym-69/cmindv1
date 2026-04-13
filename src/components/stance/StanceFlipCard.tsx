'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import type { StanceFlip } from '@/lib/mockData';
import { LiquidGlassCard, LiquidGlassButton } from '@/components/animated';

interface StanceFlipCardProps {
    flip: StanceFlip;
    compact?: boolean;
    onViewDetails?: (flip: StanceFlip) => void;
}

// Magnitude badge colors
const magnitudeConfig = {
    minor: {
        label: 'Minor Shift',
        color: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
        glow: 'shadow-blue-500/20',
    },
    major: {
        label: 'Major Flip',
        color: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
        glow: 'shadow-orange-500/20',
    },
    complete: {
        label: 'Complete Reversal',
        color: 'bg-red-500/20 text-red-400 border-red-500/30',
        glow: 'shadow-red-500/30',
    },
};

const reactionConfig = {
    supportive: { icon: '👍', label: 'Audience Supportive', color: 'text-green-400' },
    mixed: { icon: '🤔', label: 'Mixed Reaction', color: 'text-yellow-400' },
    negative: { icon: '👎', label: 'Audience Negative', color: 'text-red-400' },
};

export function StanceFlipCard({ flip, compact = false, onViewDetails }: StanceFlipCardProps) {
    const [isFlipped, setIsFlipped] = useState(false);
    const [isHovered, setIsHovered] = useState(false);

    const magnitude = magnitudeConfig[flip.magnitude];
    const reaction = reactionConfig[flip.audienceReaction];

    const formatDate = (dateStr: string) => {
        return new Date(dateStr).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
        });
    };

    if (compact) {
        return (
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.06] hover:border-white/[0.12] transition-all cursor-pointer"
                onClick={() => onViewDetails?.(flip)}
            >
                <div className="flex items-center gap-3">
                    {/* Avatar */}
                    <img
                        src={flip.voiceAvatar}
                        alt={flip.voiceName}
                        className="w-10 h-10 rounded-full border border-white/10"
                    />

                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                            <span className="text-white font-medium text-sm truncate">{flip.voiceName}</span>
                            <span className={`text-[10px] px-1.5 py-0.5 rounded border ${magnitude.color}`}>
                                {flip.magnitude}
                            </span>
                        </div>
                        <div className="text-white/50 text-xs truncate">
                            {flip.topic} • {formatDate(flip.flipDate)}
                        </div>
                    </div>

                    {/* Flip icon */}
                    <div className="text-lg">🔄</div>
                </div>
            </motion.div>
        );
    }

    return (
        <LiquidGlassCard
            className={`
                relative overflow-hidden transition-all duration-300
                ${isHovered ? magnitude.glow : ''}
            `}
            onHoverStart={() => setIsHovered(true)}
            onHoverEnd={() => setIsHovered(false)}
        >
            {/* Header */}
            <div className="p-5 pb-4 border-b border-white/[0.06]">
                <div className="flex items-start justify-between gap-4">
                    {/* Voice info */}
                    <div className="flex items-center gap-3">
                        <motion.img
                            src={flip.voiceAvatar}
                            alt={flip.voiceName}
                            className="w-12 h-12 rounded-full border-2 border-white/10"
                            animate={{ scale: isHovered ? 1.05 : 1 }}
                            transition={{ type: 'spring', stiffness: 300 }}
                        />
                        <div>
                            <h3 className="text-white font-semibold text-lg">{flip.voiceName}</h3>
                            <p className="text-white/50 text-sm">{flip.topic}</p>
                        </div>
                    </div>

                    {/* Magnitude badge */}
                    <div className={`px-3 py-1 rounded-full border text-xs font-medium ${magnitude.color}`}>
                        {magnitude.label}
                    </div>
                </div>

                {/* Flip date and impact */}
                <div className="flex items-center gap-4 mt-3 text-xs text-white/40">
                    <span>📅 Flipped {formatDate(flip.flipDate)}</span>
                    <span>📊 Impact: {flip.impactScore}/100</span>
                    <span className={reaction.color}>{reaction.icon} {reaction.label}</span>
                </div>
            </div>

            {/* Flip visualization */}
            <div className="p-5">
                <div
                    className="relative cursor-pointer"
                    onClick={() => setIsFlipped(!isFlipped)}
                >
                    {/* Toggle hint */}
                    <div className="absolute top-0 right-0 text-[10px] text-white/30 uppercase tracking-wider">
                        Click to flip
                    </div>

                    <AnimatePresence mode="wait">
                        {!isFlipped ? (
                            /* Before state */
                            <motion.div
                                key="before"
                                initial={{ rotateY: 90, opacity: 0 }}
                                animate={{ rotateY: 0, opacity: 1 }}
                                exit={{ rotateY: -90, opacity: 0 }}
                                transition={{ type: 'spring', stiffness: 200, damping: 20 }}
                                className="space-y-4"
                            >
                                <div className="flex items-center gap-2 text-sm">
                                    <span className="text-red-400/70">⬤</span>
                                    <span className="text-white/60 uppercase tracking-wider text-xs">Before</span>
                                    <span className="text-white/30">•</span>
                                    <span className="text-white/40">{formatDate(flip.beforeStance.date)}</span>
                                </div>

                                <div className="p-4 rounded-xl bg-red-500/5 border border-red-500/10">
                                    <div className="text-red-400 font-medium mb-2">
                                        {flip.beforeStance.position}
                                    </div>
                                    <blockquote className="text-white/80 italic text-sm leading-relaxed">
                                        &ldquo;{flip.beforeStance.quote}&rdquo;
                                    </blockquote>
                                    <div className="text-white/30 text-xs mt-2">
                                        — {flip.beforeStance.source}
                                    </div>
                                </div>
                            </motion.div>
                        ) : (
                            /* After state */
                            <motion.div
                                key="after"
                                initial={{ rotateY: -90, opacity: 0 }}
                                animate={{ rotateY: 0, opacity: 1 }}
                                exit={{ rotateY: 90, opacity: 0 }}
                                transition={{ type: 'spring', stiffness: 200, damping: 20 }}
                                className="space-y-4"
                            >
                                <div className="flex items-center gap-2 text-sm">
                                    <span className="text-green-400/70">⬤</span>
                                    <span className="text-white/60 uppercase tracking-wider text-xs">After</span>
                                    <span className="text-white/30">•</span>
                                    <span className="text-white/40">{formatDate(flip.afterStance.date)}</span>
                                </div>

                                <div className="p-4 rounded-xl bg-green-500/5 border border-green-500/10">
                                    <div className="text-green-400 font-medium mb-2">
                                        {flip.afterStance.position}
                                    </div>
                                    <blockquote className="text-white/80 italic text-sm leading-relaxed">
                                        &ldquo;{flip.afterStance.quote}&rdquo;
                                    </blockquote>
                                    <div className="text-white/30 text-xs mt-2">
                                        — {flip.afterStance.source}
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Flip indicator arrow */}
                    <motion.div
                        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
                        animate={{
                            rotate: isFlipped ? 180 : 0,
                            scale: isHovered ? 1.2 : 1
                        }}
                        transition={{ type: 'spring', stiffness: 200 }}
                    >
                        <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
                            <span className="text-xl">🔄</span>
                        </div>
                    </motion.div>
                </div>
            </div>

            {/* Evidence links */}
            {flip.evidenceLinks.length > 0 && (
                <div className="px-5 pb-5">
                    <div className="text-[10px] text-white/30 uppercase tracking-wider mb-2">Evidence</div>
                    <div className="flex flex-wrap gap-2">
                        {flip.evidenceLinks.map((link, i) => (
                            <a
                                key={i}
                                href={link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-2 py-1 rounded bg-white/5 text-white/50 text-xs hover:bg-white/10 hover:text-white/70 transition-colors"
                            >
                                🔗 Source {i + 1}
                            </a>
                        ))}
                    </div>
                </div>
            )}

            {/* Action button */}
            <div className="px-5 pb-5">
                <LiquidGlassButton
                    onClick={() => onViewDetails?.(flip)}
                    fullWidth
                    variant="ghost"
                    size="sm"
                >
                    View Full Analysis
                </LiquidGlassButton>
            </div>
        </LiquidGlassCard>
    );
}


// Grid component for displaying multiple flips
interface StanceFlipGridProps {
    flips: StanceFlip[];
    columns?: 1 | 2 | 3;
    onViewDetails?: (flip: StanceFlip) => void;
}

export function StanceFlipGrid({ flips, columns = 2, onViewDetails }: StanceFlipGridProps) {
    const gridCols = {
        1: 'grid-cols-1',
        2: 'grid-cols-1 lg:grid-cols-2',
        3: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
    };

    return (
        <div className={`grid ${gridCols[columns]} gap-6`}>
            {flips.map((flip, i) => (
                <motion.div
                    key={flip.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                >
                    <StanceFlipCard flip={flip} onViewDetails={onViewDetails} />
                </motion.div>
            ))}
        </div>
    );
}

// Compact list for sidebars
interface StanceFlipListProps {
    flips: StanceFlip[];
    maxItems?: number;
    onViewDetails?: (flip: StanceFlip) => void;
}

export function StanceFlipList({ flips, maxItems = 5, onViewDetails }: StanceFlipListProps) {
    const displayFlips = flips.slice(0, maxItems);

    return (
        <div className="space-y-2">
            {displayFlips.map((flip, i) => (
                <motion.div
                    key={flip.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                >
                    <StanceFlipCard flip={flip} compact onViewDetails={onViewDetails} />
                </motion.div>
            ))}

            {flips.length > maxItems && (
                <div className="text-center text-white/40 text-xs pt-2">
                    +{flips.length - maxItems} more flips
                </div>
            )}
        </div>
    );
}

export default StanceFlipCard;
