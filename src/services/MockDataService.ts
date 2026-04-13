/**
 * MockDataService - Centralized mock data generation with realistic distributions
 * Provides consistent data across all components with time-series support
 */

// Types for the data layer
export interface Voice {
    id: string;
    name: string;
    handle: string;
    avatar: string;
    category: 'commentator' | 'politician' | 'influencer' | 'journalist';
    reach: number;
    engagement: number;
    sentiment: number;
    topics: string[];
    bio: string;
    trending: boolean;
    influence: number;
    followers: number;
    platforms: string[];
    authenticityScore: number;
    audienceProfile: number[];
}

export interface Topic {
    id: string;
    name: string;
    frequency: number;
    mentions: number;
    sentiment: number;
    velocity: number;
    category: string;
    volatility: number;
    freshness: number;
    relatedTopics: string[];
    audienceProfile: number[];
    historicalData: TimeSeriesPoint[];
    controversyScore: number;
    predictedTrend: 'exploding' | 'growing' | 'stable' | 'declining' | 'peaked';
}

export interface Narrative {
    id: string;
    title: string;
    description: string;
    topics: string[];
    voices: string[];
    sentiment: number;
    reach: number;
    startDate: Date;
    peakDate?: Date;
    status: 'emerging' | 'active' | 'declining' | 'dormant';
}

export interface Alert {
    id: string;
    type: 'sentiment_spike' | 'stance_flip' | 'trending_topic' | 'crisis' | 'mention_spike' | 'new_narrative';
    severity: 'low' | 'medium' | 'high' | 'critical';
    title: string;
    description: string;
    timestamp: Date;
    read: boolean;
    dismissed: boolean;
    relatedEntity: { type: 'voice' | 'topic' | 'narrative'; id: string };
    metrics?: Record<string, number>;
}

export interface TimeSeriesPoint {
    timestamp: Date;
    value: number;
    sentiment?: number;
}

export interface Report {
    id: string;
    name: string;
    type: 'daily' | 'weekly' | 'monthly' | 'custom';
    widgets: string[];
    dateRange: { start: Date; end: Date };
    createdAt: Date;
    lastRun?: Date;
    scheduled: boolean;
    scheduleFrequency?: 'daily' | 'weekly' | 'monthly';
}

export interface TeamMember {
    id: string;
    name: string;
    email: string;
    avatar: string;
    role: 'owner' | 'admin' | 'analyst' | 'viewer';
    lastActive: Date;
}

// Seed-based random number generator for consistent data
function seededRandom(seed: string): () => number {
    let h = 0;
    for (let i = 0; i < seed.length; i++) {
        h = Math.imul(31, h) + seed.charCodeAt(i) | 0;
    }
    return () => {
        h = Math.imul(h ^ (h >>> 15), h | 1);
        h ^= h + Math.imul(h ^ (h >>> 7), h | 61);
        return ((h ^ (h >>> 14)) >>> 0) / 4294967296;
    };
}

// Generate time series data
function generateTimeSeries(seed: string, days: number, baseValue: number, volatility: number): TimeSeriesPoint[] {
    const rand = seededRandom(seed);
    const points: TimeSeriesPoint[] = [];
    let value = baseValue;

    for (let i = days; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        date.setHours(0, 0, 0, 0);

        value = Math.max(0, value + (rand() - 0.5) * volatility * baseValue);
        points.push({
            timestamp: date,
            value: Math.round(value),
            sentiment: (rand() - 0.5) * 2
        });
    }

    return points;
}

