'use client';

/**
 * Stance Demo Page - Showcase all Stance × Mindshare Engine components
 * 
 * This page loads demo data and displays:
 * - Voice Stance Cards
 * - Voice Compare View
 * - Topic Radar View
 * - Stance Ring indicators
 */

import React, { useEffect } from 'react';
import { useStanceStore } from '@/lib/stanceStore';
import { VoiceStanceCard, VoiceCompareView, TopicRadarView } from '@/components/stance';
import GlobeViz from '@/components/visualizations/GlobeViz';
import { MainNavigation } from '@/components/layout/MainNavigation';
import { PageHeader } from '@/components/ui/PremiumComponents';
import { StanceFlipGrid, StanceFlipList } from '@/components/stance/StanceFlipCard';
import { StanceFlipFilters } from '@/components/stance/StanceFlipFilters';
import { stanceFlips, getRecentFlips } from '@/lib/mockData';
import { LiquidGlassButton, LiquidGlassCard, LiquidGlassStatCard } from '@/components/animated';

export default function StanceDemoPage() {
    const {
        loadDemoData,
        dataLoaded,
        voices,
        topics,
        selectedTopicId,
        setSelectedTopic,
        comparedVoiceIds,
        addToCompare,
        removeFromCompare,
        flipEvents,
        timeWindow,
        setTimeWindow,
    } = useStanceStore();

    useEffect(() => {
        if (!dataLoaded) {
            loadDemoData();
        }
    }, [dataLoaded, loadDemoData]);

    if (!dataLoaded) {
        return (
            <div className="stance-demo stance-demo--loading">
                <div className="loading-spinner" />
                <p>Loading Stance × Mindshare Engine...</p>
            </div>
        );
    }



    return (
        <div className="min-h-screen bg-black text-white premium-grid-bg">
            {/* Animated gradient mesh background */}
            <div className="animated-gradient-mesh" />

            <MainNavigation />

            <main className="pt-24 px-6 pb-24 max-w-7xl mx-auto space-y-12">
                <PageHeader
                    title="Stance × Mindshare Engine"
                    description="Global intelligence platform tracking voice stances, stance flips, and attention shifts in real-time."
                    breadcrumbs={[
                        { label: 'Dashboard', href: '/dashboard' },
                        { label: 'Stance Engine' }
                    ]}
                />

                {/* Premium Globe Visualization - Front and Center */}
                <section className="relative rounded-3xl overflow-hidden border border-white/10 bg-black/40 backdrop-blur-sm shadow-2xl">
                    <div className="absolute top-4 left-6 z-10">
                        <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                            Global Monitor
                        </h2>
                    </div>
                    <div className="h-[600px] w-full">
                        <GlobeViz
                            width={1200}
                            height={600}
                            onVoiceClick={(voiceId) => addToCompare(voiceId)}
                        />
                    </div>
                </section>

                {/* Controls & Stats */}
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                    <LiquidGlassCard className="lg:col-span-3">
                        <div className="flex flex-wrap gap-6 items-end">
                            <div className="space-y-2">
                                <label className="text-xs font-semibold text-white/40 uppercase tracking-wider">Target Topic</label>
                                <select
                                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-white focus:ring-2 focus:ring-violet-500/50 outline-none"
                                    value={selectedTopicId || ''}
                                    onChange={(e) => setSelectedTopic(e.target.value)}
                                >
                                    {topics.map(t => (
                                        <option key={t.topic_id} value={t.topic_id}>{t.label}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-semibold text-white/40 uppercase tracking-wider">Time Window</label>
                                <div className="flex bg-white/5 rounded-lg p-1 border border-white/10 gap-1">
                                    {(['24h', '7d', '30d'] as const).map(tw => (
                                        <LiquidGlassButton
                                            key={tw}
                                            variant={timeWindow === tw ? 'primary' : 'ghost'}
                                            size="sm"
                                            onClick={() => setTimeWindow(tw)}
                                            className="px-3"
                                        >
                                            {tw}
                                        </LiquidGlassButton>
                                    ))}
                                </div>
                            </div>

                            <div className="space-y-2 flex-1 min-w-[200px]">
                                <label className="text-xs font-semibold text-white/40 uppercase tracking-wider">Compare Voices</label>
                                <select
                                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-white focus:ring-2 focus:ring-violet-500/50 outline-none"
                                    onChange={(e) => {
                                        if (e.target.value) addToCompare(e.target.value);
                                        e.target.value = '';
                                    }}
                                >
                                    <option value="">+ Add voice...</option>
                                    {voices.filter(v => !comparedVoiceIds.includes(v.voice_id)).slice(0, 20).map(v => (
                                        <option key={v.voice_id} value={v.voice_id}>{v.display_name}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {comparedVoiceIds.length > 0 && (
                            <div className="mt-4 flex flex-wrap gap-2">
                                {comparedVoiceIds.map(id => {
                                    const voice = voices.find(v => v.voice_id === id);
                                    return (
                                        <span key={id} className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/10 border border-violet-500/20 text-xs text-violet-300">
                                            {voice?.display_name}
                                            <button onClick={() => removeFromCompare(id)} className="hover:text-white transition-colors">×</button>
                                        </span>
                                    );
                                })}
                            </div>
                        )}
                    </LiquidGlassCard>

                    {/* Quick Stats */}
                    <div className="lg:col-span-1 grid grid-cols-2 gap-4">
                        <LiquidGlassStatCard
                            title="Voices"
                            value={voices.length}
                            className="flex flex-col items-center justify-center"
                        />
                        <LiquidGlassStatCard
                            title="Flips"
                            value={flipEvents.length}
                            className="flex flex-col items-center justify-center"
                        />
                        <LiquidGlassStatCard
                            title="Active Topics"
                            value={topics.length}
                            className="col-span-2 flex flex-col items-center justify-center"
                        />
                    </div>
                </div>

                {/* Main Visualization Grid */}
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                    {/* Topic Radar */}
                    {selectedTopicId && (
                        <LiquidGlassCard>
                            <h2 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                                <span className="text-violet-400">●</span> Stance Radar
                            </h2>
                            <TopicRadarView
                                topicId={selectedTopicId}
                                onVoiceClick={(voiceId) => addToCompare(voiceId)}
                            />
                        </LiquidGlassCard>
                    )}

                    {/* Comparison View */}
                    {comparedVoiceIds.length >= 2 && selectedTopicId && (
                        <LiquidGlassCard>
                            <h2 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                                <span className="text-blue-400">●</span> Trajectory Comparison
                            </h2>
                            <VoiceCompareView
                                topicId={selectedTopicId}
                                voiceIds={comparedVoiceIds}
                                width={600}
                                height={400}
                            />
                        </LiquidGlassCard>
                    )}
                </div>

                {/* NEW: Stance Flip Cards with Rich Mock Data */}
                <section>
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-xl font-bold text-white flex items-center gap-2">
                            <span className="text-2xl">🔄</span>
                            Recent Stance Flips
                        </h2>
                        <span className="text-sm text-violet-400">
                            {stanceFlips.length} flips tracked
                        </span>
                    </div>

                    {/* Filter Controls */}
                    <div className="mb-6">
                        <StanceFlipFilters
                            onMagnitudeChange={(_magnitudes) => {/* filter logic handled by component */ }}
                            onTopicChange={(_topic) => {/* filter logic handled by component */ }}
                            onDateRangeChange={(_range) => {/* filter logic handled by component */ }}
                            topics={[...new Set(stanceFlips.map(f => f.topic))]}
                            selectedMagnitudes={['minor', 'major', 'complete']}
                            selectedTopic={null}
                            selectedDateRange="30d"
                        />
                    </div>

                    <StanceFlipGrid
                        flips={getRecentFlips(6)}
                        columns={2}
                    />
                </section>

                {/* Sidebar: Compact Flip List */}
                <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Original voice cards */}
                    <LiquidGlassCard className="lg:col-span-2">
                        <h2 className="text-lg font-bold text-white mb-4">Voice Stance Cards</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {voices.slice(0, 4).map(voice => (
                                <div key={voice.voice_id} className="transform hover:-translate-y-1 transition-transform duration-300">
                                    <VoiceStanceCard
                                        voiceId={voice.voice_id}
                                        topicId={selectedTopicId || topics[0]?.topic_id || ''}
                                        width={350}
                                        height={240}
                                    />
                                </div>
                            ))}
                        </div>
                    </LiquidGlassCard>

                    {/* Compact list sidebar */}
                    <LiquidGlassCard>
                        <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                            <span className="text-lg">📋</span>
                            Quick View
                        </h2>
                        <StanceFlipList
                            flips={stanceFlips}
                            maxItems={8}
                        />
                    </LiquidGlassCard>
                </section>
            </main>
        </div>
    );
}
