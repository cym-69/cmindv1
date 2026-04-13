/**
 * Alerts Page - Full-page alert management dashboard
 * Combines AlertCenter, CrisisMonitor, and AlertRules
 */

'use client';

import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { MainNavigation } from '@/components/layout/MainNavigation';
import { AlertCenter } from '@/components/alerts/AlertCenter';
import { CrisisMonitor } from '@/components/alerts/CrisisMonitor';
import { AlertRules } from '@/components/alerts/AlertRules';
import { useAlertStore } from '@/stores/alertStore';
import { PageHeader } from '@/components/ui/PremiumComponents';

export default function AlertsPage() {
    const { loadAlerts, unreadCount, criticalCount } = useAlertStore();

    useEffect(() => {
        loadAlerts();
    }, [loadAlerts]);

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
                    title="Alert Center"
                    description="Monitor real-time alerts, manage crisis events, and configure notification rules"
                />

                {/* Stats overview */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8"
                >
                    <div className="p-4 bg-white/[0.03] border border-white/10 rounded-xl">
                        <p className="text-xs text-white/40 uppercase tracking-wider mb-1">Unread Alerts</p>
                        <p className="text-2xl font-bold text-white">{unreadCount}</p>
                    </div>
                    <div className="p-4 bg-red-500/5 border border-red-500/20 rounded-xl">
                        <p className="text-xs text-red-400/60 uppercase tracking-wider mb-1">Critical</p>
                        <p className="text-2xl font-bold text-red-400">{criticalCount}</p>
                    </div>
                    <div className="p-4 bg-white/[0.03] border border-white/10 rounded-xl">
                        <p className="text-xs text-white/40 uppercase tracking-wider mb-1">Active Rules</p>
                        <p className="text-2xl font-bold text-white">3</p>
                    </div>
                    <div className="p-4 bg-white/[0.03] border border-white/10 rounded-xl">
                        <p className="text-xs text-white/40 uppercase tracking-wider mb-1">Today&apos;s Alerts</p>
                        <p className="text-2xl font-bold text-white">12</p>
                    </div>
                </motion.div>

                {/* Main grid layout */}
                <div className="grid lg:grid-cols-5 gap-6">
                    {/* Left column - Alert feed */}
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 }}
                        className="lg:col-span-2"
                    >
                        <div className="p-6 bg-white/[0.02] border border-white/10 rounded-2xl">
                            <AlertCenter variant="page" />
                        </div>
                    </motion.div>

                    {/* Right column - Crisis monitor & Rules */}
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.3 }}
                        className="lg:col-span-3 space-y-6"
                    >
                        {/* Crisis Monitor */}
                        <div className="p-6 bg-white/[0.02] border border-white/10 rounded-2xl">
                            <CrisisMonitor />
                        </div>

                        {/* Alert Rules */}
                        <div className="p-6 bg-white/[0.02] border border-white/10 rounded-2xl">
                            <AlertRules />
                        </div>
                    </motion.div>
                </div>

                {/* Notification preferences hint */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="mt-8 p-4 bg-blue-500/5 border border-blue-500/20 rounded-xl flex items-center justify-between"
                >
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center text-xl">
                            🔔
                        </div>
                        <div>
                            <p className="text-sm font-medium text-white">Email notifications enabled</p>
                            <p className="text-xs text-white/40">You&apos;ll receive email alerts for critical and high-severity events</p>
                        </div>
                    </div>
                    <button className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-sm text-white/70 transition-colors">
                        Manage Preferences
                    </button>
                </motion.div>
            </main>
        </div>
    );
}