// Mock Voices Data
const voicesData: Voice[] = [
    {
        id: 'candace', name: 'Candace Owens', handle: '@RealCandaceO', avatar: '🎭',
        category: 'commentator', reach: 212000, engagement: 14.8, sentiment: -0.3,
        topics: ['Politics', 'Culture', 'Media'], bio: 'Political commentator and author.',
        trending: true, influence: 0.92, followers: 4200000, platforms: ['X', 'YouTube', 'Rumble'],
        authenticityScore: 0.89, audienceProfile: [0.85, 0.15, 0.35, 0.65, 0.4, 0.7, 0.55, 0.6]
    },
    {
        id: 'rogan', name: 'Joe Rogan', handle: '@joerogan', avatar: '🎙️',
        category: 'influencer', reach: 156000, engagement: 8.7, sentiment: 0.1,
        topics: ['Media', 'Culture', 'Tech', 'Health'], bio: 'Host of The Joe Rogan Experience.',
        trending: false, influence: 0.98, followers: 18500000, platforms: ['Spotify', 'YouTube', 'X'],
        authenticityScore: 0.94, audienceProfile: [0.5, 0.5, 0.6, 0.4, 0.5, 0.5, 0.6, 0.5]
    },
    {
        id: 'shapiro', name: 'Ben Shapiro', handle: '@benshapiro', avatar: '📰',
        category: 'commentator', reach: 138000, engagement: 5.3, sentiment: -0.25,
        topics: ['Politics', 'Culture'], bio: 'Daily Wire Editor Emeritus, host of The Ben Shapiro Show.',
        trending: false, influence: 0.88, followers: 5600000, platforms: ['X', 'YouTube', 'DailyWire'],
        authenticityScore: 0.91, audienceProfile: [0.9, 0.1, 0.4, 0.6, 0.3, 0.7, 0.7, 0.5]
    },
    {
        id: 'aoc', name: 'Alexandria Ocasio-Cortez', handle: '@AOC', avatar: '🏛️',
        category: 'politician', reach: 98000, engagement: 9.8, sentiment: 0.15,
        topics: ['Politics', 'Climate', 'Social'], bio: 'U.S. Representative for New York\'s 14th district.',
        trending: false, influence: 0.91, followers: 12800000, platforms: ['X', 'Instagram', 'TikTok'],
        authenticityScore: 0.87, audienceProfile: [0.1, 0.9, 0.75, 0.25, 0.8, 0.2, 0.7, 0.4]
    },
    {
        id: 'musk', name: 'Elon Musk', handle: '@elonmusk', avatar: '🚀',
        category: 'influencer', reach: 320000, engagement: 18.5, sentiment: -0.1,
        topics: ['Tech', 'Politics', 'Space', 'AI'], bio: 'CEO of Tesla, SpaceX, and X.',
        trending: true, influence: 0.99, followers: 195000000, platforms: ['X'],
        authenticityScore: 0.96, audienceProfile: [0.6, 0.4, 0.55, 0.45, 0.6, 0.4, 0.75, 0.4]
    },
    {
        id: 'trump', name: 'Donald Trump', handle: '@realDonaldTrump', avatar: '🇺🇸',
        category: 'politician', reach: 280000, engagement: 22.3, sentiment: -0.45,
        topics: ['Politics', 'Media', 'Economy'], bio: '45th and 47th President of the United States.',
        trending: true, influence: 0.97, followers: 92000000, platforms: ['Truth Social', 'X'],
        authenticityScore: 0.82, audienceProfile: [0.95, 0.05, 0.3, 0.7, 0.35, 0.75, 0.4, 0.7]
    },
    {
        id: 'tucker', name: 'Tucker Carlson', handle: '@TuckerCarlson', avatar: '📺',
        category: 'journalist', reach: 185000, engagement: 12.4, sentiment: -0.35,
        topics: ['Politics', 'Media', 'Foreign Policy'], bio: 'Host of Tucker Carlson Network.',
        trending: true, influence: 0.93, followers: 14200000, platforms: ['X', 'TCN'],
        authenticityScore: 0.85, audienceProfile: [0.88, 0.12, 0.35, 0.65, 0.4, 0.7, 0.5, 0.6]
    },
    {
        id: 'destiny', name: 'Destiny', handle: '@TheOmniLiberal', avatar: '🎮',
        category: 'influencer', reach: 42000, engagement: 15.2, sentiment: 0.05,
        topics: ['Politics', 'Gaming', 'Debate'], bio: 'Political streamer and debater.',
        trending: false, influence: 0.72, followers: 850000, platforms: ['YouTube', 'Twitch', 'X'],
        authenticityScore: 0.93, audienceProfile: [0.35, 0.65, 0.85, 0.15, 0.75, 0.25, 0.8, 0.3]
    }
];

