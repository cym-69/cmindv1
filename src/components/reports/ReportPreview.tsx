/**
 * ReportPreview - PDF-style report preview with export
 * Shows a preview of the generated report
 */

'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useReportStore } from '@/stores/reportStore';

interface ExportButtonProps {
    format: 'pdf' | 'csv' | 'xlsx';
    label: string;
    icon: string;
    reportId: string;
    isExporting: boolean;
    onExport: () => void;
}

function ExportButton({ format, label, icon, isExporting, onExport }: ExportButtonProps) {
    return (
        <button
            onClick={onExport}
            disabled={isExporting}
            className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 disabled:opacity-50 rounded-lg text-sm text-white/70 transition-colors"
        >
            <span>{icon}</span>
            <span>{label}</span>
        </button>
    );
}

// Mock widget preview components
function WidgetPreview({ widgetId }: { widgetId: string }) {
    const mockPreviews: Record<string, React.ReactNode> = {
        'voice-leaderboard': (
            <div className="space-y-2">
                {['Elon Musk', 'Joe Rogan', 'Candace Owens'].map((name, i) => (
                    <div key={i} className="flex items-center justify-between p-2 bg-white/5 rounded">
                        <span className="text-sm">{i + 1}. {name}</span>
                        <span className="text-xs text-white/50">{320000 - i * 80000}K reach</span>
                    </div>
                ))}
            </div>
        ),
        'sentiment-chart': (
            <div className="h-32 flex items-end gap-1">
                {[0.4, 0.6, 0.3, 0.8, 0.5, 0.7, 0.4].map((h, i) => (
                    <div
                        key={i}
                        className="flex-1 bg-gradient-to-t from-green-500 to-emerald-400 rounded-t"
                        style={{ height: `${h * 100}%` }}
                    />
                ))}
            </div>
        ),
        'trending-topics': (
            <div className="space-y-2">
                {['AI Regulation', 'TikTok Ban', 'Immigration'].map((topic, i) => (
                    <div key={i} className="flex items-center gap-2">
                        <span className={`px-1.5 py-0.5 rounded text-[10px] ${i === 0 ? 'bg-red-500/20 text-red-400' : 'bg-white/10 text-white/50'}`}>
                            {i === 0 ? '🔥' : `#${i + 1}`}
                        </span>
                        <span className="text-sm">{topic}</span>
                    </div>
                ))}
            </div>
        ),
        'engagement-metrics': (
            <div className="grid grid-cols-2 gap-2">
                {[
                    { label: 'Impressions', value: '4.2M' },
                    { label: 'Engagement', value: '8.3%' },
                    { label: 'Mentions', value: '125K' },
                    { label: 'Sentiment', value: '+0.2' }
                ].map((m, i) => (
                    <div key={i} className="p-2 bg-white/5 rounded text-center">
                        <p className="text-lg font-bold">{m.value}</p>
                        <p className="text-[10px] text-white/50">{m.label}</p>
                    </div>
                ))}
            </div>
        )
    };

    return mockPreviews[widgetId] || (
        <div className="h-24 bg-white/5 rounded flex items-center justify-center text-white/30">
            [Widget Preview]
        </div>
    );
}

interface ReportPreviewProps {
    reportId?: string;
}

export function ReportPreview({ reportId }: ReportPreviewProps) {
    const { reports, builderWidgets, builderName, builderDateRange, availableWidgets, exportReport, exportQueue } = useReportStore();
    const [selectedFormat, setSelectedFormat] = useState<'pdf' | 'csv' | 'xlsx'>('pdf');

    // Use either a specific report or the builder state
    const report = reportId ? reports.find(r => r.id === reportId) : null;
    const widgets = report?.widgets || builderWidgets;
    const name = report?.name || builderName;
    const dateRange = report?.dateRange || builderDateRange;

    const currentExport = exportQueue.find(e => e.reportId === reportId && e.status !== 'completed');

    const formatDate = (date: Date) => {
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    };

    const handleExport = () => {
        if (reportId) {
            exportReport(reportId, selectedFormat);
        }
    };

    if (widgets.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center text-4xl mb-4">
                    📄
                </div>
                <p className="text-white/50">No report to preview</p>
                <p className="text-white/30 text-sm mt-1">Add widgets to see a preview</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {/* Preview header */}
            <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-white">Report Preview</h3>
                <div className="flex items-center gap-2">
                    {/* Format selector */}
                    <div className="flex gap-1 p-1 bg-white/5 rounded-lg">
                        {(['pdf', 'csv', 'xlsx'] as const).map((fmt) => (
                            <button
                                key={fmt}
                                onClick={() => setSelectedFormat(fmt)}
                                className={`px-3 py-1 text-xs font-medium rounded transition-all uppercase ${selectedFormat === fmt ? 'bg-white/10 text-white' : 'text-white/50 hover:text-white/70'
                                    }`}
                            >
                                {fmt}
                            </button>
                        ))}
                    </div>
                    {reportId && (
                        <ExportButton
                            format={selectedFormat}
                            label={currentExport ? `${currentExport.progress}%` : `Export ${selectedFormat.toUpperCase()}`}
                            icon={currentExport ? '⏳' : '📥'}
                            reportId={reportId}
                            isExporting={!!currentExport}
                            onExport={handleExport}
                        />
                    )}
                </div>
            </div>

            {/* PDF-style preview */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-lg shadow-2xl overflow-hidden"
            >
                {/* Report header */}
                <div className="px-8 py-6 bg-gradient-to-r from-slate-900 to-slate-800 text-white">
                    <div className="flex items-start justify-between">
                        <div>
                            <h1 className="text-2xl font-bold">{name}</h1>
                            <p className="text-white/60 text-sm mt-1">
                                {formatDate(dateRange.start)} – {formatDate(dateRange.end)}
                            </p>
                        </div>
                        <div className="text-right">
                            <p className="text-lg font-bold bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">
                                CULTMINDS
                            </p>
                            <p className="text-xs text-white/40">Intelligence Report</p>
                        </div>
                    </div>
                </div>

                {/* Report body */}
                <div className="p-8 bg-white text-slate-900 space-y-6">
                    {/* Widgets grid */}
                    <div className="grid grid-cols-2 gap-6">
                        {widgets.map((widgetId) => {
                            const widget = availableWidgets.find(w => w.id === widgetId);
                            if (!widget) return null;

                            return (
                                <div key={widgetId} className="border border-slate-200 rounded-lg p-4">
                                    <h3 className="text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2">
                                        <span className="px-1.5 py-0.5 bg-slate-100 rounded text-xs uppercase text-slate-500">
                                            {widget.category}
                                        </span>
                                        {widget.name}
                                    </h3>
                                    <div className="text-slate-600">
                                        <WidgetPreview widgetId={widgetId} />
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Footer */}
                    <div className="pt-6 border-t border-slate-200 flex items-center justify-between text-xs text-slate-400">
                        <p>Generated by CULTMINDS Intelligence Platform</p>
                        <p>{new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
                    </div>
                </div>
            </motion.div>

            {/* Export progress */}
            {currentExport && (
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-xl"
                >
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-blue-400">Exporting {currentExport.format.toUpperCase()}...</span>
                        <span className="text-sm text-blue-400">{currentExport.progress}%</span>
                    </div>
                    <div className="h-2 bg-blue-500/20 rounded-full overflow-hidden">
                        <motion.div
                            className="h-full bg-blue-500 rounded-full"
                            initial={{ width: 0 }}
                            animate={{ width: `${currentExport.progress}%` }}
                        />
                    </div>
                </motion.div>
            )}
        </div>
    );
}

export default ReportPreview;
