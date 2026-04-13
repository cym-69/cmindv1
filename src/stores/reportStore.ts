/**
 * Report Store - Zustand store for report management
 * Handles report configuration, scheduling, and export queue
 */

import { create } from 'zustand';
import { Report, mockDataService } from '@/services/MockDataService';

// Re-export Report type for other modules
export type { Report };

export interface ReportWidget {
    id: string;
    type: 'chart' | 'table' | 'metric' | 'map' | 'timeline';
    name: string;
    description: string;
    category: 'voices' | 'topics' | 'sentiment' | 'engagement' | 'trends';
    config?: Record<string, unknown>;
}

interface ExportJob {
    id: string;
    reportId: string;
    reportName: string;
    status: 'pending' | 'processing' | 'completed' | 'failed';
    format: 'pdf' | 'csv' | 'xlsx';
    progress: number;
    createdAt: Date;
    completedAt?: Date;
    downloadUrl?: string;
    error?: string;
}

interface ReportState {
    // Report data
    reports: Report[];
    selectedReport: Report | null;

    // Report builder state
    builderWidgets: string[];
    builderDateRange: { start: Date; end: Date };
    builderName: string;
    builderScheduled: boolean;
    builderFrequency: 'daily' | 'weekly' | 'monthly';

    // Available widgets
    availableWidgets: ReportWidget[];

    // Export queue
    exportQueue: ExportJob[];

    // Actions
    loadReports: () => void;
    selectReport: (report: Report | null) => void;
    createReport: (report: Omit<Report, 'id' | 'createdAt'>) => void;
    updateReport: (id: string, updates: Partial<Report>) => void;
    deleteReport: (id: string) => void;
    duplicateReport: (id: string) => void;

    // Builder actions
    addWidgetToBuilder: (widgetId: string) => void;
    removeWidgetFromBuilder: (widgetId: string) => void;
    reorderBuilderWidgets: (fromIndex: number, toIndex: number) => void;
    setBuilderDateRange: (range: { start: Date; end: Date }) => void;
    setBuilderName: (name: string) => void;
    setBuilderScheduled: (scheduled: boolean) => void;
    setBuilderFrequency: (frequency: 'daily' | 'weekly' | 'monthly') => void;
    resetBuilder: () => void;
    saveBuilderAsReport: () => void;

    // Export actions
    exportReport: (reportId: string, format: ExportJob['format']) => void;
    cancelExport: (jobId: string) => void;
    clearCompletedExports: () => void;
}

// Available widget definitions
const availableWidgets: ReportWidget[] = [
    { id: 'voice-leaderboard', type: 'table', name: 'Voice Leaderboard', description: 'Top voices by reach and engagement', category: 'voices' },
    { id: 'voice-network', type: 'chart', name: 'Voice Network Graph', description: 'Relationship map between voices', category: 'voices' },
    { id: 'audience-overlap', type: 'chart', name: 'Audience Overlap', description: 'Venn diagram of audience intersection', category: 'voices' },
    { id: 'trending-topics', type: 'table', name: 'Trending Topics', description: 'Current trending topics by velocity', category: 'topics' },
    { id: 'topic-heatmap', type: 'map', name: 'Topic Heat Map', description: 'Geographic distribution of topic mentions', category: 'topics' },
    { id: 'controversy-index', type: 'metric', name: 'Controversy Index', description: 'Overall controversy score breakdown', category: 'topics' },
    { id: 'sentiment-chart', type: 'chart', name: 'Sentiment Over Time', description: 'Sentiment trends line chart', category: 'sentiment' },
    { id: 'sentiment-breakdown', type: 'chart', name: 'Sentiment Breakdown', description: 'Sentiment by category pie chart', category: 'sentiment' },
    { id: 'emotion-wheel', type: 'chart', name: 'Emotion Wheel', description: 'Emotion distribution visualization', category: 'sentiment' },
    { id: 'engagement-metrics', type: 'metric', name: 'Engagement KPIs', description: 'Key engagement metrics summary', category: 'engagement' },
    { id: 'platform-comparison', type: 'chart', name: 'Platform Comparison', description: 'Engagement across platforms', category: 'engagement' },
    { id: 'velocity-chart', type: 'chart', name: 'Velocity Trends', description: 'Topic velocity over time', category: 'trends' },
    { id: 'prediction-forecast', type: 'chart', name: 'Trend Forecast', description: 'AI-powered trend predictions', category: 'trends' },
    { id: 'narrative-flow', type: 'timeline', name: 'Narrative Timeline', description: 'Story evolution timeline', category: 'trends' },
    { id: 'kpi-summary', type: 'metric', name: 'Executive KPI Summary', description: 'High-level metrics for executives', category: 'engagement' }
];

