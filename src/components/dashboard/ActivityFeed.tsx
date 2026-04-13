'use client';

import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';

interface ActivityEvent {
    id: string;
    type: 'surge' | 'merge' | 'split' | 'emergence' | 'mention';
    description: string;
    timestamp: number;
    color?: string;
}

interface ActivityFeedProps {
    events: ActivityEvent[];
    maxEvents?: number;
}

const eventIcons: Record<string, string> = {
    surge: '📈',
    merge: '🔗',
    split: '⚡',
    emergence: '✨',
    mention: '💬',
};

const eventColors: Record<string, string> = {
    surge: 'text-green-400 border-green-500/30',
    merge: 'text-purple-400 border-purple-500/30',
    split: 'text-orange-400 border-orange-500/30',
    emergence: 'text-cyan-400 border-cyan-500/30',
    mention: 'text-blue-400 border-blue-500/30',
};

export function ActivityFeed({ events, maxEvents = 10 }: ActivityFeedProps) {
    const displayEvents = events.slice(0, maxEvents);

    const [now, setNow] = useState(() => Date.now());

    useEffect(() => {
        const interval = setInterval(() => setNow(Date.now()), 60000); // Update every minute
        return () => clearInterval(interval);
    }, []);

    const getTimeAgo = (timestamp: number) => {
        const seconds = Math.floor((now - timestamp) / 1000);
        if (seconds < 60) return `${seconds}s`;
        const minutes = Math.floor(seconds / 60);
        if (minutes < 60) return `${minutes}m`;
        const hours = Math.floor(minutes / 60);
        return `${hours}h`;
    };

    return (
        <div className="rounded-xl bg-white/[0.02] border border-white/[0.06]">
            <div className="px-4 py-3 border-b border-white/[0.06] flex items-center justify-between">
                <h3 className="text-white/70 text-xs font-semibold uppercase tracking-wider">
                    Activity
                </h3>
                <div className="flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                    <span className="text-green-400/70 text-[10px] font-mono">LIVE</span>
                </div>
            </div>

            <div className="max-h-[300px] overflow-y-auto no-scrollbar">
                {displayEvents.length === 0 ? (
                    <div className="px-4 py-8 text-center text-white/30 text-xs">
                        No recent activity
                    </div>
                ) : (
                    <motion.div
                        className="divide-y divide-white/[0.04]"
                        variants={{
                            hidden: { opacity: 0 },
                            show: {
                                opacity: 1,
                                transition: {
                                    staggerChildren: 0.05
                                }
                            }
                        }}
                        initial="hidden"
                        animate="show"
                    >
                        {displayEvents.map((event) => (
                            <motion.div
                                key={event.id}
                                variants={{
                                    hidden: { opacity: 0, y: -5 },
                                    show: { opacity: 1, y: 0 }
                                }}
                                className={`px-4 py-3 hover:bg-white/[0.02] transition-colors border-l-2 ${eventColors[event.type] || 'border-white/10'}`}
                            >
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="text-sm">{eventIcons[event.type] || '•'}</span>
                                    <span className={`text-[10px] font-bold uppercase ${eventColors[event.type]?.split(' ')[0] || 'text-white/50'}`}>
                                        {event.type}
                                    </span>
                                    <span className="text-white/30 text-[10px] ml-auto font-mono">
                                        {getTimeAgo(event.timestamp)}
                                    </span>
                                </div>
                                <p className="text-white/60 text-xs leading-relaxed">
                                    {event.description}
                                </p>
                            </motion.div>
                        ))}
                    </motion.div>
                )}
            </div>
        </div>
    );
}
