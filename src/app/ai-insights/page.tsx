/**
 * AI Insights Page - AI-powered analytics dashboard
 * Combines TrendForecast, SentimentAI, and other AI features
 */

'use client';

import { motion } from 'framer-motion';
import { MainNavigation } from '@/components/layout/MainNavigation';
import { TrendForecast } from '@/components/ai/TrendForecast';
import { SentimentAI } from '@/components/ai/SentimentAI';
import { PageHeader } from '@/components/ui/PremiumComponents';
import { LiquidGlassCard, LiquidGlassButton } from '@/components/animated';

export default function AIInsightsPage() {
    return (
        <div className="min-h-screen bg-black text-white">
            {/* Background */}
            <div className="fixed inset-0 bg-[url('/grid.svg')] bg-center [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))] opacity-10 pointer-events-none" />

            {/* AI gradient orbs */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-violet-500/10 rounded-full blur-3xl animate-pulse" />
                <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
            </div>

            {/* Navigation */}
            <MainNavigation />

            {/* Main content */}
            <main className="pt-24 pb-12 px-4 md:px-8 max-w-7xl mx-auto relative z-10">
                {/* Page header */}
                <PageHeader
                    title="AI Insights"
                    description="Machine learning powered analysis of trends, sentiment, and cultural patterns"
                />

                {/* AI capabilities overview */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="grid md:grid-cols-4 gap-4 mb-8"
                >
                    {[
                        { icon: '🔮', label: 'Trend Prediction', value: '87%', desc: 'Accuracy' },
                        { icon: '🧠', label: 'Sentiment Analysis', value: '125K', desc: 'Data points' },
                        { icon: '⚡', label: 'Processing Speed', value: '<2s', desc: 'Latency' },
                        { icon: '🎯', label: 'Pattern Detection', value: '12', desc: 'Active patterns' }
                    ].map((stat, i) => (
                        <motion.div
                            key={stat.label}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 + i * 0.05 }}
                        >
                            <LiquidGlassCard className="p-4" enableMouseGlow>
                                <div className="flex items-center gap-3 mb-2">
                                    <span className="text-2xl">{stat.icon}</span>
                                    <span className="text-xs text-white/40">{stat.label}</span>
                                </div>
                                <p className="text-2xl font-bold text-white">{stat.value}</p>
                                <p className="text-xs text-white/40">{stat.desc}</p>
                            </LiquidGlassCard>
                        </motion.div>
                    ))}
                </motion.div>

                {/* Main sections */}
                <div className="space-y-8">
                    {/* Trend Forecast */}
                    <motion.section
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                    >
                        <LiquidGlassCard className="p-6">
                            <TrendForecast />
                        </LiquidGlassCard>
                    </motion.section>

                    {/* Sentiment AI */}
                    <motion.section
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                    >
                        <LiquidGlassCard className="p-6">
                            <SentimentAI />
                        </LiquidGlassCard>
                    </motion.section>

                    {/* Coming soon features */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                        className="grid md:grid-cols-2 gap-6"
                    >
                        <LiquidGlassCard className="p-6" enableMouseGlow>
                            <div className="flex items-center gap-3 mb-4">
                                <span className="text-2xl">🕸️</span>
                                <div>
                                    <h3 className="font-bold text-white">Narrative Mapping</h3>
                                    <p className="text-xs text-white/40">Coming Soon</p>
                                </div>
                            </div>
                            <p className="text-sm text-white/60 mb-4">
                                Visualize how narratives spread across platforms, identify origin points,
                                and track mutation patterns in real-time.
                            </p>
                            <div className="h-32 bg-white/5 rounded-lg flex items-center justify-center border border-white/5">
                                <span className="text-white/20">Preview Coming Soon</span>
                            </div>
                        </LiquidGlassCard>

                        <LiquidGlassCard className="p-6" enableMouseGlow>
                            <div className="flex items-center gap-3 mb-4">
                                <span className="text-2xl">🔗</span>
                                <div>
                                    <h3 className="font-bold text-white">Influence Networks</h3>
                                    <p className="text-xs text-white/40">Coming Soon</p>
                                </div>
                            </div>
                            <p className="text-sm text-white/60 mb-4">
                                Map relationships between voices, identify amplification networks,
                                and discover hidden influence patterns.
                            </p>
                            <div className="h-32 bg-white/5 rounded-lg flex items-center justify-center border border-white/5">
                                <span className="text-white/20">Preview Coming Soon</span>
                            </div>
                        </LiquidGlassCard>
                    </motion.div>
                </div>

                {/* AI model info */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                >
                    <LiquidGlassCard className="p-4 flex items-center justify-between bg-gradient-to-r from-violet-500/5 to-purple-500/5">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-violet-500/10 flex items-center justify-center">
                                <span className="text-xl">🤖</span>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-white">CULTMINDS AI Engine v2.1</p>
                                <p className="text-xs text-white/40">Last model update: 2 days ago • Training corpus: 50M+ documents</p>
                            </div>
                        </div>
                        <LiquidGlassButton variant="ghost" size="sm">
                            View Model Details
                        </LiquidGlassButton>
                    </LiquidGlassCard>
                </motion.div>
            </main>
        </div>
    );
}
