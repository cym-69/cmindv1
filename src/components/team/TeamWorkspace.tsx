/**
 * TeamWorkspace - Team collaboration dashboard
 * Shows team members, activity feed, and shared resources
 */

'use client';

import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { mockDataService, TeamMember } from '@/services/MockDataService';

interface Activity {
    id: string;
    userId: string;
    action: string;
    target: string;
    timestamp: Date;
}

// Mock activities
const mockActivities: Activity[] = [
    { id: 'act-1', userId: 'team-1', action: 'created report', target: 'Weekly Sentiment Analysis', timestamp: new Date(Date.now() - 15 * 60000) },
    { id: 'act-2', userId: 'team-2', action: 'added comment on', target: 'AI Regulation Topic', timestamp: new Date(Date.now() - 45 * 60000) },
    { id: 'act-3', userId: 'team-3', action: 'updated alert rule', target: 'Crisis Detection v2', timestamp: new Date(Date.now() - 2 * 3600000) },
    { id: 'act-4', userId: 'team-4', action: 'exported', target: 'Monthly Overview PDF', timestamp: new Date(Date.now() - 4 * 3600000) },
    { id: 'act-5', userId: 'team-1', action: 'shared dashboard with', target: 'Marketing Team', timestamp: new Date(Date.now() - 6 * 3600000) },
    { id: 'act-6', userId: 'team-5', action: 'tagged voice', target: 'Joe Rogan as "Key Influencer"', timestamp: new Date(Date.now() - 8 * 3600000) }
];

