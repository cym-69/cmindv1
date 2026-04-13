/**
 * AudienceOverlap - Visualize audience intersection between voices
 * Shows Venn-style overlap diagrams and comparison metrics
 */

'use client';

import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { mockDataService } from '@/services/MockDataService';

interface VoiceSelection {
    id: string;
    name: string;
    color: string;
    followers: number;
}

const voiceColors = ['#8b5cf6', '#22c55e', '#3b82f6', '#ef4444'];

export function AudienceOverlap() {
    const voices = useMemo(() => mockDataService.getVoices(), []);
    const [selectedVoices, setSelectedVoices] = useState<VoiceSelection[]>([]);

    const toggleVoice = (voiceId: string) => {
        const voice = voices.find(v => v.id === voiceId);
        if (!voice) return;

        if (selectedVoices.find(v => v.id === voiceId)) {
            setSelectedVoices(prev => prev.filter(v => v.id !== voiceId));
        } else if (selectedVoices.length < 3) {
            setSelectedVoices(prev => [...prev, {
                id: voice.id,
                name: voice.name,
                color: voiceColors[prev.length],
                followers: voice.followers
            }]);
        }
    };

    // Calculate overlaps
    const overlaps = useMemo(() => {
        if (selectedVoices.length < 2) return null;

        const results: Record<string, { percentage: number; count: number }> = {};

        for (let i = 0; i < selectedVoices.length; i++) {
            for (let j = i + 1; j < selectedVoices.length; j++) {
                const v1 = voices.find(v => v.id === selectedVoices[i].id);
                const v2 = voices.find(v => v.id === selectedVoices[j].id);
                if (v1 && v2) {
                    const overlap = mockDataService.calculateAudienceOverlap(v1.id, v2.id);
                    const key = `${selectedVoices[i].id}-${selectedVoices[j].id}`;
                    results[key] = {
                        percentage: overlap,
                        count: Math.floor(Math.min(v1.followers, v2.followers) * overlap)
                    };
                }
            }
        }

        return results;
    }, [selectedVoices, voices]);

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-500/20 flex items-center justify-center">
                    <span className="text-xl">⭕</span>
                </div>
                <div>
                    <h3 className="text-lg font-bold text-white">Audience Overlap</h3>
                    <p className="text-xs text-white/40">Compare audience crossover between voices</p>
                </div>
            </div>

            {/* Voice selector */}
            <div className="p-4 bg-white/[0.02] border border-white/10 rounded-xl">
                <h4 className="text-sm font-semibold text-white/70 mb-3">Select up to 3 voices to compare</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                    {voices.map((voice) => {
                        const isSelected = selectedVoices.find(v => v.id === voice.id);
                        const canSelect = selectedVoices.length < 3 || isSelected;

                        return (
                            <button
                                key={voice.id}
                                onClick={() => toggleVoice(voice.id)}
                                disabled={!canSelect}
                                className={`p-3 rounded-lg border text-left transition-all ${isSelected
                                    ? 'border-2 bg-white/10'
                                    : canSelect
                                        ? 'border-white/10 bg-white/[0.02] hover:bg-white/[0.05]'
                                        : 'border-white/5 bg-white/[0.01] opacity-50 cursor-not-allowed'
                                    }`}
                                style={{ borderColor: isSelected ? isSelected.color : undefined }}
                            >
                                <div className="flex items-center gap-2">
                                    <div
                                        className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold"
                                        style={{ backgroundColor: isSelected?.color || '#374151' }}
                                    >
                                        {voice.name.charAt(0)}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium text-white truncate">{voice.name}</p>
                                        <p className="text-[10px] text-white/40">{(voice.followers / 1000000).toFixed(1)}M followers</p>
                                    </div>
                                </div>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Visualization */}
            {selectedVoices.length >= 2 ? (
                <div className="grid md:grid-cols-2 gap-6">
                    {/* Venn diagram */}
                    <div className="p-6 bg-white/[0.02] border border-white/10 rounded-xl">
                        <h4 className="text-sm font-semibold text-white/70 mb-4 text-center">Audience Intersection</h4>
                        <div className="relative w-64 h-64 mx-auto">
                            {/* Circles */}
                            {selectedVoices.map((voice, i) => {
                                const angle = (i / selectedVoices.length) * Math.PI * 2 - Math.PI / 2;
                                const offset = selectedVoices.length === 2 ? 40 : 35;
                                const x = 50 + offset * Math.cos(angle);
                                const y = 50 + offset * Math.sin(angle);

                                return (
                                    <motion.div
                                        key={voice.id}
                                        initial={{ scale: 0, opacity: 0 }}
                                        animate={{ scale: 1, opacity: 1 }}
                                        transition={{ delay: i * 0.1 }}
                                        className="absolute w-32 h-32 rounded-full"
                                        style={{
                                            left: `calc(${x}% - 64px)`,
                                            top: `calc(${y}% - 64px)`,
                                            backgroundColor: voice.color,
                                            opacity: 0.4,
                                            mixBlendMode: 'screen'
                                        }}
                                    />
                                );
                            })}

                            {/* Center overlap percentage */}
                            <div className="absolute inset-0 flex items-center justify-center">
                                <div className="text-center z-10">
                                    <p className="text-2xl font-bold text-white">
                                        {overlaps && Object.values(overlaps)[0]
                                            ? `${(Object.values(overlaps)[0].percentage * 100).toFixed(0)}%`
                                            : '—'}
                                    </p>
                                    <p className="text-xs text-white/60">Overlap</p>
                                </div>
                            </div>
                        </div>

                        {/* Legend */}
                        <div className="flex justify-center gap-4 mt-4">
                            {selectedVoices.map((voice) => (
                                <div key={voice.id} className="flex items-center gap-1.5">
                                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: voice.color }} />
                                    <span className="text-xs text-white/60">{voice.name.split(' ')[0]}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Overlap metrics */}
                    <div className="p-6 bg-white/[0.02] border border-white/10 rounded-xl">
                        <h4 className="text-sm font-semibold text-white/70 mb-4">Overlap Analysis</h4>

                        {overlaps && Object.entries(overlaps).map(([key, data]) => {
                            const [id1, id2] = key.split('-');
                            const v1 = selectedVoices.find(v => v.id === id1);
                            const v2 = selectedVoices.find(v => v.id === id2);
                            if (!v1 || !v2) return null;

                            return (
                                <motion.div
                                    key={key}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="mb-4 p-4 bg-white/5 rounded-lg"
                                >
                                    <div className="flex items-center justify-between mb-2">
                                        <div className="flex items-center gap-2">
                                            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: v1.color }} />
                                            <span className="text-sm text-white/70">{v1.name.split(' ')[0]}</span>
                                            <span className="text-white/30">×</span>
                                            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: v2.color }} />
                                            <span className="text-sm text-white/70">{v2.name.split(' ')[0]}</span>
                                        </div>
                                        <span className="text-lg font-bold text-white">
                                            {(data.percentage * 100).toFixed(1)}%
                                        </span>
                                    </div>
                                    <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                                        <motion.div
                                            className="h-full rounded-full"
                                            style={{
                                                background: `linear-gradient(to right, ${v1.color}, ${v2.color})`
                                            }}
                                            initial={{ width: 0 }}
                                            animate={{ width: `${data.percentage * 100}%` }}
                                            transition={{ duration: 0.5 }}
                                        />
                                    </div>
                                    <p className="text-xs text-white/40 mt-2">
                                        ~{(data.count / 1000000).toFixed(2)}M shared audience members
                                    </p>
                                </motion.div>
                            );
                        })}

                        {/* Insights */}
                        <div className="mt-4 p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                            <p className="text-xs text-blue-400">
                                💡 High overlap suggests these audiences share similar interests and may respond
                                to coordinated messaging strategies.
                            </p>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="p-12 bg-white/[0.02] border border-white/10 rounded-xl text-center">
                    <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center text-4xl mx-auto mb-4">
                        👆
                    </div>
                    <p className="text-white/50">Select at least 2 voices to compare audiences</p>
                    <p className="text-sm text-white/30 mt-1">
                        {selectedVoices.length === 0 ? 'No voices selected' : `${selectedVoices.length} voice selected`}
                    </p>
                </div>
            )}
        </div>
    );
}

export default AudienceOverlap;
