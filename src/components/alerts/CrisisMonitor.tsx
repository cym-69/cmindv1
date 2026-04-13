/**
 * CrisisMonitor - Real-time crisis detection and escalation dashboard
 * Shows active crises with severity meter and timeline
 */

'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';

interface CrisisEvent {
    id: string;
    title: string;
    severity: number; // 0-100
    affectedVoices: string[];
    negativeVolume: number;
    timeline: { time: Date; event: string; severity: number }[];
    status: 'escalating' | 'stable' | 'de-escalating';
    startedAt: Date;
}

// Mock crisis data
const mockCrises: CrisisEvent[] = [
    {
        id: 'crisis-1',
        title: 'Tech Censorship Backlash',
        severity: 78,
        affectedVoices: ['Elon Musk', 'Tucker Carlson', 'Candace Owens'],
        negativeVolume: 125000,
        status: 'escalating',
        startedAt: new Date(Date.now() - 2 * 3600000),
        timeline: [
            { time: new Date(Date.now() - 2 * 3600000), event: 'Initial controversy detected', severity: 35 },
            { time: new Date(Date.now() - 90 * 60000), event: 'Major influencer engagement', severity: 52 },
            { time: new Date(Date.now() - 60 * 60000), event: 'Hashtag trending nationally', severity: 68 },
            { time: new Date(Date.now() - 30 * 60000), event: 'Media coverage amplifying', severity: 78 }
        ]
    },
    {
        id: 'crisis-2',
        title: 'AI Policy Debate Intensifying',
        severity: 45,
        affectedVoices: ['Ben Shapiro', 'Joe Rogan'],
        negativeVolume: 42000,
        status: 'stable',
        startedAt: new Date(Date.now() - 8 * 3600000),
        timeline: [
            { time: new Date(Date.now() - 8 * 3600000), event: 'Debate emerged', severity: 30 },
            { time: new Date(Date.now() - 4 * 3600000), event: 'Peak engagement', severity: 55 },
            { time: new Date(Date.now() - 2 * 3600000), event: 'Stabilizing', severity: 45 }
        ]
    }
];

function SeverityMeter({ severity, status }: { severity: number; status: CrisisEvent['status'] }) {
    const getColor = (sev: number) => {
        if (sev >= 75) return 'from-red-500 to-orange-500';
        if (sev >= 50) return 'from-orange-500 to-yellow-500';
        if (sev >= 25) return 'from-yellow-500 to-green-500';
        return 'from-green-500 to-cyan-500';
    };

    const statusConfig = {
        escalating: { icon: '↗️', color: 'text-red-400', label: 'Escalating' },
        stable: { icon: '→', color: 'text-yellow-400', label: 'Stable' },
        'de-escalating': { icon: '↘️', color: 'text-green-400', label: 'De-escalating' }
    };

    const statusInfo = statusConfig[status];

    return (
        <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
                <span className="text-white/50">Crisis Severity</span>
                <span className={`font-medium ${statusInfo.color}`}>
                    {statusInfo.icon} {statusInfo.label}
                </span>
            </div>
            <div className="h-3 bg-white/5 rounded-full overflow-hidden">
                <motion.div
                    className={`h-full bg-gradient-to-r ${getColor(severity)} rounded-full`}
                    initial={{ width: 0 }}
                    animate={{ width: `${severity}%` }}
                    transition={{ duration: 1, ease: 'easeOut' }}
                />
            </div>
            <div className="flex justify-between text-[10px] text-white/30">
                <span>Low</span>
                <span className="font-bold text-white">{severity}%</span>
                <span>Critical</span>
            </div>
        </div>
    );
}