function formatTimeAgo(date: Date): string {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${Math.floor(diffHours / 24)}d ago`;
}

function TeamMemberCard({ member, isOnline }: { member: TeamMember; isOnline: boolean }) {
    return (
        <div className="p-4 bg-white/[0.03] border border-white/10 rounded-xl hover:bg-white/[0.05] transition-all">
            <div className="flex items-center gap-3">
                <div className="relative">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-violet-500 to-blue-500 flex items-center justify-center text-white font-bold">
                        {member.name.split(' ').map(n => n[0]).join('')}
                    </div>
                    {isOnline && (
                        <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-black" />
                    )}
                </div>
                <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-white truncate">{member.name}</h4>
                    <p className="text-xs text-white/40">{member.role}</p>
                </div>
            </div>
            <div className="mt-3 flex gap-2">
                <button className="flex-1 px-3 py-1.5 bg-white/5 hover:bg-white/10 rounded-lg text-xs text-white/70 transition-colors">
                    Message
                </button>
                <button className="flex-1 px-3 py-1.5 bg-blue-500/10 hover:bg-blue-500/20 rounded-lg text-xs text-blue-400 transition-colors">
                    Profile
                </button>
            </div>
        </div>
    );
}

function ActivityFeed({ activities, members }: { activities: Activity[]; members: TeamMember[] }) {
    return (
        <div className="space-y-3">
            {activities.map((activity, i) => {
                const member = members.find(m => m.id === activity.userId);
                return (
                    <motion.div
                        key={activity.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="flex items-start gap-3 p-3 bg-white/[0.02] rounded-lg hover:bg-white/[0.04] transition-colors"
                    >
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500/50 to-blue-500/50 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                            {member?.name.charAt(0) || '?'}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm text-white/80">
                                <span className="font-medium text-white">{member?.name || 'Unknown'}</span>
                                {' '}{activity.action}{' '}
                                <span className="text-blue-400">{activity.target}</span>
                            </p>
                            <p className="text-xs text-white/30 mt-0.5">{formatTimeAgo(activity.timestamp)}</p>
                        </div>
                    </motion.div>
                );
            })}
        </div>
    );
}

interface SharedResource {
    id: string;
    name: string;
    type: 'report' | 'dashboard' | 'alert' | 'collection';
    sharedBy: string;
    sharedWith: number;
    lastAccessed: Date;
}

const mockSharedResources: SharedResource[] = [
    { id: 'res-1', name: 'Weekly Sentiment Dashboard', type: 'dashboard', sharedBy: 'Sarah Chen', sharedWith: 5, lastAccessed: new Date() },
    { id: 'res-2', name: 'Crisis Alert Configuration', type: 'alert', sharedBy: 'Mike Johnson', sharedWith: 3, lastAccessed: new Date(Date.now() - 86400000) },
    { id: 'res-3', name: 'Q1 Trend Analysis', type: 'report', sharedBy: 'Alex Kim', sharedWith: 8, lastAccessed: new Date(Date.now() - 2 * 86400000) },
    { id: 'res-4', name: 'Key Influencers Collection', type: 'collection', sharedBy: 'Jordan Lee', sharedWith: 4, lastAccessed: new Date(Date.now() - 3 * 86400000) }
];

const resourceIcons: Record<string, string> = {
    report: '📊',
    dashboard: '📈',
    alert: '🔔',
    collection: '📁'
};

export function TeamWorkspace() {
    const [onlineCutoff] = useState(() => Date.now() - 600000);
    const { members, onlineIds } = useMemo(() => {
        const teamMembers = mockDataService.getTeamMembers();
        const online = new Set(teamMembers.filter(m => m.lastActive > new Date(onlineCutoff)).map(m => m.id));
        return { members: teamMembers, onlineIds: online };
    }, [onlineCutoff]);

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-500/20 to-emerald-500/20 flex items-center justify-center">
                        <span className="text-xl">👥</span>
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-white">Team Workspace</h3>
                        <p className="text-xs text-white/40">{onlineIds.size} of {members.length} online</p>
                    </div>
                </div>
                <button className="px-4 py-2 bg-blue-500 hover:bg-blue-400 rounded-lg text-sm font-medium text-white transition-colors flex items-center gap-2">
                    <span>+</span>
                    <span>Invite</span>
                </button>
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
                {/* Team members */}
                <div className="space-y-4">
                    <h4 className="text-sm font-semibold text-white/70">Team Members</h4>
                    <div className="space-y-3">
                        <AnimatePresence>
                            {members.map((member, i) => (
                                <motion.div
                                    key={member.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: i * 0.05 }}
                                >
                                    <TeamMemberCard member={member} isOnline={onlineIds.has(member.id)} />
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                </div>

                {/* Activity feed */}
                <div className="space-y-4">
                    <h4 className="text-sm font-semibold text-white/70">Recent Activity</h4>
                    <div className="p-4 bg-white/[0.02] border border-white/10 rounded-xl max-h-[500px] overflow-y-auto">
                        <ActivityFeed activities={mockActivities} members={members} />
                    </div>
                </div>

                {/* Shared resources */}
                <div className="space-y-4">
                    <h4 className="text-sm font-semibold text-white/70">Shared Resources</h4>
                    <div className="space-y-3">
                        {mockSharedResources.map((resource, i) => (
                            <motion.div
                                key={resource.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.05 }}
                                className="p-4 bg-white/[0.03] border border-white/10 rounded-xl hover:bg-white/[0.05] transition-all cursor-pointer group"
                            >
                                <div className="flex items-start gap-3">
                                    <span className="text-2xl">{resourceIcons[resource.type]}</span>
                                    <div className="flex-1 min-w-0">
                                        <h5 className="font-medium text-white text-sm truncate group-hover:text-blue-400 transition-colors">
                                            {resource.name}
                                        </h5>
                                        <p className="text-xs text-white/40 mt-1">
                                            Shared by {resource.sharedBy} • {resource.sharedWith} members
                                        </p>
                                    </div>
                                </div>
                            </motion.div>
                        ))}

                        <button className="w-full p-3 border border-dashed border-white/10 rounded-xl text-white/40 text-sm hover:border-white/30 hover:text-white/70 transition-all">
                            + Share New Resource
                        </button>
                    </div>
                </div>
            </div>

            {/* Quick actions */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-white/5">
                {[
                    { icon: '💬', label: 'Team Chat', desc: 'Real-time messaging' },
                    { icon: '📅', label: 'Schedule', desc: 'Report calendar' },
                    { icon: '📝', label: 'Notes', desc: 'Shared workspace' },
                    { icon: '⚙️', label: 'Settings', desc: 'Team preferences' }
                ].map((action) => (
                    <button
                        key={action.label}
                        className="p-4 bg-white/[0.02] border border-white/10 rounded-xl hover:bg-white/[0.05] transition-all text-left group"
                    >
                        <span className="text-2xl">{action.icon}</span>
                        <p className="font-medium text-white text-sm mt-2 group-hover:text-blue-400 transition-colors">
                            {action.label}
                        </p>
                        <p className="text-xs text-white/40">{action.desc}</p>
                    </button>
                ))}
            </div>
        </div>
    );
}

export default TeamWorkspace;
