import { create } from 'zustand';

// Types
export interface Topic {
    id: string;
    label: string;
    value: number; // Mentions
    velocity: number; // Growth rate (-1.0 to 1.0)
    sentiment: number; // -1.0 to 1.0
    category: 'politics' | 'tech' | 'media' | 'culture';
    volatility: number; // 0 to 1
    freshness: number; // 0 to 1 (New vs Old)
    audienceProfile: number[]; // 8-dim vector
    historicalAudience: number[]; // 7-day trend
    description: string;
}

export interface Voice {
    id: string;
    label: string;
    handle: string;
    avatar: string; // URL or Initials
    platform: 'twitter' | 'youtube' | 'instagram' | 'rumble';
    followers: number;
    engagementRate: number; // 0-1
    influenceScore: number; // 0-100
    stance: Record<string, number>; // TopicID -> -1 to 1 (Stance)
    change: string; // "+12%"
    changeType: 'positive' | 'negative' | 'neutral';
    category: string;
}

export interface SimulationEvent {
    id: string;
    type: 'surge' | 'flip' | 'emergence' | 'controversy';
    description: string;
    timestamp: number;
    relatedId?: string; // Topic or Voice ID
    severity: 'low' | 'medium' | 'high';
}

interface SimulationState {
    topics: Topic[];
    voices: Voice[];
    events: SimulationEvent[];
    globalMetrics: {
        totalMentions: number;
        activeTopics: number;
        avgSentiment: number;
        velocity: number;
    };
    isPaused: boolean;

    // Actions
    initialize: () => void;
    tick: () => void; // Call routinely to update values
    togglePause: () => void;
    addEvent: (event: Omit<SimulationEvent, 'id' | 'timestamp'>) => void;
    getTopic: (id: string) => Topic | undefined;
    getVoice: (id: string) => Voice | undefined;
}

// Initial Data Generators
const generateInitialTopics = (): Topic[] => [
    { id: 'immigration', label: 'Immigration', value: 125000, velocity: 0.36, sentiment: -0.2, category: 'politics', volatility: 0.7, freshness: 0.3, audienceProfile: [0.8, 0.2, 0.4], historicalAudience: [], description: 'Border policies and migration patterns.' },
    { id: 'censorship', label: 'Censorship', value: 98000, velocity: 0.35, sentiment: -0.4, category: 'tech', volatility: 0.8, freshness: 0.5, audienceProfile: [0.6, 0.5, 0.7], historicalAudience: [], description: 'Online speech regulation debates.' },
    { id: 'ai', label: 'AI Safety', value: 76000, velocity: 0.28, sentiment: 0.3, category: 'tech', volatility: 0.6, freshness: 0.8, audienceProfile: [0.4, 0.6, 0.8], historicalAudience: [], description: 'Existential risks and regulation of AI.' },
    { id: 'election', label: '2024 Election', value: 145000, velocity: 0.15, sentiment: -0.1, category: 'politics', volatility: 0.5, freshness: 0.1, audienceProfile: [0.5, 0.5, 0.5], historicalAudience: [], description: 'Presidential race analysis.' },
    { id: 'climate', label: 'Climate Policy', value: 54000, velocity: 0.12, sentiment: 0.2, category: 'politics', volatility: 0.3, freshness: 0.4, audienceProfile: [0.2, 0.8, 0.6], historicalAudience: [], description: 'Green energy and regulations.' },
    { id: 'crypto', label: 'Crypto', value: 42000, velocity: -0.08, sentiment: 0.0, category: 'tech', volatility: 0.9, freshness: 0.2, audienceProfile: [0.5, 0.4, 0.8], historicalAudience: [], description: 'Market trends and regulation.' },
    { id: 'tiktok', label: 'TikTok Ban', value: 67000, velocity: 0.22, sentiment: -0.3, category: 'media', volatility: 0.6, freshness: 0.7, audienceProfile: [0.6, 0.4, 0.9], historicalAudience: [], description: 'National security vs free speech.' },
    { id: 'culture-war', label: 'Culture War', value: 89000, velocity: 0.18, sentiment: -0.5, category: 'culture', volatility: 0.85, freshness: 0.15, audienceProfile: [0.7, 0.4, 0.5], historicalAudience: [], description: 'Social issues and identity politics.' },
];

