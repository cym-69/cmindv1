/**
 * Team Page - Team collaboration hub
 * Shows TeamWorkspace and collaboration features
 */

'use client';

import { motion } from 'framer-motion';
import { MainNavigation } from '@/components/layout/MainNavigation';
import { TeamWorkspace } from '@/components/team/TeamWorkspace';
import { PageHeader } from '@/components/ui/PremiumComponents';

export default function TeamPage() {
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
                    title="Team"
                    description="Collaborate with your team, share insights, and coordinate on monitoring activities"
                />

                {/* Quick stats */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8"
                >
                    <div className="p-4 bg-white/[0.03] border border-white/10 rounded-xl">
                        <p className="text-xs text-white/40 uppercase tracking-wider mb-1">Team Size</p>
                        <p className="text-2xl font-bold text-white">5</p>
                    </div>
                    <div className="p-4 bg-green-500/5 border border-green-500/20 rounded-xl">
                        <p className="text-xs text-green-400/60 uppercase tracking-wider mb-1">Online Now</p>
                        <p className="text-2xl font-bold text-green-400">3</p>
                    </div>
                    <div className="p-4 bg-white/[0.03] border border-white/10 rounded-xl">
                        <p className="text-xs text-white/40 uppercase tracking-wider mb-1">Shared Items</p>
                        <p className="text-2xl font-bold text-white">12</p>
                    </div>
                    <div className="p-4 bg-white/[0.03] border border-white/10 rounded-xl">
                        <p className="text-xs text-white/40 uppercase tracking-wider mb-1">This Week</p>
                        <p className="text-2xl font-bold text-white">47</p>
                        <p className="text-[10px] text-white/30">activities</p>
                    </div>
                </motion.div>

                {/* Team workspace */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="p-6 bg-white/[0.02] border border-white/10 rounded-2xl"
                >
                    <TeamWorkspace />
                </motion.div>

                {/* Collaboration tip */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="mt-8 p-4 bg-gradient-to-r from-violet-500/5 to-blue-500/5 border border-violet-500/20 rounded-xl flex items-center justify-between"
                >
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-violet-500/10 flex items-center justify-center">
                            <span className="text-xl">💡</span>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-white">Pro Tip: Real-time Collaboration</p>
                            <p className="text-xs text-white/40">Share dashboards and reports directly with team members for instant feedback</p>
                        </div>
                    </div>
                    <button className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-sm text-white/70 transition-colors">
                        Learn More
                    </button>
                </motion.div>
            </main>
        </div>
    );
}
