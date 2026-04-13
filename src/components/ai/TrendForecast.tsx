/**
 * TrendForecast - AI-powered trend prediction visualization
 * Shows predicted trends with confidence intervals
 */

'use client';

import { useState, useEffect } from 'react';
import { LiquidGlassCard, LiquidGlassButton } from '@/components/animated';
import { PremiumBadge } from '@/components/ui/PremiumComponents';

interface TrendPrediction {
    id: string;
    topic: string;
    currentVelocity: number;
    predictedVelocity: number;
    confidence: number;
    direction: 'rising' | 'falling' | 'stable';
    peakDate?: Date;
    factors: string[];
}

// Mock predictions
const mockPredictions: TrendPrediction[] = [
    {
        id: 'pred-1',
        topic: 'AI Regulation',
        currentVelocity: 0.65,
        predictedVelocity: 0.92,
        confidence: 0.87,
        direction: 'rising',
        peakDate: new Date(Date.now() + 7 * 86400000),
        factors: ['Congressional hearings', 'EU AI Act implementation', 'Tech CEO testimonies']
    },
    {
        id: 'pred-2',
        topic: 'TikTok Ban',
        currentVelocity: 0.78,
        predictedVelocity: 0.45,
        confidence: 0.72,
        direction: 'falling',
        factors: ['Court ruling expected', 'Youth advocacy declining', 'Alternative platforms emerging']
    },
    {
        id: 'pred-3',
        topic: 'Immigration Policy',
        currentVelocity: 0.54,
        predictedVelocity: 0.58,
        confidence: 0.65,
        direction: 'stable',
        factors: ['Election cycle patterns', 'Border statistics unchanged']
    },
    {
        id: 'pred-4',
        topic: 'Climate Action',
        currentVelocity: 0.32,
        predictedVelocity: 0.71,
        confidence: 0.81,
        direction: 'rising',
        peakDate: new Date(Date.now() + 14 * 86400000),
        factors: ['Climate summit approaching', 'Extreme weather events', 'Corporate pledges']
    }
];

function VelocityChart({ current, predicted, direction }: { current: number; predicted: number; direction: string }) {
    const points = [];
    const steps = 10;

    for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        // Smooth curve from current to predicted
        const value = current + (predicted - current) * Math.pow(t, 0.8);
        points.push(value);
    }

    const maxVal = Math.max(...points, 1);
    const pathData = points.map((p, i) => {
        const x = (i / steps) * 100;
        const y = 100 - (p / maxVal) * 80;
        return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
    }).join(' ');

    const gradientId = `gradient-${direction}`;

    return (
        <svg className="w-full h-16" viewBox="0 0 100 100" preserveAspectRatio="none">
            <defs>
                <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor={direction === 'rising' ? '#22c55e' : direction === 'falling' ? '#ef4444' : '#eab308'} stopOpacity="0.5" />
                    <stop offset="100%" stopColor={direction === 'rising' ? '#22c55e' : direction === 'falling' ? '#ef4444' : '#eab308'} stopOpacity="1" />
                </linearGradient>
            </defs>
            {/* Prediction zone */}
            <rect x="50" y="0" width="50" height="100" fill="white" fillOpacity="0.02" />
            <line x1="50" y1="5" x2="50" y2="95" stroke="white" strokeOpacity="0.1" strokeDasharray="2 2" />
            {/* Trend line */}
            <path d={pathData} fill="none" stroke={`url(#${gradientId})`} strokeWidth="2" />
            {/* Current point */}
            <circle cx="0" cy={100 - (current / maxVal) * 80} r="3" fill={direction === 'rising' ? '#22c55e' : direction === 'falling' ? '#ef4444' : '#eab308'} />
            {/* Predicted point */}
            <circle cx="100" cy={100 - (predicted / maxVal) * 80} r="3" fill={direction === 'rising' ? '#22c55e' : direction === 'falling' ? '#ef4444' : '#eab308'} />
        </svg>
    );
}

