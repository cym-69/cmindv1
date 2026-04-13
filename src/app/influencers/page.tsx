/**
 * Influencers Page - Voice analytics and network analysis
 * Combines InfluencerNetwork, AudienceOverlap, and voice metrics
 */

'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MainNavigation } from '@/components/layout/MainNavigation';
import { InfluencerNetwork } from '@/components/influencers/InfluencerNetwork';
import { AudienceOverlap } from '@/components/influencers/AudienceOverlap';
import { PageHeader } from '@/components/ui/PremiumComponents';

export default function InfluencersPage() {
    const [activeTab, setActiveTab] = useState<'network' | 'overlap' | 'comparison'>('network');

    return (
        <div className="min-h-screen bg-black text-white">
            {/* Background */}
            <div className="fixed inset-0 bg-[url('/grid.svg')] bg-center [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))] opacity-10 pointer-events-none" />

            {/* Navigation */}
            <MainNavigation />

            {/* Main content */}
            <main className="pt-24 pb-12 px-4 md:px-8 max-w-7xl mx-auto relative z-10">
                {/* Page header */}
                <PageHeader
                    title="Influencer Analytics"
                    description="Map influence networks, analyze audience overlap, and compare voice metrics"
                />

                {/* Quick stats */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8"
                >
                    <div className="p-4 bg-white/[0.03] border border-white/10 rounded-xl">
                        <p className="text-xs text-white/40 uppercase tracking-wider mb-1">Total Voices</p>
                        <p className="text-2xl font-bold text-white">156</p>
                    </div>
                    <div className="p-4 bg-white/[0.03] border border-white/10 rounded-xl">
                        <p className="text-xs text-white/40 uppercase tracking-wider mb-1">Total Reach</p>
                        <p className="text-2xl font-bold text-white">2.4B</p>
                    </div>
                    <div className="p-4 bg-white/[0.03] border border-white/10 rounded-xl">
                        <p className="text-xs text-white/40 uppercase tracking-wider mb-1">Avg Influence</p>
                        <p className="text-2xl font-bold text-white">72.5</p>
                    </div>
                    <div className="p-4 bg-white/[0.03] border border-white/10 rounded-xl">
                        <p className="text-xs text-white/40 uppercase tracking-wider mb-1">Networks</p>
                        <p className="text-2xl font-bold text-white">8</p>
                    </div>
                </motion.div>

                {/* Tabs */}
                <div className="flex gap-1 p-1 bg-white/5 rounded-lg mb-6 w-fit">
                    <button
                        onClick={() => setActiveTab('network')}
                        className={`px-6 py-2 text-sm font-medium rounded-md transition-all ${activeTab === 'network' ? 'bg-white/10 text-white' : 'text-white/50 hover:text-white/70'
                            }`}
                    >
                        🕸️ Network Graph
                    </button>
                    <button
                        onClick={() => setActiveTab('overlap')}
                        className={`px-6 py-2 text-sm font-medium rounded-md transition-all ${activeTab === 'overlap' ? 'bg-white/10 text-white' : 'text-white/50 hover:text-white/70'
                            }`}
                    >
                        ⭕ Audience Overlap
                    </button>
                    <button
                        onClick={() => setActiveTab('comparison')}
                        className={`px-6 py-2 text-sm font-medium rounded-md transition-all ${activeTab === 'comparison' ? 'bg-white/10 text-white' : 'text-white/50 hover:text-white/70'
                            }`}
                    >
                        📊 Voice Comparison
                    </button>
                </div>

                {/* Content */}
                <AnimatePresence mode="wait">
                    {activeTab === 'network' && (
                        <motion.div
                            key="network"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 20 }}
                            className="p-6 bg-white/[0.02] border border-white/10 rounded-2xl"
                        >
                            <InfluencerNetwork />
                        </motion.div>
                    )}

                    {activeTab === 'overlap' && (
                        <motion.div
                            key="overlap"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 20 }}
                            className="p-6 bg-white/[0.02] border border-white/10 rounded-2xl"
                        >
                            <AudienceOverlap />
                        </motion.div>
                    )}

                    {activeTab === 'comparison' && (
                        <motion.div
                            key="comparison"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 20 }}
                            className="p-6 bg-white/[0.02] border border-white/10 rounded-2xl"
                        >
                            <div className="text-center py-12">
                                <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center text-4xl mx-auto mb-4">
                                    🚧
                                </div>
                                <p className="text-white/70 font-medium">Voice Comparison Coming Soon</p>
                                <p className="text-white/40 text-sm mt-1">
                                    Side-by-side voice analytics and benchmarking
                                </p>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Tips */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="mt-8 grid md:grid-cols-3 gap-4"
                >
                    {[
                        { icon: '🕸️', title: 'Network Analysis', desc: 'Click nodes to explore connections and influence patterns' },
                        { icon: '⭕', title: 'Audience Insights', desc: 'Compare up to 3 voices to find shared audience segments' },
                        { icon: '📈', title: 'Trend Tracking', desc: 'Track how influence networks evolve over time' }
                    ].map((tip, i) => (
                        <div key={i} className="p-4 bg-white/[0.02] border border-white/10 rounded-xl flex gap-3">
                            <span className="text-2xl">{tip.icon}</span>
                            <div>
                                <p className="font-medium text-white text-sm">{tip.title}</p>
                                <p className="text-xs text-white/40 mt-1">{tip.desc}</p>
                            </div>
                        </div>
                    ))}
                </motion.div>
            </main>
        </div>
    );
}
