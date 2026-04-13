/**
 * Reports Page - Full-page report management dashboard
 * Combines ReportBuilder, ReportPreview, and saved reports
 */

'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MainNavigation } from '@/components/layout/MainNavigation';
import { ReportBuilder } from '@/components/reports/ReportBuilder';
import { ReportPreview } from '@/components/reports/ReportPreview';
import { useReportStore, Report } from '@/stores/reportStore';
import { PageHeader } from '@/components/ui/PremiumComponents';

function ReportCard({ report, onSelect, onDelete, onDuplicate }: {
    report: Report;
    onSelect: () => void;
    onDelete: () => void;
    onDuplicate: () => void;
}) {
    const formatDate = (date: Date) => {
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    };

    return (
        <motion.div
            layout
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="p-4 bg-white/[0.03] border border-white/10 rounded-xl hover:bg-white/[0.05] transition-all group cursor-pointer"
            onClick={onSelect}
        >
            <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                    <span className="text-xl">📊</span>
                    <div>
                        <h4 className="font-semibold text-white">{report.name}</h4>
                        <p className="text-xs text-white/40">
                            {formatDate(report.dateRange.start)} – {formatDate(report.dateRange.end)}
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                        onClick={(e) => { e.stopPropagation(); onDuplicate(); }}
                        className="p-1.5 text-white/40 hover:text-white transition-colors"
                        title="Duplicate"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                    </button>
                    <button
                        onClick={(e) => { e.stopPropagation(); onDelete(); }}
                        className="p-1.5 text-white/40 hover:text-red-400 transition-colors"
                        title="Delete"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                    </button>
                </div>
            </div>

            {/* Widgets preview */}
            <div className="flex flex-wrap gap-1 mb-3">
                {report.widgets.slice(0, 4).map((widget) => (
                    <span key={widget} className="px-2 py-0.5 bg-white/5 rounded text-[10px] text-white/50">
                        {widget.replace(/-/g, ' ')}
                    </span>
                ))}
                {report.widgets.length > 4 && (
                    <span className="px-2 py-0.5 bg-white/5 rounded text-[10px] text-white/50">
                        +{report.widgets.length - 4} more
                    </span>
                )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between text-xs text-white/40">
                {report.scheduled && (
                    <span className="flex items-center gap-1">
                        <span>🔄</span>
                        <span className="capitalize">{report.scheduleFrequency}</span>
                    </span>
                )}
                {report.lastRun && (
                    <span>Last run: {formatDate(report.lastRun)}</span>
                )}
            </div>
        </motion.div>
    );
}

export default function ReportsPage() {
    const { reports, loadReports, selectReport, deleteReport, duplicateReport, exportReport, exportQueue, clearCompletedExports } = useReportStore();
    const [activeTab, setActiveTab] = useState<'builder' | 'saved'>('builder');
    const [selectedReportId, setSelectedReportId] = useState<string | null>(null);

    useEffect(() => {
        loadReports();
    }, [loadReports]);

    const completedExports = exportQueue.filter(e => e.status === 'completed');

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
                    title="Reports"
                    description="Create custom reports, schedule automated exports, and track your analytics"
                />

                {/* Stats overview */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8"
                >
                    <div className="p-4 bg-white/[0.03] border border-white/10 rounded-xl">
                        <p className="text-xs text-white/40 uppercase tracking-wider mb-1">Saved Reports</p>
                        <p className="text-2xl font-bold text-white">{reports.length}</p>
                    </div>
                    <div className="p-4 bg-white/[0.03] border border-white/10 rounded-xl">
                        <p className="text-xs text-white/40 uppercase tracking-wider mb-1">Scheduled</p>
                        <p className="text-2xl font-bold text-white">{reports.filter(r => r.scheduled).length}</p>
                    </div>
                    <div className="p-4 bg-white/[0.03] border border-white/10 rounded-xl">
                        <p className="text-xs text-white/40 uppercase tracking-wider mb-1">This Week</p>
                        <p className="text-2xl font-bold text-white">8</p>
                    </div>
                    <div className="p-4 bg-white/[0.03] border border-white/10 rounded-xl">
                        <p className="text-xs text-white/40 uppercase tracking-wider mb-1">Exports</p>
                        <p className="text-2xl font-bold text-white">{completedExports.length}</p>
                    </div>
                </motion.div>

                {/* Tabs */}
                <div className="flex gap-1 p-1 bg-white/5 rounded-lg mb-6 w-fit">
                    <button
                        onClick={() => setActiveTab('builder')}
                        className={`px-6 py-2 text-sm font-medium rounded-md transition-all ${activeTab === 'builder' ? 'bg-white/10 text-white' : 'text-white/50 hover:text-white/70'
                            }`}
                    >
                        📊 Report Builder
                    </button>
                    <button
                        onClick={() => setActiveTab('saved')}
                        className={`px-6 py-2 text-sm font-medium rounded-md transition-all ${activeTab === 'saved' ? 'bg-white/10 text-white' : 'text-white/50 hover:text-white/70'
                            }`}
                    >
                        📁 Saved Reports ({reports.length})
                    </button>
                </div>

                {/* Content */}
                <AnimatePresence mode="wait">
                    {activeTab === 'builder' ? (
                        <motion.div
                            key="builder"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 20 }}
                            className="grid lg:grid-cols-2 gap-6"
                        >
                            <div className="p-6 bg-white/[0.02] border border-white/10 rounded-2xl">
                                <ReportBuilder />
                            </div>
                            <div className="p-6 bg-white/[0.02] border border-white/10 rounded-2xl">
                                <ReportPreview />
                            </div>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="saved"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                        >
                            {reports.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-16 text-center bg-white/[0.02] border border-white/10 rounded-2xl">
                                    <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center text-4xl mb-4">
                                        📄
                                    </div>
                                    <p className="text-white/70 font-medium">No saved reports yet</p>
                                    <p className="text-white/40 text-sm mt-1">Create your first report using the Report Builder</p>
                                    <button
                                        onClick={() => setActiveTab('builder')}
                                        className="mt-4 px-4 py-2 bg-blue-500 hover:bg-blue-400 rounded-lg text-sm font-medium text-white transition-colors"
                                    >
                                        Create Report
                                    </button>
                                </div>
                            ) : (
                                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    <AnimatePresence>
                                        {reports.map((report) => (
                                            <ReportCard
                                                key={report.id}
                                                report={report}
                                                onSelect={() => {
                                                    selectReport(report);
                                                    setSelectedReportId(report.id);
                                                    setActiveTab('builder');
                                                }}
                                                onDelete={() => deleteReport(report.id)}
                                                onDuplicate={() => duplicateReport(report.id)}
                                            />
                                        ))}
                                    </AnimatePresence>
                                </div>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Completed exports */}
                {completedExports.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-8 p-4 bg-green-500/5 border border-green-500/20 rounded-xl"
                    >
                        <div className="flex items-center justify-between mb-3">
                            <h4 className="text-sm font-semibold text-green-400">✓ Ready for Download</h4>
                            <button
                                onClick={clearCompletedExports}
                                className="text-xs text-white/50 hover:text-white transition-colors"
                            >
                                Clear all
                            </button>
                        </div>
                        <div className="space-y-2">
                            {completedExports.map((exp) => (
                                <div key={exp.id} className="flex items-center justify-between p-2 bg-white/5 rounded-lg">
                                    <div className="flex items-center gap-2">
                                        <span>📄</span>
                                        <span className="text-sm text-white">{exp.reportName}</span>
                                        <span className="text-xs text-white/40 uppercase">{exp.format}</span>
                                    </div>
                                    <a
                                        href={exp.downloadUrl}
                                        className="px-3 py-1 bg-green-500/20 hover:bg-green-500/30 rounded text-xs text-green-400 transition-colors"
                                    >
                                        Download
                                    </a>
                                </div>
                            ))}
                        </div>
                    </motion.div>
                )}
            </main>
        </div>
    );
}
