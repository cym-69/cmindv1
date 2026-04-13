/**
 * SentimentAI - Advanced sentiment analysis with AI clustering
 * Shows sentiment breakdowns, emotion wheels, and AI insights
 */

'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { LiquidGlassCard, LiquidGlassButton } from '@/components/animated';
import { PremiumBadge } from '@/components/ui/PremiumComponents';

interface SentimentData {
    overall: number;
    positive: number;
    neutral: number;
    negative: number;
    emotions: {
        name: string;
        value: number;
        color: string;
    }[];
    insights: string[];
    clusters: {
        label: string;
        size: number;
        sentiment: number;
        keywords: string[];
    }[];
}

const mockSentimentData: SentimentData = {
    overall: 0.23,
    positive: 42,
    neutral: 35,
    negative: 23,
    emotions: [
        { name: 'Anger', value: 0.25, color: '#ef4444' },
        { name: 'Fear', value: 0.12, color: '#f97316' },
        { name: 'Surprise', value: 0.18, color: '#eab308' },
        { name: 'Joy', value: 0.28, color: '#22c55e' },
        { name: 'Trust', value: 0.22, color: '#3b82f6' },
        { name: 'Anticipation', value: 0.35, color: '#8b5cf6' }
    ],
    insights: [
        'Positive sentiment increased 12% following recent policy announcement',
        'Anger emotion cluster detected around "corporate accountability" narrative',
        'Trust levels recovering after last week&apos;s dip',
        'Joy peaks correlate with viral positive content from key influencers'
    ],
    clusters: [
        { label: 'Supportive', size: 35000, sentiment: 0.72, keywords: ['agree', 'support', 'finally', 'great'] },
        { label: 'Skeptical', size: 28000, sentiment: -0.31, keywords: ['doubt', 'question', 'really?', 'proof'] },
        { label: 'Outraged', size: 15000, sentiment: -0.85, keywords: ['unacceptable', 'disgusting', 'corrupt', 'lies'] },
        { label: 'Hopeful', size: 22000, sentiment: 0.58, keywords: ['hope', 'change', 'progress', 'better'] }
    ]
};

function EmotionWheel({ emotions }: { emotions: SentimentData['emotions'] }) {
    const total = emotions.reduce((sum, e) => sum + e.value, 0);

    return (
        <div className="relative w-48 h-48 mx-auto">
            <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">
                {emotions.map((emotion, i) => {
                    // Calculate start angle based on previous items
                    const prevTotal = emotions.slice(0, i).reduce((sum, e) => sum + e.value, 0);
                    const prevPercentage = prevTotal / total;
                    const startAngle = -90 + (prevPercentage * 360);

                    const percentage = emotion.value / total;
                    const angle = percentage * 360;

                    // Create path data
                    const x1 = 50 + 40 * Math.cos((startAngle * Math.PI) / 180);
                    const y1 = 50 + 40 * Math.sin((startAngle * Math.PI) / 180);
                    const x2 = 50 + 40 * Math.cos(((startAngle + angle) * Math.PI) / 180);
                    const y2 = 50 + 40 * Math.sin(((startAngle + angle) * Math.PI) / 180);
                    const largeArc = angle > 180 ? 1 : 0;

                    return (
                        <motion.path
                            key={emotion.name}
                            d={`M 50 50 L ${x1} ${y1} A 40 40 0 ${largeArc} 1 ${x2} ${y2} Z`}
                            fill={emotion.color}
                            fillOpacity="0.7"
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ delay: i * 0.1, duration: 0.3 }}
                        />
                    );
                })}
                {/* Center circle */}
                <circle cx="50" cy="50" r="20" fill="black" />
            </svg>
            {/* Center label */}
            <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                    <p className="text-xs text-white/50">Overall</p>
                    <p className="text-lg font-bold text-white">
                        {mockSentimentData.overall > 0 ? '+' : ''}{(mockSentimentData.overall * 100).toFixed(0)}%
                    </p>
                </div>
            </div>
        </div>
    );
}

function SentimentBar({ positive, neutral, negative }: { positive: number; neutral: number; negative: number }) {
    const total = positive + neutral + negative;

    return (
        <div className="space-y-2">
            <div className="h-4 rounded-full overflow-hidden flex">
                <motion.div
                    className="bg-green-500 h-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${(positive / total) * 100}%` }}
                    transition={{ duration: 0.5 }}
                />
                <motion.div
                    className="bg-gray-500 h-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${(neutral / total) * 100}%` }}
                    transition={{ duration: 0.5, delay: 0.1 }}
                />
                <motion.div
                    className="bg-red-500 h-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${(negative / total) * 100}%` }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                />
            </div>
            <div className="flex justify-between text-xs">
                <span className="text-green-400">+{positive}% Positive</span>
                <span className="text-gray-400">{neutral}% Neutral</span>
                <span className="text-red-400">-{negative}% Negative</span>
            </div>
        </div>
    );
}