// Mock Topics Data
const topicsData: Topic[] = [
    {
        id: 'immigration', name: 'Immigration', frequency: 125000, mentions: 450000,
        sentiment: -0.2, velocity: 0.36, category: 'politics', volatility: 0.7, freshness: 0.3,
        relatedTopics: ['border-security', 'asylum', 'deportation'],
        audienceProfile: [0.8, 0.2, 0.4, 0.7, 0.4, 0.8, 0.5, 0.7],
        historicalData: generateTimeSeries('immigration', 30, 125000, 0.15),
        controversyScore: 0.85, predictedTrend: 'stable'
    },
    {
        id: 'ai-regulation', name: 'AI Regulation', frequency: 89000, mentions: 320000,
        sentiment: 0.1, velocity: 0.52, category: 'tech', volatility: 0.5, freshness: 0.8,
        relatedTopics: ['openai', 'deepfakes', 'automation'],
        audienceProfile: [0.45, 0.55, 0.7, 0.3, 0.8, 0.2, 0.9, 0.2],
        historicalData: generateTimeSeries('ai-regulation', 30, 89000, 0.25),
        controversyScore: 0.55, predictedTrend: 'exploding'
    },
    {
        id: 'election-2026', name: '2026 Midterms', frequency: 156000, mentions: 580000,
        sentiment: -0.15, velocity: 0.28, category: 'politics', volatility: 0.6, freshness: 0.5,
        relatedTopics: ['polling', 'campaigns', 'debates'],
        audienceProfile: [0.5, 0.5, 0.5, 0.6, 0.5, 0.5, 0.6, 0.5],
        historicalData: generateTimeSeries('election-2026', 30, 156000, 0.2),
        controversyScore: 0.75, predictedTrend: 'growing'
    },
    {
        id: 'climate-policy', name: 'Climate Policy', frequency: 54000, mentions: 210000,
        sentiment: 0.2, velocity: 0.12, category: 'politics', volatility: 0.3, freshness: 0.4,
        relatedTopics: ['green-energy', 'carbon-tax', 'paris-accord'],
        audienceProfile: [0.2, 0.8, 0.6, 0.4, 0.7, 0.3, 0.8, 0.4],
        historicalData: generateTimeSeries('climate-policy', 30, 54000, 0.1),
        controversyScore: 0.65, predictedTrend: 'stable'
    },
    {
        id: 'tiktok-ban', name: 'TikTok Ban', frequency: 78000, mentions: 290000,
        sentiment: -0.1, velocity: 0.68, category: 'tech', volatility: 0.75, freshness: 0.9,
        relatedTopics: ['china', 'social-media', 'free-speech'],
        audienceProfile: [0.4, 0.7, 0.9, 0.1, 0.8, 0.2, 0.7, 0.3],
        historicalData: generateTimeSeries('tiktok-ban', 30, 78000, 0.35),
        controversyScore: 0.72, predictedTrend: 'exploding'
    },
    {
        id: 'crypto-markets', name: 'Crypto Markets', frequency: 45000, mentions: 180000,
        sentiment: 0.25, velocity: 0.42, category: 'tech', volatility: 0.85, freshness: 0.7,
        relatedTopics: ['bitcoin', 'ethereum', 'regulation'],
        audienceProfile: [0.55, 0.45, 0.75, 0.25, 0.65, 0.35, 0.7, 0.4],
        historicalData: generateTimeSeries('crypto-markets', 30, 45000, 0.4),
        controversyScore: 0.45, predictedTrend: 'growing'
    }
];

// Mock Narratives Data
const narrativesData: Narrative[] = [
    {
        id: 'tech-censorship', title: 'Big Tech Censorship Debate',
        description: 'Ongoing discourse about platform moderation policies and free speech.',
        topics: ['social-media', 'free-speech', 'moderation'],
        voices: ['musk', 'trump', 'shapiro'],
        sentiment: -0.3, reach: 45000000,
        startDate: new Date('2024-01-15'), status: 'active'
    },
    {
        id: 'ai-doom', title: 'AI Existential Risk',
        description: 'Debate over AI safety and potential existential threats.',
        topics: ['ai-regulation', 'openai', 'safety'],
        voices: ['musk', 'rogan'],
        sentiment: -0.1, reach: 28000000,
        startDate: new Date('2024-06-01'), status: 'active'
    },
    {
        id: 'border-crisis', title: 'Border Crisis 2026',
        description: 'Escalating coverage of southern border immigration issues.',
        topics: ['immigration', 'border-security'],
        voices: ['trump', 'candace', 'tucker'],
        sentiment: -0.45, reach: 62000000,
        startDate: new Date('2025-11-01'), status: 'active'
    }
];

