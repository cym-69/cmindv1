/**
 * AlertRules - Custom alert rule builder
 * Allows users to create and manage alert conditions
 */

'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAlertStore } from '@/stores/alertStore';

type MetricType = 'sentiment' | 'velocity' | 'mentions' | 'engagement';
type OperatorType = 'gt' | 'lt' | 'eq' | 'change_gt' | 'change_lt';

interface RuleCondition {
    metric: MetricType;
    operator: OperatorType;
    value: number;
}

const metricOptions: { value: MetricType; label: string; unit: string }[] = [
    { value: 'sentiment', label: 'Sentiment', unit: '' },
    { value: 'velocity', label: 'Velocity', unit: '' },
    { value: 'mentions', label: 'Mention Volume', unit: '' },
    { value: 'engagement', label: 'Engagement Rate', unit: '%' }
];

const operatorOptions: { value: OperatorType; label: string }[] = [
    { value: 'gt', label: 'Greater than' },
    { value: 'lt', label: 'Less than' },
    { value: 'eq', label: 'Equals' },
    { value: 'change_gt', label: 'Increases by more than' },
    { value: 'change_lt', label: 'Decreases by more than' }
];

const severityOptions = [
    { value: 'low', label: 'Low', color: 'bg-white/10 border-white/20' },
    { value: 'medium', label: 'Medium', color: 'bg-yellow-500/10 border-yellow-500/30' },
    { value: 'high', label: 'High', color: 'bg-orange-500/10 border-orange-500/30' },
    { value: 'critical', label: 'Critical', color: 'bg-red-500/10 border-red-500/30' }
] as const;

function RuleCard({ rule, onToggle, onDelete }: {
    rule: {
        id: string;
        name: string;
        enabled: boolean;
        conditions: RuleCondition[];
        severity: 'low' | 'medium' | 'high' | 'critical';
        notifyEmail: boolean;
        notifyPush: boolean;
    };
    onToggle: () => void;
    onDelete: () => void;
}) {
    const severityConfig = severityOptions.find(s => s.value === rule.severity);

    return (
        <motion.div
            layout
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, x: -100 }}
            className={`p-4 rounded-xl border backdrop-blur-sm ${rule.enabled ? 'bg-white/[0.03] border-white/10' : 'bg-white/[0.01] border-white/5 opacity-60'
                }`}
        >
            <div className="flex items-start justify-between">
                <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                        <h4 className="font-semibold text-white">{rule.name}</h4>
                        <span className={`px-2 py-0.5 text-xs rounded-full border ${severityConfig?.color}`}>
                            {severityConfig?.label}
                        </span>
                    </div>

                    {/* Conditions */}
                    <div className="space-y-1">
                        {rule.conditions.map((cond, i) => {
                            const metric = metricOptions.find(m => m.value === cond.metric);
                            const operator = operatorOptions.find(o => o.value === cond.operator);
                            return (
                                <p key={i} className="text-sm text-white/60">
                                    <span className="text-blue-400">{metric?.label}</span>
                                    {' '}{operator?.label.toLowerCase()}{' '}
                                    <span className="text-white font-medium">{cond.value}{metric?.unit}</span>
                                </p>
                            );
                        })}
                    </div>

                    {/* Notification badges */}
                    <div className="flex gap-2 mt-3">
                        {rule.notifyEmail && (
                            <span className="px-2 py-0.5 bg-white/5 rounded text-[10px] text-white/50">
                                📧 Email
                            </span>
                        )}
                        {rule.notifyPush && (
                            <span className="px-2 py-0.5 bg-white/5 rounded text-[10px] text-white/50">
                                🔔 Push
                            </span>
                        )}
                    </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2">
                    <button
                        onClick={onToggle}
                        className={`relative w-10 h-5 rounded-full transition-colors ${rule.enabled ? 'bg-blue-500' : 'bg-white/20'
                            }`}
                    >
                        <motion.div
                            className="absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-sm"
                            animate={{ left: rule.enabled ? 'calc(100% - 18px)' : '2px' }}
                            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                        />
                    </button>
                    <button
                        onClick={onDelete}
                        className="p-1 text-white/30 hover:text-red-400 transition-colors"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                    </button>
                </div>
            </div>
        </motion.div>
    );
}

interface NewRuleFormProps {
    onSave: (rule: {
        name: string;
        conditions: RuleCondition[];
        severity: 'low' | 'medium' | 'high' | 'critical';
        notifyEmail: boolean;
        notifyPush: boolean;
        enabled: boolean;
    }) => void;
    onCancel: () => void;
}

