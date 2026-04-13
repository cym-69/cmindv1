'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LiquidGlassButton, LiquidGlassCard } from '@/components/animated';

export function WelcomeModal() {
    const [isOpen, setIsOpen] = useState(false);
    const [step, setStep] = useState(0);

    useEffect(() => {
        // Check if user has seen onboarding
        const hasSeen = localStorage.getItem('cultminds_onboarding_seen');
        if (!hasSeen) {
            // Delay slightly for effect
            const timer = setTimeout(() => setIsOpen(true), 1000);
            return () => clearTimeout(timer);
        }
    }, []);

    const handleComplete = () => {
        setIsOpen(false);
        localStorage.setItem('cultminds_onboarding_seen', 'true');
    };

    const steps = [
        {
            title: "Welcome to Culture Minds 360",
            description: "The advanced intelligence platform for decoding cultural signals, tracking stance flips, and visualizing narrative shifts in real-time.",
            icon: "🌐"
        },
        {
            title: "Stance Engine",
            description: "Detect when key influencers flip their stance on controversial topics. Our engine tracks sentiment velocity across thousands of hours of content.",
            icon: "⚡"
        },
        {
            title: "Mindshare Mapping",
            description: "Visualize the dominance of voices and topics. Use the 4D/5D toggle to see volatility and freshness metrics in the Bubble Field.",
            icon: "🌌"
        },
        {
            title: "Global Monitor",
            description: "Use the '3D' view to see geospatial spread of narratives. Click on any node to deep dive into related voices and engagement metrics.",
            icon: "🌍"
        }
    ];

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                        onClick={handleComplete}
                    />

                    {/* Modal */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        className="relative w-full max-w-lg"
                    >
                        <LiquidGlassCard className="p-8 border-blue-500/20 shadow-[0_0_100px_rgba(59,130,246,0.15)]" enableSpecular>
                            <div className="flex flex-col items-center text-center space-y-6">
                                <motion.div
                                    key={step}
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    className="text-6xl mb-4"
                                >
                                    {steps[step].icon}
                                </motion.div>

                                <motion.div
                                    key={`text-${step}`}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="space-y-4"
                                >
                                    <h2 className="text-3xl font-bold bg-gradient-to-r from-white to-white/60 bg-clip-text text-transparent">
                                        {steps[step].title}
                                    </h2>
                                    <p className="text-lg text-white/60 leading-relaxed">
                                        {steps[step].description}
                                    </p>
                                </motion.div>

                                {/* Dots */}
                                <div className="flex gap-2 justify-center py-4">
                                    {steps.map((_, i) => (
                                        <div
                                            key={i}
                                            className={`w-2 h-2 rounded-full transition-all duration-300 ${i === step ? 'bg-blue-500 w-6' : 'bg-white/10'}`}
                                        />
                                    ))}
                                </div>

                                <div className="flex w-full gap-4 pt-4">
                                    {step < steps.length - 1 ? (
                                        <>
                                            <LiquidGlassButton
                                                variant="ghost"
                                                className="flex-1"
                                                onClick={handleComplete}
                                            >
                                                Skip
                                            </LiquidGlassButton>
                                            <LiquidGlassButton
                                                variant="primary"
                                                className="flex-1"
                                                onClick={() => setStep(s => s + 1)}
                                            >
                                                Next
                                            </LiquidGlassButton>
                                        </>
                                    ) : (
                                        <LiquidGlassButton
                                            variant="primary"
                                            className="w-full text-lg py-6"
                                            onClick={handleComplete}
                                            enableRipple
                                        >
                                            Get Started
                                        </LiquidGlassButton>
                                    )}
                                </div>
                            </div>
                        </LiquidGlassCard>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