// Mock Alerts Data
function generateAlerts(): Alert[] {
    const now = new Date();
    return [
        {
            id: 'alert-1', type: 'sentiment_spike', severity: 'high',
            title: 'Negative Sentiment Spike on Immigration',
            description: 'Sentiment dropped 40% in the last 2 hours following breaking news.',
            timestamp: new Date(now.getTime() - 30 * 60000), read: false, dismissed: false,
            relatedEntity: { type: 'topic', id: 'immigration' },
            metrics: { previousSentiment: 0.1, currentSentiment: -0.3, changePercent: -40 }
        },
        {
            id: 'alert-2', type: 'stance_flip', severity: 'critical',
            title: 'Major Voice Stance Flip Detected',
            description: 'Tucker Carlson shifted stance on AI regulation from skeptical to supportive.',
            timestamp: new Date(now.getTime() - 2 * 3600000), read: false, dismissed: false,
            relatedEntity: { type: 'voice', id: 'tucker' },
            metrics: { previousStance: -0.6, currentStance: 0.4 }
        },
        {
            id: 'alert-3', type: 'trending_topic', severity: 'medium',
            title: 'TikTok Ban Trending #1',
            description: 'Topic velocity increased 180% and is now the #1 trending discussion.',
            timestamp: new Date(now.getTime() - 4 * 3600000), read: true, dismissed: false,
            relatedEntity: { type: 'topic', id: 'tiktok-ban' },
            metrics: { velocityChange: 180, rank: 1 }
        },
        {
            id: 'alert-4', type: 'crisis', severity: 'critical',
            title: 'Crisis: Mass Cancellation Event',
            description: 'Multiple voices facing coordinated backlash. Monitoring escalation.',
            timestamp: new Date(now.getTime() - 45 * 60000), read: false, dismissed: false,
            relatedEntity: { type: 'narrative', id: 'tech-censorship' },
            metrics: { affectedVoices: 3, negativeVolume: 85000 }
        },
        {
            id: 'alert-5', type: 'mention_spike', severity: 'low',
            title: 'Elon Musk Mention Volume +50%',
            description: 'Increased discussion following recent X policy announcement.',
            timestamp: new Date(now.getTime() - 8 * 3600000), read: true, dismissed: false,
            relatedEntity: { type: 'voice', id: 'musk' },
            metrics: { previousMentions: 45000, currentMentions: 67500 }
        }
    ];
}

// Mock Team Data
const teamData: TeamMember[] = [
    { id: 'user-1', name: 'Sarah Chen', email: 'sarah@cultminds.io', avatar: '👩‍💼', role: 'owner', lastActive: new Date() },
    { id: 'user-2', name: 'Marcus Johnson', email: 'marcus@cultminds.io', avatar: '👨‍💻', role: 'admin', lastActive: new Date(Date.now() - 3600000) },
    { id: 'user-3', name: 'Emily Rodriguez', email: 'emily@cultminds.io', avatar: '👩‍🔬', role: 'analyst', lastActive: new Date(Date.now() - 7200000) },
    { id: 'user-4', name: 'David Kim', email: 'david@cultminds.io', avatar: '👨‍📊', role: 'analyst', lastActive: new Date(Date.now() - 86400000) },
    { id: 'user-5', name: 'Alex Thompson', email: 'alex@cultminds.io', avatar: '🧑‍💼', role: 'viewer', lastActive: new Date(Date.now() - 172800000) }
];

// Mock Report Templates
const reportTemplates: Report[] = [
    {
        id: 'report-1', name: 'Weekly Voice Report', type: 'weekly',
        widgets: ['voice-leaderboard', 'sentiment-chart', 'engagement-metrics'],
        dateRange: { start: new Date(Date.now() - 7 * 86400000), end: new Date() },
        createdAt: new Date(Date.now() - 30 * 86400000), scheduled: true, scheduleFrequency: 'weekly'
    },
    {
        id: 'report-2', name: 'Daily Topic Digest', type: 'daily',
        widgets: ['trending-topics', 'velocity-chart', 'controversy-index'],
        dateRange: { start: new Date(Date.now() - 86400000), end: new Date() },
        createdAt: new Date(Date.now() - 14 * 86400000), lastRun: new Date(Date.now() - 86400000),
        scheduled: true, scheduleFrequency: 'daily'
    },
    {
        id: 'report-3', name: 'Monthly Executive Summary', type: 'monthly',
        widgets: ['kpi-summary', 'narrative-flow', 'voice-network', 'sentiment-trends'],
        dateRange: { start: new Date(Date.now() - 30 * 86400000), end: new Date() },
        createdAt: new Date(Date.now() - 60 * 86400000), scheduled: true, scheduleFrequency: 'monthly'
    }
];

