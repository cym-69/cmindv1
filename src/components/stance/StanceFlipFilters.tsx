'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';

interface StanceFlipFiltersProps {
    onMagnitudeChange: (magnitudes: string[]) => void;
    onTopicChange: (topic: string | null) => void;
    onDateRangeChange: (range: string) => void;
    topics: string[];
    selectedMagnitudes: string[];
    selectedTopic: string | null;
    selectedDateRange: string;
}

const magnitudeOptions = [
    { value: 'minor', label: 'Minor Shifts', color: 'bg-blue-500/10 text-blue-400 border-blue-500/20' },
    { value: 'major', label: 'Major Flips', color: 'bg-orange-500/10 text-orange-400 border-orange-500/20' },
    { value: 'complete', label: 'Complete Reversals', color: 'bg-red-500/10 text-red-400 border-red-500/20' },
];

const dateRangeOptions = [
    { value: '7d', label: '7 Days' },
    { value: '30d', label: '30 Days' },
    { value: '90d', label: '90 Days' },
    { value: 'all', label: 'All Time' },
];

export function StanceFlipFilters({
    onMagnitudeChange,
    onTopicChange,
    onDateRangeChange,
    topics,
    selectedMagnitudes,
    selectedTopic,
    selectedDateRange,
}: StanceFlipFiltersProps) {
    const toggleMagnitude = (magnitude: string) => {
        if (selectedMagnitudes.includes(magnitude)) {
            onMagnitudeChange(selectedMagnitudes.filter(m => m !== magnitude));
        } else {
            onMagnitudeChange([...selectedMagnitudes, magnitude]);
        }
    };

    return (
        <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/[0.06] space-y-4">
            {/* Header */}
            <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-white/70 uppercase tracking-wider">Filters</h3>
                <button
                    onClick={() => {
                        onMagnitudeChange(['minor', 'major', 'complete']);
                        onTopicChange(null);
                        onDateRangeChange('30d');
                    }}
                    className="text-xs text-violet-400 hover:text-violet-300 transition-colors"
                >
                    Reset All
                </button>
            </div>

            {/* Magnitude Filter */}
            <div>
                <label className="text-xs text-white/50 block mb-2">Magnitude</label>
                <div className="flex flex-wrap gap-2">
                    {magnitudeOptions.map(option => (
                        <motion.button
                            key={option.value}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => toggleMagnitude(option.value)}
                            className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${selectedMagnitudes.includes(option.value)
                                    ? option.color
                                    : 'bg-white/[0.02] text-white/40 border-white/10 hover:border-white/20'
                                }`}
                        >
                            {option.label}
                        </motion.button>
                    ))}
                </div>
            </div>

            {/* Topic Filter */}
            <div>
                <label className="text-xs text-white/50 block mb-2">Topic</label>
                <select
                    value={selectedTopic || ''}
                    onChange={e => onTopicChange(e.target.value || null)}
                    className="w-full px-3 py-2 rounded-lg bg-white/[0.02] border border-white/10 text-white text-sm
                     focus:outline-none focus:border-violet-500/50 transition-colors"
                >
                    <option value="">All Topics</option>
                    {topics.map(topic => (
                        <option key={topic} value={topic}>{topic}</option>
                    ))}
                </select>
            </div>

            {/* Date Range Filter */}
            <div>
                <label className="text-xs text-white/50 block mb-2">Time Range</label>
                <div className="grid grid-cols-4 gap-1">
                    {dateRangeOptions.map(option => (
                        <motion.button
                            key={option.value}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => onDateRangeChange(option.value)}
                            className={`px-2 py-1.5 rounded-lg text-xs font-medium transition-all ${selectedDateRange === option.value
                                    ? 'bg-violet-500/20 text-violet-400 border border-violet-500/30'
                                    : 'bg-white/[0.02] text-white/50 border border-white/10 hover:border-white/20'
                                }`}
                        >
                            {option.label}
                        </motion.button>
                    ))}
                </div>
            </div>

            {/* Active Filters Summary */}
            {(selectedMagnitudes.length < 3 || selectedTopic) && (
                <div className="pt-2 border-t border-white/[0.06]">
                    <p className="text-xs text-white/40">
                        Showing: {selectedMagnitudes.length} magnitude{selectedMagnitudes.length !== 1 ? 's' : ''}
                        {selectedTopic && ` • ${selectedTopic}`}
                    </p>
                </div>
            )}
        </div>
    );
}

// Hook for filtering stance flips
export function useStanceFlipFilters(flips: Array<{ magnitude: string; topic: string; flipDate: string }>) {
    const [selectedMagnitudes, setSelectedMagnitudes] = useState<string[]>(['minor', 'major', 'complete']);
    const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
    const [selectedDateRange, setSelectedDateRange] = useState('30d');

    const topics = [...new Set(flips.map(f => f.topic))];

    const filteredFlips = flips.filter(flip => {
        // Magnitude filter
        if (!selectedMagnitudes.includes(flip.magnitude)) return false;

        // Topic filter
        if (selectedTopic && flip.topic !== selectedTopic) return false;

        // Date range filter
        const flipDate = new Date(flip.flipDate);
        const now = new Date();
        const daysDiff = Math.floor((now.getTime() - flipDate.getTime()) / (1000 * 60 * 60 * 24));

        switch (selectedDateRange) {
            case '7d': return daysDiff <= 7;
            case '30d': return daysDiff <= 30;
            case '90d': return daysDiff <= 90;
            default: return true;
        }
    });

    return {
        filteredFlips,
        selectedMagnitudes,
        setSelectedMagnitudes,
        selectedTopic,
        setSelectedTopic,
        selectedDateRange,
        setSelectedDateRange,
        topics,
    };
}