function CrisisCard({ crisis }: { crisis: CrisisEvent }) {
    const [expanded, setExpanded] = useState(false);

    const formatTime = (date: Date) => {
        return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    };

    return (
        <motion.div
            layout
            className={`p-4 rounded-xl border backdrop-blur-sm transition-all ${crisis.severity >= 75
                    ? 'bg-red-500/5 border-red-500/20'
                    : crisis.severity >= 50
                        ? 'bg-orange-500/5 border-orange-500/20'
                        : 'bg-white/[0.03] border-white/10'
                }`}
        >
            {/* Header */}
            <div className="flex items-start justify-between mb-3">
                <div>
                    <div className="flex items-center gap-2 mb-1">
                        <span className="text-xl">
                            {crisis.severity >= 75 ? '🚨' : crisis.severity >= 50 ? '⚠️' : '📊'}
                        </span>
                        <h4 className="font-semibold text-white">{crisis.title}</h4>
                    </div>
                    <p className="text-xs text-white/40">
                        Started {formatTime(crisis.startedAt)} • {crisis.affectedVoices.length} voices affected
                    </p>
                </div>
                <button
                    onClick={() => setExpanded(!expanded)}
                    className="p-1 text-white/50 hover:text-white transition-colors"
                >
                    <svg className={`w-5 h-5 transition-transform ${expanded ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                </button>
            </div>

            {/* Severity meter */}
            <SeverityMeter severity={crisis.severity} status={crisis.status} />

            {/* Metrics */}
            <div className="grid grid-cols-2 gap-3 mt-4">
                <div className="p-3 bg-white/5 rounded-lg">
                    <p className="text-[10px] text-white/40 uppercase tracking-wider mb-1">Negative Volume</p>
                    <p className="text-lg font-bold text-red-400">{(crisis.negativeVolume / 1000).toFixed(1)}K</p>
                </div>
                <div className="p-3 bg-white/5 rounded-lg">
                    <p className="text-[10px] text-white/40 uppercase tracking-wider mb-1">Affected Voices</p>
                    <p className="text-lg font-bold text-white">{crisis.affectedVoices.length}</p>
                </div>
            </div>

            {/* Affected voices chips */}
            <div className="flex flex-wrap gap-1 mt-3">
                {crisis.affectedVoices.map((voice, i) => (
                    <span key={i} className="px-2 py-1 bg-white/5 rounded-full text-xs text-white/70">
                        {voice}
                    </span>
                ))}
            </div>

            {/* Timeline (expanded) */}
            {expanded && (
                <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-4 pt-4 border-t border-white/10"
                >
                    <h5 className="text-xs font-semibold text-white/70 mb-3">Escalation Timeline</h5>
                    <div className="space-y-3">
                        {crisis.timeline.map((event, i) => (
                            <div key={i} className="flex items-start gap-3">
                                <div className="flex flex-col items-center">
                                    <div className={`w-2 h-2 rounded-full ${event.severity >= 75 ? 'bg-red-500' : event.severity >= 50 ? 'bg-orange-500' : 'bg-yellow-500'
                                        }`} />
                                    {i < crisis.timeline.length - 1 && (
                                        <div className="w-px h-8 bg-white/10" />
                                    )}
                                </div>
                                <div className="flex-1 -mt-1">
                                    <p className="text-xs text-white/80">{event.event}</p>
                                    <p className="text-[10px] text-white/40">{formatTime(event.time)} • Severity: {event.severity}%</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </motion.div>
            )}

            {/* Actions */}
            <div className="flex gap-2 mt-4 pt-4 border-t border-white/5">
                <button className="flex-1 px-3 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-xs font-medium text-white/70 transition-colors">
                    View Details
                </button>
                <button className="flex-1 px-3 py-2 bg-blue-500/10 hover:bg-blue-500/20 rounded-lg text-xs font-medium text-blue-400 transition-colors">
                    Monitor
                </button>
            </div>
        </motion.div>
    );
}

export function CrisisMonitor() {
    const [crises] = useState<CrisisEvent[]>(mockCrises);

    const activeCrises = crises.filter(c => c.status !== 'de-escalating' || c.severity > 20);

    return (
        <div className="space-y-4">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center">
                        <span className="text-xl">🚨</span>
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-white">Crisis Monitor</h3>
                        <p className="text-xs text-white/40">Real-time crisis detection</p>
                    </div>
                </div>
                {activeCrises.length > 0 && (
                    <div className="px-3 py-1 bg-red-500/10 border border-red-500/30 rounded-full">
                        <span className="text-xs font-medium text-red-400">
                            {activeCrises.length} Active {activeCrises.length === 1 ? 'Crisis' : 'Crises'}
                        </span>
                    </div>
                )}
            </div>

            {/* Crisis list */}
            {activeCrises.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center bg-white/[0.02] rounded-xl border border-white/5">
                    <div className="w-16 h-16 rounded-full bg-green-500/10 flex items-center justify-center text-3xl mb-4">
                        ✓
                    </div>
                    <p className="text-white/70 font-medium">No Active Crises</p>
                    <p className="text-white/40 text-sm mt-1">Monitoring for potential events...</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {activeCrises.map((crisis) => (
                        <CrisisCard key={crisis.id} crisis={crisis} />
                    ))}
                </div>
            )}

            {/* Recommended actions */}
            {activeCrises.some(c => c.severity >= 75) && (
                <div className="p-4 bg-orange-500/5 border border-orange-500/20 rounded-xl">
                    <h4 className="text-sm font-semibold text-orange-400 mb-2">⚡ Recommended Actions</h4>
                    <ul className="space-y-2 text-xs text-white/70">
                        <li className="flex items-center gap-2">
                            <span className="w-1 h-1 rounded-full bg-orange-400" />
                            Review and pause any scheduled content for affected voices
                        </li>
                        <li className="flex items-center gap-2">
                            <span className="w-1 h-1 rounded-full bg-orange-400" />
                            Prepare response statements for key stakeholders
                        </li>
                        <li className="flex items-center gap-2">
                            <span className="w-1 h-1 rounded-full bg-orange-400" />
                            Increase monitoring frequency for related topics
                        </li>
                    </ul>
                </div>
            )}
        </div>
    );
}

export default CrisisMonitor;
