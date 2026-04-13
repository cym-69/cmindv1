/**
 * AlertCenter - Main alert management component
 * Displays real-time alerts with filtering, actions, and crisis monitoring
 */

'use client';

import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAlertStore } from '@/stores/alertStore';
import type { Alert } from '@/services/MockDataService';

// Alert type icons and colors
const alertConfig: Record<Alert['type'], { icon: string; color: string; bgColor: string }> = {
    sentiment_spike: { icon: '📉', color: 'text-red-400', bgColor: 'bg-red-500/10' },
    stance_flip: { icon: '🔄', color: 'text-purple-400', bgColor: 'bg-purple-500/10' },
    trending_topic: { icon: '📈', color: 'text-blue-400', bgColor: 'bg-blue-500/10' },
    crisis: { icon: '🚨', color: 'text-red-500', bgColor: 'bg-red-500/20' },
    mention_spike: { icon: '💬', color: 'text-cyan-400', bgColor: 'bg-cyan-500/10' },
    new_narrative: { icon: '📖', color: 'text-green-400', bgColor: 'bg-green-500/10' }
};

const severityConfig: Record<Alert['severity'], { color: string; label: string }> = {
    low: { color: 'text-white/50 bg-white/5 border-white/10', label: 'Low' },
    medium: { color: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30', label: 'Medium' },
    high: { color: 'text-orange-400 bg-orange-500/10 border-orange-500/30', label: 'High' },
    critical: { color: 'text-red-400 bg-red-500/10 border-red-500/30', label: 'Critical' }
};

function formatTimeAgo(date: Date): string {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
}

interface AlertCardProps {
    alert: Alert;
    onRead: () => void;
    onDismiss: () => void;
    onSelect: () => void;
}

function AlertCard({ alert, onRead, onDismiss, onSelect }: AlertCardProps) {
    const config = alertConfig[alert.type];
    const severity = severityConfig[alert.severity];

    return (
        <motion.div
            layout
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, x: -100, scale: 0.9 }}
            transition={{ duration: 0.2 }}
            className={`relative p-4 rounded-xl border backdrop-blur-sm cursor-pointer group ${alert.read ? 'bg-white/[0.02] border-white/5' : 'bg-white/[0.05] border-white/10'
                } hover:bg-white/[0.08] transition-all`}
            onClick={onSelect}
        >
            {/* Unread indicator */}
            {!alert.read && (
                <div className="absolute top-4 right-4 w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
            )}

            <div className="flex items-start gap-3">
                {/* Icon */}
                <div className={`w-10 h-10 rounded-lg ${config.bgColor} flex items-center justify-center text-xl flex-shrink-0`}>
                    {config.icon}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                        <span className={`px-2 py-0.5 text-xs font-medium rounded-full border ${severity.color}`}>
                            {severity.label}
                        </span>
                        <span className="text-xs text-white/40">{formatTimeAgo(alert.timestamp)}</span>
                    </div>
                    <h4 className={`font-semibold text-sm mb-1 ${alert.read ? 'text-white/70' : 'text-white'}`}>
                        {alert.title}
                    </h4>
                    <p className="text-xs text-white/50 line-clamp-2">{alert.description}</p>

                    {/* Metrics if available */}
                    {alert.metrics && (
                        <div className="flex gap-3 mt-2">
                            {Object.entries(alert.metrics).slice(0, 3).map(([key, value]) => (
                                <div key={key} className="text-xs">
                                    <span className="text-white/40">{key.replace(/([A-Z])/g, ' $1').trim()}: </span>
                                    <span className={`font-medium ${typeof value === 'number' && value < 0 ? 'text-red-400' : 'text-white/70'}`}>
                                        {typeof value === 'number' ? (value > 0 ? `+${value}` : value) : value}
                                        {key.toLowerCase().includes('percent') && '%'}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Actions - show on hover */}
            <div className="absolute bottom-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                {!alert.read && (
                    <button
                        onClick={(e) => { e.stopPropagation(); onRead(); }}
                        className="px-2 py-1 text-xs bg-white/10 hover:bg-white/20 rounded-md text-white/70 transition-colors"
                    >
                        Mark Read
                    </button>
                )}
                <button
                    onClick={(e) => { e.stopPropagation(); onDismiss(); }}
                    className="px-2 py-1 text-xs bg-red-500/10 hover:bg-red-500/20 rounded-md text-red-400 transition-colors"
                >
                    Dismiss
                </button>
            </div>
        </motion.div>
    );
}

interface AlertCenterProps {
    variant?: 'panel' | 'page';
    maxAlerts?: number;
}

export function AlertCenter({ variant = 'panel', maxAlerts = 10 }: AlertCenterProps) {
    const {
        loadAlerts,
        getFilteredAlerts,
        unreadCount,
        criticalCount,
        filter,
        setFilter,
        markAsRead,
        markAllAsRead,
        dismissAlert,
        selectAlert
    } = useAlertStore();

    useEffect(() => {
        loadAlerts();
    }, [loadAlerts]);

    const alerts = getFilteredAlerts().slice(0, variant === 'panel' ? maxAlerts : undefined);
    const isLoaded = true;

    const filterTabs = [
        { id: 'all' as const, label: 'All', count: null },
        { id: 'unread' as const, label: 'Unread', count: unreadCount },
        { id: 'critical' as const, label: 'Critical', count: criticalCount }
    ];

    return (
        <div className={`flex flex-col ${variant === 'page' ? 'h-full' : 'max-h-[600px]'}`}>
            {/* Header */}
            <div className="flex items-center justify-between mb-4 flex-shrink-0">
                <div className="flex items-center gap-3">
                    <h3 className="text-lg font-bold text-white">Alert Center</h3>
                    {unreadCount > 0 && (
                        <span className="px-2 py-0.5 bg-blue-500/20 text-blue-400 text-xs font-medium rounded-full">
                            {unreadCount} new
                        </span>
                    )}
                    {criticalCount > 0 && (
                        <span className="px-2 py-0.5 bg-red-500/20 text-red-400 text-xs font-medium rounded-full animate-pulse">
                            {criticalCount} critical
                        </span>
                    )}
                </div>
                {unreadCount > 0 && (
                    <button
                        onClick={markAllAsRead}
                        className="text-xs text-white/50 hover:text-white transition-colors"
                    >
                        Mark all read
                    </button>
                )}
            </div>

            {/* Filter tabs */}
            <div className="flex gap-1 p-1 bg-white/5 rounded-lg mb-4 flex-shrink-0">
                {filterTabs.map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setFilter(tab.id)}
                        className={`flex-1 px-3 py-1.5 text-xs font-medium rounded-md transition-all ${filter === tab.id
                                ? 'bg-white/10 text-white'
                                : 'text-white/50 hover:text-white/70'
                            }`}
                    >
                        {tab.label}
                        {tab.count !== null && tab.count > 0 && (
                            <span className="ml-1 px-1.5 py-0.5 bg-white/10 rounded-full text-[10px]">
                                {tab.count}
                            </span>
                        )}
                    </button>
                ))}
            </div>

            {/* Alerts list */}
            <div className="flex-1 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
                {!isLoaded ? (
                    // Loading skeleton
                    Array.from({ length: 3 }).map((_, i) => (
                        <div key={i} className="p-4 rounded-xl bg-white/[0.02] border border-white/5 animate-pulse">
                            <div className="flex gap-3">
                                <div className="w-10 h-10 rounded-lg bg-white/5" />
                                <div className="flex-1">
                                    <div className="h-4 w-24 bg-white/5 rounded mb-2" />
                                    <div className="h-3 w-full bg-white/5 rounded mb-1" />
                                    <div className="h-3 w-2/3 bg-white/5 rounded" />
                                </div>
                            </div>
                        </div>
                    ))
                ) : alerts.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                        <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center text-3xl mb-4">
                            ✨
                        </div>
                        <p className="text-white/50 text-sm">No alerts to display</p>
                        <p className="text-white/30 text-xs mt-1">
                            {filter === 'unread' ? 'All caught up!' : 'Monitoring for new events...'}
                        </p>
                    </div>
                ) : (
                    <AnimatePresence mode="popLayout">
                        {alerts.map((alert) => (
                            <AlertCard
                                key={alert.id}
                                alert={alert}
                                onRead={() => markAsRead(alert.id)}
                                onDismiss={() => dismissAlert(alert.id)}
                                onSelect={() => selectAlert(alert)}
                            />
                        ))}
                    </AnimatePresence>
                )}
            </div>

            {/* View all link for panel variant */}
            {variant === 'panel' && alerts.length >= maxAlerts && (
                <div className="mt-4 pt-4 border-t border-white/5 flex-shrink-0">
                    <a
                        href="/alerts"
                        className="block w-full py-2 text-center text-sm text-white/50 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
                    >
                        View all alerts →
                    </a>
                </div>
            )}
        </div>
    );
}

export default AlertCenter;
