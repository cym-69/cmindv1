'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LiquidGlassButton, LiquidGlassCard } from '@/components/animated';
import { useSimulationStore } from '@/lib/store/simulationStore';

interface SettingsModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
    const { isPaused, togglePause, globalMetrics } = useSimulationStore();
    const [intensity, setIntensity] = useState(70);
    const [enableNoise, setEnableNoise] = useState(true);
    const [enable3D, setEnable3D] = useState(true);

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-black/60 backdrop-blur-md"
                        onClick={onClose}
                    />

                    {/* Modal */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 10 }}
                        className="relative w-full max-w-md"
                    >
                        <LiquidGlassCard className="p-6 border-white/10" enableSpecular>
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-xl font-bold text-white">Platform Settings</h2>
                                <button
                                    onClick={onClose}
                                    className="text-white/40 hover:text-white transition-colors"
                                >
                                    ✕
                                </button>
                            </div>

                            <div className="space-y-6">
                                {/* Simulation Control */}
                                <div className="space-y-3">
                                    <h3 className="text-sm font-medium text-white/60 uppercase tracking-wider">Simulation Engine</h3>
                                    <div className="flex items-center justify-between p-3 rounded-xl bg-white/[0.03] border border-white/[0.05]">
                                        <div className="flex flex-col">
                                            <span className="text-white font-medium">Real-time Feedback</span>
                                            <span className="text-xs text-white/40">
                                                {isPaused ? 'Engine Paused' : 'Processing Live Signals'}
                                            </span>
                                        </div>
                                        <LiquidGlassButton
                                            size="sm"
                                            variant={isPaused ? 'ghost' : 'primary'}
                                            onClick={togglePause}
                                            className={isPaused ? 'text-white/60' : ''}
                                        >
                                            {isPaused ? 'Resume' : 'Pause'}
                                        </LiquidGlassButton>
                                    </div>
                                </div>

                                {/* Visual Intensity */}
                                <div className="space-y-3">
                                    <h3 className="text-sm font-medium text-white/60 uppercase tracking-wider">Visual Intensity</h3>
                                    <div className="p-4 rounded-xl bg-white/[0.03] border border-white/[0.05] space-y-4">
                                        <div className="flex items-center justify-between">
                                            <span className="text-white">Effect Strength</span>
                                            <span className="text-cyan-400 font-mono">{intensity}%</span>
                                        </div>
                                        <input
                                            type="range"
                                            min="0"
                                            max="100"
                                            value={intensity}
                                            onChange={(e) => setIntensity(parseInt(e.target.value))}
                                            className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-cyan-400"
                                        />
                                    </div>
                                </div>

                                {/* Toggles */}
                                <div className="space-y-3">
                                    <h3 className="text-sm font-medium text-white/60 uppercase tracking-wider">Graphics & Performance</h3>

                                    <label className="flex items-center justify-between p-3 rounded-xl bg-white/[0.03] border border-white/[0.05] cursor-pointer hover:bg-white/[0.05] transition-colors">
                                        <span className="text-white">Enable 4D/5D Noise</span>
                                        <input
                                            type="checkbox"
                                            checked={enableNoise}
                                            onChange={(e) => setEnableNoise(e.target.checked)}
                                            className="w-4 h-4 rounded border-gray-600 bg-transparent text-cyan-500 focus:ring-cyan-500 focus:ring-offset-0"
                                        />
                                    </label>

                                    <label className="flex items-center justify-between p-3 rounded-xl bg-white/[0.03] border border-white/[0.05] cursor-pointer hover:bg-white/[0.05] transition-colors">
                                        <span className="text-white">High Quality 3D</span>
                                        <input
                                            type="checkbox"
                                            checked={enable3D}
                                            onChange={(e) => setEnable3D(e.target.checked)}
                                            className="w-4 h-4 rounded border-gray-600 bg-transparent text-cyan-500 focus:ring-cyan-500 focus:ring-offset-0"
                                        />
                                    </label>
                                </div>
                            </div>

                            <div className="mt-8">
                                <div className="text-[10px] text-center text-white/20 font-mono">
                                    CULTURE MINDS 360 v1.0.4 • BUILD 2024.10.24
                                </div>
                            </div>
                        </LiquidGlassCard>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