// Service Class
class MockDataService {
    private alerts: Alert[] = generateAlerts();

    // Voices
    getVoices(): Voice[] {
        return voicesData;
    }

    getVoiceById(id: string): Voice | undefined {
        return voicesData.find(v => v.id === id);
    }

    getVoicesByCategory(category: Voice['category']): Voice[] {
        return voicesData.filter(v => v.category === category);
    }

    getTrendingVoices(): Voice[] {
        return voicesData.filter(v => v.trending);
    }

    // Topics
    getTopics(): Topic[] {
        return topicsData;
    }

    getTopicById(id: string): Topic | undefined {
        return topicsData.find(t => t.id === id);
    }

    getTopicsByCategory(category: string): Topic[] {
        return topicsData.filter(t => t.category === category);
    }

    getExplodingTopics(): Topic[] {
        return topicsData.filter(t => t.predictedTrend === 'exploding');
    }

    // Narratives
    getNarratives(): Narrative[] {
        return narrativesData;
    }

    getNarrativeById(id: string): Narrative | undefined {
        return narrativesData.find(n => n.id === id);
    }

    // Alerts
    getAlerts(): Alert[] {
        return this.alerts;
    }

    getUnreadAlerts(): Alert[] {
        return this.alerts.filter(a => !a.read && !a.dismissed);
    }

    getCriticalAlerts(): Alert[] {
        return this.alerts.filter(a => a.severity === 'critical' && !a.dismissed);
    }

    markAlertRead(id: string): void {
        const alert = this.alerts.find(a => a.id === id);
        if (alert) alert.read = true;
    }

    dismissAlert(id: string): void {
        const alert = this.alerts.find(a => a.id === id);
        if (alert) alert.dismissed = true;
    }

    // Team
    getTeamMembers(): TeamMember[] {
        return teamData;
    }

    // Reports
    getReports(): Report[] {
        return reportTemplates;
    }

    // Time Series
    generateTimeSeriesForEntity(entityId: string, days: number = 30): TimeSeriesPoint[] {
        const topic = topicsData.find(t => t.id === entityId);
        if (topic) return topic.historicalData;
        return generateTimeSeries(entityId, days, 10000, 0.2);
    }

    // Calculate audience overlap between two voices
    calculateAudienceOverlap(voiceId1: string, voiceId2: string): number {
        const v1 = this.getVoiceById(voiceId1);
        const v2 = this.getVoiceById(voiceId2);
        if (!v1 || !v2) return 0;

        // Calculate cosine similarity of audience profiles
        let dotProduct = 0;
        let norm1 = 0;
        let norm2 = 0;

        for (let i = 0; i < v1.audienceProfile.length; i++) {
            dotProduct += v1.audienceProfile[i] * v2.audienceProfile[i];
            norm1 += v1.audienceProfile[i] ** 2;
            norm2 += v2.audienceProfile[i] ** 2;
        }

        return dotProduct / (Math.sqrt(norm1) * Math.sqrt(norm2));
    }

    // Get related voices based on topic overlap
    getRelatedVoices(voiceId: string): Voice[] {
        const voice = this.getVoiceById(voiceId);
        if (!voice) return [];

        return voicesData
            .filter(v => v.id !== voiceId)
            .filter(v => v.topics.some(t => voice.topics.includes(t)))
            .slice(0, 5);
    }

    // Get controversy score for a voice
    getVoiceControversyScore(voiceId: string): number {
        const voice = this.getVoiceById(voiceId);
        if (!voice) return 0;

        // Higher engagement + negative sentiment = more controversial
        const engagementFactor = Math.min(voice.engagement / 20, 1);
        const sentimentFactor = Math.abs(voice.sentiment);
        return (engagementFactor * 0.4 + sentimentFactor * 0.6) * 100;
    }
}

// Singleton instance
export const mockDataService = new MockDataService();
export default mockDataService;
