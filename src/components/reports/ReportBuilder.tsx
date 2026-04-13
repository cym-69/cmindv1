/**
 * ReportBuilder - Drag-and-drop custom report builder
 * Allows users to create reports with configurable widgets
 */

'use client';

import { useState } from 'react';
import { motion, AnimatePresence, Reorder } from 'framer-motion';
import { useReportStore, ReportWidget } from '@/stores/reportStore';

// Widget icons
const widgetIcons: Record<string, string> = {
    'voice-leaderboard': '👥',
    'voice-network': '🕸️',
    'audience-overlap': '⭕',
    'trending-topics': '📈',
    'topic-heatmap': '🗺️',
    'controversy-index': '🔥',
    'sentiment-chart': '📊',
    'sentiment-breakdown': '🥧',
    'emotion-wheel': '🎡',
    'engagement-metrics': '📐',
    'platform-comparison': '⚖️',
    'velocity-chart': '⚡',
    'prediction-forecast': '🔮',
    'narrative-flow': '📜',
    'kpi-summary': '🎯'
};

const categoryColors: Record<string, string> = {
    voices: 'from-violet-500/20 to-purple-500/20 border-violet-500/30',
    topics: 'from-blue-500/20 to-cyan-500/20 border-blue-500/30',
    sentiment: 'from-green-500/20 to-emerald-500/20 border-green-500/30',
    engagement: 'from-orange-500/20 to-yellow-500/20 border-orange-500/30',
    trends: 'from-pink-500/20 to-rose-500/20 border-pink-500/30'
};

interface WidgetCardProps {
    widget: ReportWidget;
    isSelected: boolean;
    onToggle: () => void;
}

function WidgetCard({ widget, isSelected, onToggle }: WidgetCardProps) {
    return (
        <motion.button
            onClick={onToggle}
            className={`relative p-4 rounded-xl border text-left transition-all ${isSelected
                    ? `bg-gradient-to-br ${categoryColors[widget.category]} ring-2 ring-blue-500/50`
                    : 'bg-white/[0.02] border-white/10 hover:bg-white/[0.05]'
                }`}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
        >
            {isSelected && (
                <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-blue-500 flex items-center justify-center">
                    <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                </div>
            )}
            <div className="text-2xl mb-2">{widgetIcons[widget.id] || '📊'}</div>
            <h4 className="font-medium text-white text-sm mb-1">{widget.name}</h4>
            <p className="text-xs text-white/50 line-clamp-2">{widget.description}</p>
        </motion.button>
    );
}

interface DraggableWidgetProps {
    widgetId: string;
    widget: ReportWidget | undefined;
    onRemove: () => void;
}

function DraggableWidget({ widgetId, widget, onRemove }: DraggableWidgetProps) {
    if (!widget) return null;

    return (
        <motion.div
            layout
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className={`p-3 rounded-lg border bg-gradient-to-br ${categoryColors[widget.category]} cursor-grab active:cursor-grabbing flex items-center gap-3 group`}
        >
            <div className="text-xl">{widgetIcons[widgetId] || '📊'}</div>
            <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">{widget.name}</p>
                <p className="text-xs text-white/50 capitalize">{widget.category}</p>
            </div>
            <button
                onClick={onRemove}
                className="opacity-0 group-hover:opacity-100 p-1 text-white/50 hover:text-red-400 transition-all"
            >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
            </button>
        </motion.div>
    );
}

