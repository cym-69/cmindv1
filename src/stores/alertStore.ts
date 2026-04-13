/**
 * Alert Store - Zustand store for alert management
 * Handles real-time alerts, notifications, and crisis monitoring
 */

import { create } from 'zustand';
import { Alert, mockDataService } from '@/services/MockDataService';

interface AlertRule {
    id: string;
    name: string;
    enabled: boolean;
    conditions: {
        metric: 'sentiment' | 'velocity' | 'mentions' | 'engagement';
        operator: 'gt' | 'lt' | 'eq' | 'change_gt' | 'change_lt';
        value: number;
    }[];
    severity: Alert['severity'];
    entityType?: 'voice' | 'topic' | 'narrative';
    entityIds?: string[];
    notifyEmail: boolean;
    notifyPush: boolean;
}

interface AlertState {
    // Alert data
    alerts: Alert[];
    unreadCount: number;
    criticalCount: number;

    // Alert rules
    rules: AlertRule[];

    // UI state
    isAlertPanelOpen: boolean;
    selectedAlert: Alert | null;
    filter: 'all' | 'unread' | 'critical' | 'dismissed';

    // Actions
    loadAlerts: () => void;
    markAsRead: (id: string) => void;
    markAllAsRead: () => void;
    dismissAlert: (id: string) => void;
    selectAlert: (alert: Alert | null) => void;
    toggleAlertPanel: () => void;
    setFilter: (filter: AlertState['filter']) => void;

    // Rule management
    addRule: (rule: Omit<AlertRule, 'id'>) => void;
    updateRule: (id: string, updates: Partial<AlertRule>) => void;
    deleteRule: (id: string) => void;
    toggleRuleEnabled: (id: string) => void;

    // Computed
    getFilteredAlerts: () => Alert[];
}

export const useAlertStore = create<AlertState>((set, get) => ({
    // Initial state
    alerts: [],
    unreadCount: 0,
    criticalCount: 0,
    rules: [
        {
            id: 'rule-default-1',
            name: 'Critical Sentiment Drop',
            enabled: true,
            conditions: [
                { metric: 'sentiment', operator: 'change_lt', value: -0.3 }
            ],
            severity: 'critical',
            notifyEmail: true,
            notifyPush: true
        },
        {
            id: 'rule-default-2',
            name: 'Trending Topic Alert',
            enabled: true,
            conditions: [
                { metric: 'velocity', operator: 'gt', value: 0.5 }
            ],
            severity: 'medium',
            entityType: 'topic',
            notifyEmail: false,
            notifyPush: true
        },
        {
            id: 'rule-default-3',
            name: 'Mention Spike',
            enabled: true,
            conditions: [
                { metric: 'mentions', operator: 'change_gt', value: 50 }
            ],
            severity: 'high',
            notifyEmail: true,
            notifyPush: true
        }
    ],
    isAlertPanelOpen: false,
    selectedAlert: null,
    filter: 'all',

    // Actions
    loadAlerts: () => {
        const alerts = mockDataService.getAlerts();
        set({
            alerts,
            unreadCount: alerts.filter(a => !a.read && !a.dismissed).length,
            criticalCount: alerts.filter(a => a.severity === 'critical' && !a.dismissed).length
        });
    },

    markAsRead: (id) => {
        set((state) => {
            const alerts = state.alerts.map(a =>
                a.id === id ? { ...a, read: true } : a
            );
            return {
                alerts,
                unreadCount: alerts.filter(a => !a.read && !a.dismissed).length
            };
        });
        mockDataService.markAlertRead(id);
    },

    markAllAsRead: () => {
        set((state) => {
            const alerts = state.alerts.map(a => ({ ...a, read: true }));
            return { alerts, unreadCount: 0 };
        });
    },

    dismissAlert: (id) => {
        set((state) => {
            const alerts = state.alerts.map(a =>
                a.id === id ? { ...a, dismissed: true } : a
            );
            return {
                alerts,
                unreadCount: alerts.filter(a => !a.read && !a.dismissed).length,
                criticalCount: alerts.filter(a => a.severity === 'critical' && !a.dismissed).length
            };
        });
        mockDataService.dismissAlert(id);
    },

    selectAlert: (alert) => set({ selectedAlert: alert }),

    toggleAlertPanel: () => set((state) => ({ isAlertPanelOpen: !state.isAlertPanelOpen })),

    setFilter: (filter) => set({ filter }),

    // Rule management
    addRule: (ruleData) => {
        const rule: AlertRule = {
            ...ruleData,
            id: `rule-${Date.now()}`
        };
        set((state) => ({ rules: [...state.rules, rule] }));
    },

    updateRule: (id, updates) => {
        set((state) => ({
            rules: state.rules.map(r => r.id === id ? { ...r, ...updates } : r)
        }));
    },

    deleteRule: (id) => {
        set((state) => ({
            rules: state.rules.filter(r => r.id !== id)
        }));
    },

    toggleRuleEnabled: (id) => {
        set((state) => ({
            rules: state.rules.map(r =>
                r.id === id ? { ...r, enabled: !r.enabled } : r
            )
        }));
    },

    // Computed
    getFilteredAlerts: () => {
        const { alerts, filter } = get();
        switch (filter) {
            case 'unread':
                return alerts.filter(a => !a.read && !a.dismissed);
            case 'critical':
                return alerts.filter(a => a.severity === 'critical' && !a.dismissed);
            case 'dismissed':
                return alerts.filter(a => a.dismissed);
            default:
                return alerts.filter(a => !a.dismissed);
        }
    }
}));

export default useAlertStore;