function NewRuleForm({ onSave, onCancel }: NewRuleFormProps) {
    const [name, setName] = useState('');
    const [conditions, setConditions] = useState<RuleCondition[]>([
        { metric: 'sentiment', operator: 'change_lt', value: -0.3 }
    ]);
    const [severity, setSeverity] = useState<'low' | 'medium' | 'high' | 'critical'>('medium');
    const [notifyEmail, setNotifyEmail] = useState(true);
    const [notifyPush, setNotifyPush] = useState(true);

    const updateCondition = (index: number, updates: Partial<RuleCondition>) => {
        setConditions(prev => prev.map((c, i) => i === index ? { ...c, ...updates } : c));
    };

    const addCondition = () => {
        setConditions(prev => [...prev, { metric: 'mentions', operator: 'gt', value: 1000 }]);
    };

    const removeCondition = (index: number) => {
        if (conditions.length > 1) {
            setConditions(prev => prev.filter((_, i) => i !== index));
        }
    };

    const handleSubmit = () => {
        if (!name.trim()) return;
        onSave({ name, conditions, severity, notifyEmail, notifyPush, enabled: true });
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-6 bg-white/[0.03] border border-white/10 rounded-xl space-y-6"
        >
            <h3 className="text-lg font-bold text-white">Create Alert Rule</h3>

            {/* Name */}
            <div>
                <label className="block text-sm text-white/60 mb-2">Rule Name</label>
                <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Critical Sentiment Drop"
                    className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/30 focus:outline-none focus:border-blue-500/50"
                />
            </div>

            {/* Conditions */}
            <div>
                <label className="block text-sm text-white/60 mb-2">Conditions</label>
                <div className="space-y-3">
                    {conditions.map((cond, i) => (
                        <div key={i} className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm text-white/50">When</span>
                            <select
                                value={cond.metric}
                                onChange={(e) => updateCondition(i, { metric: e.target.value as MetricType })}
                                className="px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-blue-500/50"
                            >
                                {metricOptions.map(opt => (
                                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                                ))}
                            </select>
                            <select
                                value={cond.operator}
                                onChange={(e) => updateCondition(i, { operator: e.target.value as OperatorType })}
                                className="px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-blue-500/50"
                            >
                                {operatorOptions.map(opt => (
                                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                                ))}
                            </select>
                            <input
                                type="number"
                                value={cond.value}
                                onChange={(e) => updateCondition(i, { value: parseFloat(e.target.value) || 0 })}
                                step={cond.metric === 'sentiment' ? 0.1 : 1}
                                className="w-24 px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-blue-500/50"
                            />
                            {conditions.length > 1 && (
                                <button
                                    onClick={() => removeCondition(i)}
                                    className="p-1 text-red-400/50 hover:text-red-400 transition-colors"
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            )}
                        </div>
                    ))}
                </div>
                <button
                    onClick={addCondition}
                    className="mt-2 text-xs text-blue-400 hover:text-blue-300 transition-colors"
                >
                    + Add Condition
                </button>
            </div>

            {/* Severity */}
            <div>
                <label className="block text-sm text-white/60 mb-2">Severity</label>
                <div className="flex gap-2">
                    {severityOptions.map(opt => (
                        <button
                            key={opt.value}
                            onClick={() => setSeverity(opt.value)}
                            className={`flex-1 px-3 py-2 rounded-lg border text-sm font-medium transition-all ${opt.color} ${severity === opt.value ? 'ring-2 ring-blue-500/50' : ''
                                }`}
                        >
                            {opt.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Notifications */}
            <div>
                <label className="block text-sm text-white/60 mb-2">Notifications</label>
                <div className="flex gap-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                        <input
                            type="checkbox"
                            checked={notifyEmail}
                            onChange={(e) => setNotifyEmail(e.target.checked)}
                            className="w-4 h-4 rounded border-white/20 bg-white/5 text-blue-500 focus:ring-blue-500/50"
                        />
                        <span className="text-sm text-white/70">📧 Email</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                        <input
                            type="checkbox"
                            checked={notifyPush}
                            onChange={(e) => setNotifyPush(e.target.checked)}
                            className="w-4 h-4 rounded border-white/20 bg-white/5 text-blue-500 focus:ring-blue-500/50"
                        />
                        <span className="text-sm text-white/70">🔔 Push</span>
                    </label>
                </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-4 border-t border-white/5">
                <button
                    onClick={onCancel}
                    className="flex-1 px-4 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-sm font-medium text-white/70 transition-colors"
                >
                    Cancel
                </button>
                <button
                    onClick={handleSubmit}
                    disabled={!name.trim()}
                    className="flex-1 px-4 py-2 bg-blue-500 hover:bg-blue-400 disabled:bg-blue-500/50 disabled:cursor-not-allowed rounded-lg text-sm font-medium text-white transition-colors"
                >
                    Create Rule
                </button>
            </div>
        </motion.div>
    );
}

export function AlertRules() {
    const { rules, addRule, toggleRuleEnabled, deleteRule } = useAlertStore();
    const [showNewRuleForm, setShowNewRuleForm] = useState(false);

    return (
        <div className="space-y-4">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h3 className="text-lg font-bold text-white">Alert Rules</h3>
                    <p className="text-xs text-white/40">{rules.length} rules configured</p>
                </div>
                {!showNewRuleForm && (
                    <button
                        onClick={() => setShowNewRuleForm(true)}
                        className="px-4 py-2 bg-blue-500 hover:bg-blue-400 rounded-lg text-sm font-medium text-white transition-colors flex items-center gap-2"
                    >
                        <span>+</span>
                        <span>New Rule</span>
                    </button>
                )}
            </div>

            {/* New rule form */}
            <AnimatePresence>
                {showNewRuleForm && (
                    <NewRuleForm
                        onSave={(rule) => {
                            addRule(rule);
                            setShowNewRuleForm(false);
                        }}
                        onCancel={() => setShowNewRuleForm(false)}
                    />
                )}
            </AnimatePresence>

            {/* Rules list */}
            <AnimatePresence mode="popLayout">
                {rules.map((rule) => (
                    <RuleCard
                        key={rule.id}
                        rule={rule}
                        onToggle={() => toggleRuleEnabled(rule.id)}
                        onDelete={() => deleteRule(rule.id)}
                    />
                ))}
            </AnimatePresence>

            {rules.length === 0 && !showNewRuleForm && (
                <div className="flex flex-col items-center justify-center py-12 text-center bg-white/[0.02] rounded-xl border border-white/5">
                    <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center text-3xl mb-4">
                        ⚙️
                    </div>
                    <p className="text-white/70 font-medium">No Alert Rules</p>
                    <p className="text-white/40 text-sm mt-1">Create rules to get notified of important events</p>
                </div>
            )}
        </div>
    );
}

export default AlertRules;