export function ReportBuilder() {
    const {
        availableWidgets,
        builderWidgets,
        builderName,
        builderDateRange,
        builderScheduled,
        builderFrequency,
        addWidgetToBuilder,
        removeWidgetFromBuilder,
        setBuilderName,
        setBuilderDateRange,
        setBuilderScheduled,
        setBuilderFrequency,
        resetBuilder,
        saveBuilderAsReport
    } = useReportStore();

    const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
    const [isSaving, setIsSaving] = useState(false);

    const categories = Array.from(new Set(availableWidgets.map(w => w.category)));

    const filteredWidgets = selectedCategory
        ? availableWidgets.filter(w => w.category === selectedCategory)
        : availableWidgets;

    const handleSave = () => {
        setIsSaving(true);
        saveBuilderAsReport();
        setTimeout(() => {
            setIsSaving(false);
            resetBuilder();
        }, 1000);
    };

    // Format date for input
    const formatDateForInput = (date: Date) => {
        return date.toISOString().split('T')[0];
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h3 className="text-lg font-bold text-white">Report Builder</h3>
                    <p className="text-xs text-white/40">Drag and drop widgets to create your report</p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={resetBuilder}
                        className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-sm text-white/70 transition-colors"
                    >
                        Reset
                    </button>
                    <button
                        onClick={handleSave}
                        disabled={builderWidgets.length === 0 || !builderName.trim() || isSaving}
                        className="px-4 py-2 bg-blue-500 hover:bg-blue-400 disabled:bg-blue-500/50 disabled:cursor-not-allowed rounded-lg text-sm font-medium text-white transition-colors flex items-center gap-2"
                    >
                        {isSaving ? (
                            <>
                                <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                </svg>
                                <span>Saving...</span>
                            </>
                        ) : (
                            <>
                                <span>💾</span>
                                <span>Save Report</span>
                            </>
                        )}
                    </button>
                </div>
            </div>

            {/* Report config */}
            <div className="grid md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm text-white/60 mb-2">Report Name</label>
                    <input
                        type="text"
                        value={builderName}
                        onChange={(e) => setBuilderName(e.target.value)}
                        placeholder="My Custom Report"
                        className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/30 focus:outline-none focus:border-blue-500/50"
                    />
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm text-white/60 mb-2">Start Date</label>
                        <input
                            type="date"
                            value={formatDateForInput(builderDateRange.start)}
                            onChange={(e) => setBuilderDateRange({ ...builderDateRange, start: new Date(e.target.value) })}
                            className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-blue-500/50"
                        />
                    </div>
                    <div>
                        <label className="block text-sm text-white/60 mb-2">End Date</label>
                        <input
                            type="date"
                            value={formatDateForInput(builderDateRange.end)}
                            onChange={(e) => setBuilderDateRange({ ...builderDateRange, end: new Date(e.target.value) })}
                            className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-blue-500/50"
                        />
                    </div>
                </div>
            </div>

            {/* Schedule toggle */}
            <div className="flex items-center gap-4 p-4 bg-white/[0.02] border border-white/10 rounded-xl">
                <label className="flex items-center gap-3 cursor-pointer">
                    <button
                        onClick={() => setBuilderScheduled(!builderScheduled)}
                        className={`relative w-10 h-5 rounded-full transition-colors ${builderScheduled ? 'bg-blue-500' : 'bg-white/20'
                            }`}
                    >
                        <motion.div
                            className="absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-sm"
                            animate={{ left: builderScheduled ? 'calc(100% - 18px)' : '2px' }}
                            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                        />
                    </button>
                    <span className="text-sm text-white">Schedule this report</span>
                </label>
                {builderScheduled && (
                    <select
                        value={builderFrequency}
                        onChange={(e) => setBuilderFrequency(e.target.value as 'daily' | 'weekly' | 'monthly')}
                        className="px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-blue-500/50"
                    >
                        <option value="daily">Daily</option>
                        <option value="weekly">Weekly</option>
                        <option value="monthly">Monthly</option>
                    </select>
                )}
            </div>

            {/* Two-column layout */}
            <div className="grid lg:grid-cols-2 gap-6">
                {/* Widget picker */}
                <div>
                    <h4 className="text-sm font-semibold text-white/70 mb-3">Available Widgets</h4>

                    {/* Category filter */}
                    <div className="flex gap-1 p-1 bg-white/5 rounded-lg mb-4 flex-wrap">
                        <button
                            onClick={() => setSelectedCategory(null)}
                            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${selectedCategory === null ? 'bg-white/10 text-white' : 'text-white/50 hover:text-white/70'
                                }`}
                        >
                            All
                        </button>
                        {categories.map((cat) => (
                            <button
                                key={cat}
                                onClick={() => setSelectedCategory(cat)}
                                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all capitalize ${selectedCategory === cat ? 'bg-white/10 text-white' : 'text-white/50 hover:text-white/70'
                                    }`}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>

                    {/* Widgets grid */}
                    <div className="grid grid-cols-2 gap-3 max-h-[400px] overflow-y-auto pr-1 custom-scrollbar">
                        {filteredWidgets.map((widget) => (
                            <WidgetCard
                                key={widget.id}
                                widget={widget}
                                isSelected={builderWidgets.includes(widget.id)}
                                onToggle={() =>
                                    builderWidgets.includes(widget.id)
                                        ? removeWidgetFromBuilder(widget.id)
                                        : addWidgetToBuilder(widget.id)
                                }
                            />
                        ))}
                    </div>
                </div>

                {/* Selected widgets */}
                <div>
                    <h4 className="text-sm font-semibold text-white/70 mb-3">
                        Report Layout ({builderWidgets.length} widgets)
                    </h4>

                    <div className="p-4 bg-white/[0.02] border border-white/10 rounded-xl min-h-[400px]">
                        {builderWidgets.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-[300px] text-center">
                                <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center text-3xl mb-4">
                                    📋
                                </div>
                                <p className="text-white/50 text-sm">No widgets added yet</p>
                                <p className="text-white/30 text-xs mt-1">Click widgets on the left to add them</p>
                            </div>
                        ) : (
                            <Reorder.Group
                                axis="y"
                                values={builderWidgets}
                                onReorder={(newOrder) => {
                                    // Update order in store - simplified version
                                    newOrder.forEach((id, index) => {
                                        // This would normally call reorderBuilderWidgets
                                    });
                                }}
                                className="space-y-2"
                            >
                                <AnimatePresence>
                                    {builderWidgets.map((widgetId) => (
                                        <Reorder.Item key={widgetId} value={widgetId}>
                                            <DraggableWidget
                                                widgetId={widgetId}
                                                widget={availableWidgets.find(w => w.id === widgetId)}
                                                onRemove={() => removeWidgetFromBuilder(widgetId)}
                                            />
                                        </Reorder.Item>
                                    ))}
                                </AnimatePresence>
                            </Reorder.Group>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ReportBuilder;