const generateInitialVoices = (): Voice[] => [
    { id: 'candace', label: 'Candace Owens', handle: '@RealCandaceO', avatar: '', platform: 'twitter', followers: 4500000, engagementRate: 0.08, influenceScore: 92, stance: { 'immigration': 0.9, 'culture-war': 0.95 }, change: '+14%', changeType: 'positive', category: 'Politics' },
    { id: 'tucker', label: 'Tucker Carlson', handle: '@TuckerCarlson', avatar: '', platform: 'twitter', followers: 11000000, engagementRate: 0.12, influenceScore: 98, stance: { 'immigration': 0.8, 'ukraine': -0.9 }, change: '+11%', changeType: 'positive', category: 'Media' },
    { id: 'rogan', label: 'Joe Rogan', handle: '@joerogan', avatar: '', platform: 'instagram', followers: 19000000, engagementRate: 0.05, influenceScore: 95, stance: { 'censorship': -0.8, 'health': 0.7 }, change: '+9%', changeType: 'positive', category: 'Culture' },
    { id: 'musk', label: 'Elon Musk', handle: '@elonmusk', avatar: '', platform: 'twitter', followers: 170000000, engagementRate: 0.15, influenceScore: 99, stance: { 'ai': 0.6, 'censorship': -0.9 }, change: '+5%', changeType: 'neutral', category: 'Tech' },
    { id: 'aoc', label: 'AOC', handle: '@AOC', avatar: '', platform: 'twitter', followers: 13000000, engagementRate: 0.07, influenceScore: 88, stance: { 'climate': 0.9, 'labor': 0.8 }, change: '-2%', changeType: 'negative', category: 'Politics' },
];

export const useSimulationStore = create<SimulationState>((set, get) => ({
    topics: generateInitialTopics(),
    voices: generateInitialVoices(),
    events: [],
    globalMetrics: {
        totalMentions: 1240000,
        activeTopics: 24,
        avgSentiment: -0.12,
        velocity: 84,
    },
    isPaused: false,

    initialize: () => {
        // Check if already initialized or load from local storage if needed
    },

    tick: () => {
        const { isPaused, topics, globalMetrics } = get();
        if (isPaused) return;

        // 1. Update Topics (Random Walk)
        const updatedTopics = topics.map(topic => {
            const volatility = topic.volatility * 0.05; // Base movement range
            const change = (Math.random() - 0.5) * volatility;

            const newVal = topic.value * (1 + change);
            let newVel = topic.velocity + (Math.random() - 0.5) * 0.02;

            // Bounds
            if (newVel > 1) newVel = 1;
            if (newVel < -1) newVel = -1;

            return {
                ...topic,
                value: Math.round(newVal),
                velocity: parseFloat(newVel.toFixed(3)),
            };
        });

        // 2. Update Global Metrics
        const totalMentions = updatedTopics.reduce((acc, t) => acc + t.value, 0);
        const avgSent = updatedTopics.reduce((acc, t) => acc + t.sentiment, 0) / updatedTopics.length;

        set({
            topics: updatedTopics,
            globalMetrics: {
                ...globalMetrics,
                totalMentions: Math.round(totalMentions),
                avgSentiment: parseFloat(avgSent.toFixed(2)),
            }
        });

        // 3. Random Event Generation (Low prob)
        if (Math.random() < 0.02) { // 2% chance per tick
            const randomTopic = updatedTopics[Math.floor(Math.random() * updatedTopics.length)];
            get().addEvent({
                type: 'surge',
                description: `Sudden spike in interest for "${randomTopic.label}"`,
                relatedId: randomTopic.id,
                severity: 'medium',
            });
        }
    },

    togglePause: () => set(state => ({ isPaused: !state.isPaused })),

    addEvent: (event) => set(state => ({
        events: [{
            id: Date.now().toString(),
            timestamp: Date.now(),
            ...event
        }, ...state.events].slice(0, 50) // Keep last 50
    })),

    getTopic: (id) => get().topics.find(t => t.id === id),
    getVoice: (id) => get().voices.find(v => v.id === id),
}));