function ClusterCard({ cluster }: { cluster: SentimentData['clusters'][0] }) {


    return (
        <LiquidGlassCard className="p-3">
            <div className="flex items-center justify-between mb-2">
                <h5 className="font-medium text-white text-sm">{cluster.label}</h5>
                <PremiumBadge variant={cluster.sentiment > 0.3 ? 'success' : cluster.sentiment < -0.3 ? 'danger' : 'warning'} size="sm">
                    {cluster.sentiment > 0 ? '+' : ''}{(cluster.sentiment * 100).toFixed(0)}%
                </PremiumBadge>
            </div>
            <p className="text-xs text-white/40 mb-2">{(cluster.size / 1000).toFixed(1)}K mentions</p>
            <div className="flex flex-wrap gap-1">
                {cluster.keywords.map((kw, i) => (
                    <span key={i} className="px-1.5 py-0.5 bg-white/5 rounded text-[10px] text-white/50">
                        {kw}
                    </span>
                ))}
            </div>
        </LiquidGlassCard>
    );
}

export function SentimentAI() {
    const [data] = useState(mockSentimentData);
    const [activeView, setActiveView] = useState<'wheel' | 'clusters'>('wheel');

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-500/20 to-emerald-500/20 flex items-center justify-center">
                        <span className="text-xl">🧠</span>
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-white">Sentiment AI</h3>
                        <p className="text-xs text-white/40">Deep emotional analysis</p>
                    </div>
                </div>

                <div className="flex gap-1 p-1 bg-white/5 rounded-lg">
                    <LiquidGlassButton
                        onClick={() => setActiveView('wheel')}
                        variant={activeView === 'wheel' ? 'primary' : 'ghost'}
                        size="sm"
                    >
                        Emotion Wheel
                    </LiquidGlassButton>
                    <LiquidGlassButton
                        onClick={() => setActiveView('clusters')}
                        variant={activeView === 'clusters' ? 'primary' : 'ghost'}
                        size="sm"
                    >
                        Clusters
                    </LiquidGlassButton>
                </div>
            </div>

            {/* Overall sentiment bar */}
            <LiquidGlassCard className="p-4" enableMouseGlow>
                <h4 className="text-sm font-semibold text-white/70 mb-3">Overall Sentiment Distribution</h4>
                <SentimentBar positive={data.positive} neutral={data.neutral} negative={data.negative} />
            </LiquidGlassCard>

            {/* Views */}
            {activeView === 'wheel' ? (
                <div className="grid md:grid-cols-2 gap-6">
                    {/* Emotion wheel */}
                    <LiquidGlassCard className="p-6">
                        <h4 className="text-sm font-semibold text-white/70 mb-4 text-center">Emotion Distribution</h4>
                        <EmotionWheel emotions={data.emotions} />
                        {/* Legend */}
                        <div className="mt-4 grid grid-cols-3 gap-2">
                            {data.emotions.map((emotion) => (
                                <div key={emotion.name} className="flex items-center gap-1.5">
                                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: emotion.color }} />
                                    <span className="text-xs text-white/60">{emotion.name}</span>
                                </div>
                            ))}
                        </div>
                    </LiquidGlassCard>

                    {/* AI Insights */}
                    <LiquidGlassCard className="p-6">
                        <h4 className="text-sm font-semibold text-white/70 mb-4">AI Insights</h4>
                        <div className="space-y-3">
                            {data.insights.map((insight, i) => (
                                <motion.div
                                    key={i}
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: i * 0.1 }}
                                    className="flex gap-3 p-3 bg-white/[0.03] rounded-lg"
                                >
                                    <span className="text-lg flex-shrink-0">💡</span>
                                    <p className="text-sm text-white/70">{insight}</p>
                                </motion.div>
                            ))}
                        </div>
                    </LiquidGlassCard>
                </div>
            ) : (
                <LiquidGlassCard className="p-6">
                    <h4 className="text-sm font-semibold text-white/70 mb-4">Sentiment Clusters</h4>
                    <p className="text-xs text-white/40 mb-4">
                        AI-identified conversation clusters based on language patterns and sentiment
                    </p>
                    <div className="grid md:grid-cols-2 gap-4">
                        {data.clusters.map((cluster, i) => (
                            <motion.div
                                key={cluster.label}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.1 }}
                            >
                                <ClusterCard cluster={cluster} />
                            </motion.div>
                        ))}
                    </div>
                </LiquidGlassCard>
            )}

            {/* Processing note */}
            <div className="flex items-center gap-2 text-xs text-white/30">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                Last updated 2 minutes ago • Processing 125K+ data points
            </div>
        </div>
    );
}

export default SentimentAI;