export const useReportStore = create<ReportState>((set, get) => ({
    // Initial state
    reports: [],
    selectedReport: null,
    builderWidgets: [],
    builderDateRange: { start: new Date(Date.now() - 7 * 86400000), end: new Date() },
    builderName: 'New Report',
    builderScheduled: false,
    builderFrequency: 'weekly',
    availableWidgets,
    exportQueue: [],

    // Actions
    loadReports: () => {
        set({ reports: mockDataService.getReports() });
    },

    selectReport: (report) => {
        set({ selectedReport: report });
        if (report) {
            set({
                builderWidgets: report.widgets,
                builderDateRange: report.dateRange,
                builderName: report.name,
                builderScheduled: report.scheduled,
                builderFrequency: report.scheduleFrequency || 'weekly'
            });
        }
    },

    createReport: (reportData) => {
        const report: Report = {
            ...reportData,
            id: `report-${Date.now()}`,
            createdAt: new Date()
        };
        set((state) => ({ reports: [...state.reports, report] }));
    },

    updateReport: (id, updates) => {
        set((state) => ({
            reports: state.reports.map(r => r.id === id ? { ...r, ...updates } : r)
        }));
    },

    deleteReport: (id) => {
        set((state) => ({
            reports: state.reports.filter(r => r.id !== id),
            selectedReport: state.selectedReport?.id === id ? null : state.selectedReport
        }));
    },

    duplicateReport: (id) => {
        const report = get().reports.find(r => r.id === id);
        if (report) {
            const duplicate: Report = {
                ...report,
                id: `report-${Date.now()}`,
                name: `${report.name} (Copy)`,
                createdAt: new Date(),
                lastRun: undefined
            };
            set((state) => ({ reports: [...state.reports, duplicate] }));
        }
    },

    // Builder actions
    addWidgetToBuilder: (widgetId) => {
        set((state) => {
            if (state.builderWidgets.includes(widgetId)) return state;
            return { builderWidgets: [...state.builderWidgets, widgetId] };
        });
    },

    removeWidgetFromBuilder: (widgetId) => {
        set((state) => ({
            builderWidgets: state.builderWidgets.filter(w => w !== widgetId)
        }));
    },

    reorderBuilderWidgets: (fromIndex, toIndex) => {
        set((state) => {
            const widgets = [...state.builderWidgets];
            const [removed] = widgets.splice(fromIndex, 1);
            widgets.splice(toIndex, 0, removed);
            return { builderWidgets: widgets };
        });
    },

    setBuilderDateRange: (range) => set({ builderDateRange: range }),
    setBuilderName: (name) => set({ builderName: name }),
    setBuilderScheduled: (scheduled) => set({ builderScheduled: scheduled }),
    setBuilderFrequency: (frequency) => set({ builderFrequency: frequency }),

    resetBuilder: () => {
        set({
            builderWidgets: [],
            builderDateRange: { start: new Date(Date.now() - 7 * 86400000), end: new Date() },
            builderName: 'New Report',
            builderScheduled: false,
            builderFrequency: 'weekly',
            selectedReport: null
        });
    },

    saveBuilderAsReport: () => {
        const state = get();
        const report: Report = {
            id: state.selectedReport?.id || `report-${Date.now()}`,
            name: state.builderName,
            type: state.builderFrequency === 'daily' ? 'daily' : state.builderFrequency === 'monthly' ? 'monthly' : 'weekly',
            widgets: state.builderWidgets,
            dateRange: state.builderDateRange,
            createdAt: state.selectedReport?.createdAt || new Date(),
            scheduled: state.builderScheduled,
            scheduleFrequency: state.builderFrequency
        };

        if (state.selectedReport) {
            get().updateReport(report.id, report);
        } else {
            set((s) => ({ reports: [...s.reports, report] }));
        }
    },

    // Export actions
    exportReport: (reportId, format) => {
        const report = get().reports.find(r => r.id === reportId);
        if (!report) return;

        const job: ExportJob = {
            id: `export-${Date.now()}`,
            reportId,
            reportName: report.name,
            status: 'pending',
            format,
            progress: 0,
            createdAt: new Date()
        };

        set((state) => ({ exportQueue: [...state.exportQueue, job] }));

        // Simulate export progress
        const jobId = job.id;
        let progress = 0;
        const interval = setInterval(() => {
            progress += 20;
            if (progress >= 100) {
                clearInterval(interval);
                set((state) => ({
                    exportQueue: state.exportQueue.map(j =>
                        j.id === jobId
                            ? { ...j, status: 'completed', progress: 100, completedAt: new Date(), downloadUrl: `/exports/${j.reportName.replace(/\s/g, '_')}.${format}` }
                            : j
                    )
                }));
            } else {
                set((state) => ({
                    exportQueue: state.exportQueue.map(j =>
                        j.id === jobId ? { ...j, status: 'processing', progress } : j
                    )
                }));
            }
        }, 500);
    },

    cancelExport: (jobId) => {
        set((state) => ({
            exportQueue: state.exportQueue.filter(j => j.id !== jobId)
        }));
    },

    clearCompletedExports: () => {
        set((state) => ({
            exportQueue: state.exportQueue.filter(j => j.status !== 'completed')
        }));
    }
}));

export default useReportStore;