function PredictionCard({ prediction }: { prediction: TrendPrediction }) {
    const directionConfig = {
        rising: { icon: '📈', color: 'text-green-400', bgColor: 'bg-green-500/10', label: 'Trending Up' },
        falling: { icon: '📉', color: 'text-red-400', bgColor: 'bg-red-500/10', label: 'Trending Down' },
        stable: { icon: '➡️', color: 'text-yellow-400', bgColor: 'bg-yellow-500/10', label: 'Stable' }
    };

    const config = directionConfig[prediction.direction];
    const changePercent = ((prediction.predictedVelocity - prediction.currentVelocity) / prediction.currentVelocity * 100).toFixed(0);

    return (
        <LiquidGlassCard
            className="p-4 group hover:bg-white/[0.02] transition-all"
            enableMouseGlow
        >
            {/* Header */}
            <div className="flex items-start justify-between mb-3">
                <div>
                    <h4 className="font-semibold text-white">{prediction.topic}</h4>
                    <div className="flex items-center gap-2 mt-1">
                        <PremiumBadge variant={prediction.direction === 'rising' ? 'success' : prediction.direction === 'falling' ? 'danger' : 'warning'} size="sm">
                            {config.icon} {config.label}
                        </PremiumBadge>
                        <span className={`text-xs font-medium ${prediction.direction === 'rising' ? 'text-green-400' : prediction.direction === 'falling' ? 'text-red-400' : 'text-yellow-400'}`}>
                            {prediction.direction === 'rising' ? '+' : ''}{changePercent}%
                        </span>
                    </div>
                </div>
                <div className="text-right">
                    <p className="text-xs text-white/40">Confidence</p>
                    <p className="text-lg font-bold text-white">{(prediction.confidence * 100).toFixed(0)}%</p>
                </div>
            </div>

            {/* Velocity chart */}
            <div className="mb-3">
                <VelocityChart
                    current={prediction.currentVelocity}
                    predicted={prediction.predictedVelocity}
                    direction={prediction.direction}
                />
                <div className="flex justify-between text-[10px] text-white/30">
                    <span>Now</span>
                    <span>Predicted (7 days)</span>
                </div>
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-2 gap-2 mb-3">
                <div className="p-2 bg-white/5 rounded-lg text-center">
                    <p className="text-[10px] text-white/40">Current Velocity</p>
                    <p className="text-sm font-semibold text-white">{(prediction.currentVelocity * 100).toFixed(0)}%</p>
                </div>
                <div className="p-2 bg-white/5 rounded-lg text-center">
                    <p className="text-[10px] text-white/40">Predicted</p>
                    <p className="text-sm font-semibold text-white">{(prediction.predictedVelocity * 100).toFixed(0)}%</p>
                </div>
            </div>

            {/* Peak date if rising */}
            {prediction.peakDate && (
                <div className="mb-3 p-2 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                    <p className="text-xs text-blue-400">
                        🎯 Projected peak: {prediction.peakDate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                    </p>
                </div>
            )}

            {/* Factors */}
            <div>
                <p className="text-[10px] text-white/40 uppercase tracking-wider mb-2">Contributing Factors</p>
                <div className="space-y-1">
                    {prediction.factors.map((factor, i) => (
                        <div key={i} className="flex items-center gap-2 text-xs text-white/60">
                            <span className="w-1 h-1 rounded-full bg-white/30" />
                            {factor}
                        </div>
                    ))}
                </div>
            </div>
        </LiquidGlassCard>
    );
}

export function TrendForecast() {
    const [predictions, setPredictions] = useState<TrendPrediction[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedTimeframe, setSelectedTimeframe] = useState<'7d' | '14d' | '30d'>('7d');

    useEffect(() => {
        // Simulate AI processing
        const timer = setTimeout(() => {
            setPredictions(mockPredictions);
            setIsLoading(false);
        }, 1500);
        return () => clearTimeout(timer);
    }, [selectedTimeframe]);

    return (
        <div className="space-y-4">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500/20 to-purple-500/20 flex items-center justify-center">
                        <span className="text-xl">🔮</span>
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-white">Trend Forecast</h3>
                        <p className="text-xs text-white/40">AI-powered predictions</p>
                    </div>
                </div>

                {/* Timeframe selector */}
                <div className="flex gap-1 p-1 bg-white/5 rounded-lg">
                    {(['7d', '14d', '30d'] as const).map((tf) => (
                        <LiquidGlassButton
                            key={tf}
                            onClick={() => {
                                setIsLoading(true);
                                setSelectedTimeframe(tf);
                            }}
                            variant={selectedTimeframe === tf ? 'primary' : 'ghost'}
                            size="sm"
                        >
                            {tf}
                        </LiquidGlassButton>
                    ))}
                </div>
            </div>

            {/* AI processing indicator */}
            {isLoading && (
                <LiquidGlassCard className="p-6 text-center">
                    <div className="flex justify-center mb-4">
                        <div className="relative">
                            <div className="w-12 h-12 rounded-full border-2 border-violet-500/30 animate-pulse" />
                            <div className="absolute inset-0 w-12 h-12 rounded-full border-2 border-t-violet-500 animate-spin" />
                            <span className="absolute inset-0 flex items-center justify-center text-xl">🧠</span>
                        </div>
                    </div>
                    <p className="text-white/70">Analyzing trend patterns...</p>
                    <p className="text-xs text-white/40 mt-1">Processing historical data and current signals</p>
                </LiquidGlassCard>
            )}

            {/* Predictions grid */}
            {!isLoading && (
                <div className="grid md:grid-cols-2 gap-4">
                    {predictions.map((prediction) => (
                        <PredictionCard key={prediction.id} prediction={prediction} />
                    ))}
                </div>
            )}

            {/* AI disclaimer */}
            <div className="p-3 bg-white/[0.02] border border-white/5 rounded-lg flex items-center gap-3">
                <span className="text-lg">⚡</span>
                <p className="text-xs text-white/40">
                    Predictions are based on historical patterns, social signals, and current velocity.
                    Actual outcomes may vary based on unforeseen events.
                </p>
            </div>
        </div>
    );
}

export default TrendForecast;
