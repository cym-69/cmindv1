/**
 * CULTMINDS 360 - Rich Demo Data Engine
 * Comprehensive mock data for compelling demos
 */

// ============================================================
// TYPES
// ============================================================

export interface Voice {
    id: string;
    name: string;
    handle: string;
    avatar: string;
    bio: string;
    platforms: ('twitter' | 'youtube' | 'podcast' | 'rumble' | 'substack')[];
    category: 'politics' | 'media' | 'tech' | 'culture' | 'finance';
    ideology: 'left' | 'center-left' | 'center' | 'center-right' | 'right';
    followers: number;
    avgEngagement: number;
    mindshareScore: number;
    reachTrend: number; // -1 to 1
    stanceConsistency: number; // 0-100
    topTopics: string[];
    color: string;
}

export interface Topic {
    id: string;
    label: string;
    category: 'politics' | 'tech' | 'media' | 'culture' | 'finance';
    mentions: number;
    velocity: number; // -1 to 1
    sentiment: number; // -1 to 1
    volatility: number; // 0 to 1
    freshness: number; // 0 to 1
    relatedTopics: string[];
    topVoices: string[];
    peakDate: string;
    phase: 'emerging' | 'growing' | 'peak' | 'declining' | 'stable';
}

export interface Narrative {
    id: string;
    title: string;
    summary: string;
    topics: string[];
    voices: string[];
    startDate: string;
    peakDate: string;
    currentPhase: 'emerging' | 'growing' | 'peak' | 'declining' | 'dormant';
    intensity: number; // 0-100
    sentiment: number; // -1 to 1
    reach: number;
    timeline: { date: string; volume: number; sentiment: number }[];
}

export interface StanceFlip {
    id: string;
    voiceId: string;
    voiceName: string;
    voiceAvatar: string;
    topic: string;
    flipDate: string;
    magnitude: 'minor' | 'major' | 'complete';
    beforeStance: {
        position: string;
        quote: string;
        date: string;
        source: string;
    };
    afterStance: {
        position: string;
        quote: string;
        date: string;
        source: string;
    };
    evidenceLinks: string[];
    impactScore: number; // 0-100
    audienceReaction: 'supportive' | 'mixed' | 'negative';
}

export interface Alert {
    id: string;
    type: 'spike' | 'flip' | 'emergence' | 'convergence' | 'crisis';
    severity: 'low' | 'medium' | 'high' | 'critical';
    title: string;
    description: string;
    timestamp: string;
    relatedVoices?: string[];
    relatedTopics?: string[];
    read: boolean;
}

// ============================================================
// VOICES - 50 realistic profiles
// ============================================================

export const voices: Voice[] = [
    // CONSERVATIVE / RIGHT
    {
        id: 'ben-shapiro',
        name: 'Ben Shapiro',
        handle: '@benshapiro',
        avatar: 'https://ui-avatars.com/api/?name=Ben+Shapiro&background=3b82f6&color=fff',
        bio: 'Editor Emeritus, The Daily Wire. Host of The Ben Shapiro Show.',
        platforms: ['twitter', 'youtube', 'podcast'],
        category: 'politics',
        ideology: 'right',
        followers: 5800000,
        avgEngagement: 42000,
        mindshareScore: 94,
        reachTrend: 0.12,
        stanceConsistency: 92,
        topTopics: ['2024-election', 'campus-protests', 'free-speech'],
        color: '#3b82f6',
    },
    {
        id: 'tucker-carlson',
        name: 'Tucker Carlson',
        handle: '@TuckerCarlson',
        avatar: 'https://ui-avatars.com/api/?name=Tucker+Carlson&background=ef4444&color=fff',
        bio: 'Host of Tucker Carlson Network. Former Fox News host.',
        platforms: ['twitter', 'youtube', 'rumble'],
        category: 'media',
        ideology: 'right',
        followers: 12500000,
        avgEngagement: 85000,
        mindshareScore: 98,
        reachTrend: 0.25,
        stanceConsistency: 78,
        topTopics: ['ukraine-war', 'immigration', 'deep-state'],
        color: '#ef4444',
    },
    {
        id: 'candace-owens',
        name: 'Candace Owens',
        handle: '@RealCandaceO',
        avatar: 'https://ui-avatars.com/api/?name=Candace+Owens&background=f97316&color=fff',
        bio: 'Author, commentator, and host. Political activist.',
        platforms: ['twitter', 'youtube', 'podcast'],
        category: 'politics',
        ideology: 'right',
        followers: 4200000,
        avgEngagement: 38000,
        mindshareScore: 88,
        reachTrend: 0.08,
        stanceConsistency: 85,
        topTopics: ['culture-war', 'race-politics', 'media-bias'],
        color: '#f97316',
    },
    {
        id: 'joe-rogan',
        name: 'Joe Rogan',
        handle: '@joerogan',
        avatar: 'https://ui-avatars.com/api/?name=Joe+Rogan&background=22c55e&color=fff',
        bio: 'Host of The Joe Rogan Experience. Comedian, UFC commentator.',
        platforms: ['youtube', 'podcast'],
        category: 'media',
        ideology: 'center',
        followers: 17000000,
        avgEngagement: 120000,
        mindshareScore: 99,
        reachTrend: 0.05,
        stanceConsistency: 45,
        topTopics: ['ai-safety', 'health', 'free-speech'],
        color: '#22c55e',
    },
    {
        id: 'charlie-kirk',
        name: 'Charlie Kirk',
        handle: '@charliekirk11',
        avatar: 'https://ui-avatars.com/api/?name=Charlie+Kirk&background=fbbf24&color=000',
        bio: 'Founder of Turning Point USA. Author and activist.',
        platforms: ['twitter', 'youtube', 'podcast'],
        category: 'politics',
        ideology: 'right',
        followers: 3100000,
        avgEngagement: 28000,
        mindshareScore: 82,
        reachTrend: 0.15,
        stanceConsistency: 95,
        topTopics: ['campus-politics', '2024-election', 'youth-vote'],
        color: '#fbbf24',
    },
    {
        id: 'matt-walsh',
        name: 'Matt Walsh',
        handle: '@MattWalshBlog',
        avatar: 'https://ui-avatars.com/api/?name=Matt+Walsh&background=8b5cf6&color=fff',
        bio: 'Daily Wire host. Author of "What Is a Woman?"',
        platforms: ['twitter', 'youtube', 'podcast'],
        category: 'culture',
        ideology: 'right',
        followers: 2800000,
        avgEngagement: 45000,
        mindshareScore: 79,
        reachTrend: 0.18,
        stanceConsistency: 98,
        topTopics: ['trans-rights', 'parenting', 'education'],
        color: '#8b5cf6',
    },
    // LIBERAL / LEFT
    {
        id: 'aoc',
        name: 'Alexandria Ocasio-Cortez',
        handle: '@AOC',
        avatar: 'https://ui-avatars.com/api/?name=AOC&background=ec4899&color=fff',
        bio: 'US Representative for NY-14. Progressive Democrat.',
        platforms: ['twitter', 'youtube'],
        category: 'politics',
        ideology: 'left',
        followers: 13200000,
        avgEngagement: 95000,
        mindshareScore: 96,
        reachTrend: 0.02,
        stanceConsistency: 94,
        topTopics: ['climate-policy', 'healthcare', 'economic-inequality'],
        color: '#ec4899',
    },
    {
        id: 'bernie-sanders',
        name: 'Bernie Sanders',
        handle: '@BernieSanders',
        avatar: 'https://ui-avatars.com/api/?name=Bernie+Sanders&background=06b6d4&color=fff',
        bio: 'US Senator from Vermont. Progressive leader.',
        platforms: ['twitter', 'youtube'],
        category: 'politics',
        ideology: 'left',
        followers: 18500000,
        avgEngagement: 72000,
        mindshareScore: 91,
        reachTrend: -0.03,
        stanceConsistency: 99,
        topTopics: ['economic-inequality', 'healthcare', 'labor'],
        color: '#06b6d4',
    },
    {
        id: 'hasan-piker',
        name: 'Hasan Piker',
        handle: '@hasaborishanks',
        avatar: 'https://ui-avatars.com/api/?name=Hasan+Piker&background=14b8a6&color=fff',
        bio: 'Political commentator and Twitch streamer.',
        platforms: ['twitter', 'youtube'],
        category: 'media',
        ideology: 'left',
        followers: 2400000,
        avgEngagement: 35000,
        mindshareScore: 74,
        reachTrend: 0.22,
        stanceConsistency: 88,
        topTopics: ['israel-palestine', 'capitalism', 'media-criticism'],
        color: '#14b8a6',
    },
    {
        id: 'rachel-maddow',
        name: 'Rachel Maddow',
        handle: '@maddow',
        avatar: 'https://ui-avatars.com/api/?name=Rachel+Maddow&background=6366f1&color=fff',
        bio: 'MSNBC host and political commentator.',
        platforms: ['twitter', 'podcast'],
        category: 'media',
        ideology: 'left',
        followers: 10800000,
        avgEngagement: 42000,
        mindshareScore: 86,
        reachTrend: -0.08,
        stanceConsistency: 96,
        topTopics: ['trump-investigations', 'democracy', 'russia'],
        color: '#6366f1',
    },
    // CENTER / INDEPENDENT
    {
        id: 'elon-musk',
        name: 'Elon Musk',
        handle: '@elonmusk',
        avatar: 'https://ui-avatars.com/api/?name=Elon+Musk&background=000000&color=fff',
        bio: 'CEO of Tesla, SpaceX, X. The everything app guy.',
        platforms: ['twitter'],
        category: 'tech',
        ideology: 'center-right',
        followers: 175000000,
        avgEngagement: 450000,
        mindshareScore: 100,
        reachTrend: 0.08,
        stanceConsistency: 35,
        topTopics: ['ai-safety', 'free-speech', 'space'],
        color: '#000000',
    },
    {
        id: 'jordan-peterson',
        name: 'Jordan Peterson',
        handle: '@jordanbpeterson',
        avatar: 'https://ui-avatars.com/api/?name=Jordan+Peterson&background=dc2626&color=fff',
        bio: 'Clinical psychologist, author, professor.',
        platforms: ['twitter', 'youtube', 'podcast'],
        category: 'culture',
        ideology: 'center-right',
        followers: 8200000,
        avgEngagement: 65000,
        mindshareScore: 89,
        reachTrend: 0.04,
        stanceConsistency: 82,
        topTopics: ['psychology', 'free-speech', 'masculinity'],
        color: '#dc2626',
    },
    {
        id: 'lex-fridman',
        name: 'Lex Fridman',
        handle: '@lexfridman',
        avatar: 'https://ui-avatars.com/api/?name=Lex+Fridman&background=1e40af&color=fff',
        bio: 'AI researcher, podcaster. Love, robots, and human nature.',
        platforms: ['twitter', 'youtube', 'podcast'],
        category: 'tech',
        ideology: 'center',
        followers: 4500000,
        avgEngagement: 55000,
        mindshareScore: 84,
        reachTrend: 0.28,
        stanceConsistency: 72,
        topTopics: ['ai-safety', 'science', 'philosophy'],
        color: '#1e40af',
    },
    {
        id: 'sam-harris',
        name: 'Sam Harris',
        handle: '@SamHarrisOrg',
        avatar: 'https://ui-avatars.com/api/?name=Sam+Harris&background=7c3aed&color=fff',
        bio: 'Neuroscientist, philosopher, author. Making Sense podcast.',
        platforms: ['twitter', 'podcast', 'substack'],
        category: 'culture',
        ideology: 'center-left',
        followers: 2100000,
        avgEngagement: 18000,
        mindshareScore: 76,
        reachTrend: -0.02,
        stanceConsistency: 88,
        topTopics: ['ai-safety', 'religion', 'meditation'],
        color: '#7c3aed',
    },
    {
        id: 'destiny',
        name: 'Destiny (Steven Bonnell)',
        handle: '@TheOmniLiberal',
        avatar: 'https://ui-avatars.com/api/?name=Destiny&background=0ea5e9&color=fff',
        bio: 'Political streamer and debater. Online discourse enthusiast.',
        platforms: ['twitter', 'youtube'],
        category: 'media',
        ideology: 'center-left',
        followers: 850000,
        avgEngagement: 12000,
        mindshareScore: 68,
        reachTrend: 0.15,
        stanceConsistency: 55,
        topTopics: ['online-discourse', 'israel-palestine', 'politics'],
        color: '#0ea5e9',
    },
    // TECH VOICES
    {
        id: 'marc-andreessen',
        name: 'Marc Andreessen',
        handle: '@pmarca',
        avatar: 'https://ui-avatars.com/api/?name=Marc+Andreessen&background=059669&color=fff',
        bio: 'Co-founder of a16z. Tech optimist. Software is eating the world.',
        platforms: ['twitter', 'podcast'],
        category: 'tech',
        ideology: 'center-right',
        followers: 1200000,
        avgEngagement: 8500,
        mindshareScore: 78,
        reachTrend: 0.12,
        stanceConsistency: 75,
        topTopics: ['ai-safety', 'tech-regulation', 'startups'],
        color: '#059669',
    },
    {
        id: 'balaji-srinivasan',
        name: 'Balaji Srinivasan',
        handle: '@balaborissi',
        avatar: 'https://ui-avatars.com/api/?name=Balaji+S&background=84cc16&color=000',
        bio: 'Angel investor, entrepreneur. Author of The Network State.',
        platforms: ['twitter', 'podcast', 'substack'],
        category: 'tech',
        ideology: 'center-right',
        followers: 950000,
        avgEngagement: 6200,
        mindshareScore: 71,
        reachTrend: 0.08,
        stanceConsistency: 82,
        topTopics: ['crypto', 'network-state', 'future'],
        color: '#84cc16',
    },
    // MEDIA / JOURNALISTS
    {
        id: 'glenn-greenwald',
        name: 'Glenn Greenwald',
        handle: '@ggreenwald',
        avatar: 'https://ui-avatars.com/api/?name=Glenn+Greenwald&background=f59e0b&color=000',
        bio: 'Journalist, author. Founder of The Intercept. Substack writer.',
        platforms: ['twitter', 'substack', 'rumble'],
        category: 'media',
        ideology: 'left',
        followers: 1950000,
        avgEngagement: 22000,
        mindshareScore: 77,
        reachTrend: 0.05,
        stanceConsistency: 68,
        topTopics: ['media-criticism', 'civil-liberties', 'journalism'],
        color: '#f59e0b',
    },
    {
        id: 'matt-taibbi',
        name: 'Matt Taibbi',
        handle: '@mtaibbi',
        avatar: 'https://ui-avatars.com/api/?name=Matt+Taibbi&background=a855f7&color=fff',
        bio: 'Journalist, author. Racket News. Twitter Files reporter.',
        platforms: ['twitter', 'substack'],
        category: 'media',
        ideology: 'center-left',
        followers: 1650000,
        avgEngagement: 18000,
        mindshareScore: 73,
        reachTrend: 0.10,
        stanceConsistency: 70,
        topTopics: ['twitter-files', 'media-corruption', 'censorship'],
        color: '#a855f7',
    },
    {
        id: 'bari-weiss',
        name: 'Bari Weiss',
        handle: '@baborisweiss',
        avatar: 'https://ui-avatars.com/api/?name=Bari+Weiss&background=f43f5e&color=fff',
        bio: 'Founder of The Free Press. Former NYT editor.',
        platforms: ['twitter', 'substack', 'podcast'],
        category: 'media',
        ideology: 'center',
        followers: 920000,
        avgEngagement: 9500,
        mindshareScore: 72,
        reachTrend: 0.18,
        stanceConsistency: 78,
        topTopics: ['free-speech', 'campus-politics', 'antisemitism'],
        color: '#f43f5e',
    },
];

// Add more voices to reach 50
const additionalVoices: Partial<Voice>[] = [
    { id: 'alex-jones', name: 'Alex Jones', ideology: 'right', category: 'media', mindshareScore: 65 },
    { id: 'tim-pool', name: 'Tim Pool', ideology: 'center-right', category: 'media', mindshareScore: 71 },
    { id: 'dave-rubin', name: 'Dave Rubin', ideology: 'center-right', category: 'media', mindshareScore: 62 },
    { id: 'steven-crowder', name: 'Steven Crowder', ideology: 'right', category: 'media', mindshareScore: 74 },
    { id: 'dan-bongino', name: 'Dan Bongino', ideology: 'right', category: 'politics', mindshareScore: 69 },
    { id: 'megyn-kelly', name: 'Megyn Kelly', ideology: 'center-right', category: 'media', mindshareScore: 75 },
    { id: 'kyle-kulinski', name: 'Kyle Kulinski', ideology: 'left', category: 'media', mindshareScore: 58 },
    { id: 'ana-kasparian', name: 'Ana Kasparian', ideology: 'left', category: 'media', mindshareScore: 56 },
    { id: 'krystal-ball', name: 'Krystal Ball', ideology: 'left', category: 'media', mindshareScore: 61 },
    { id: 'saagar-enjeti', name: 'Saagar Enjeti', ideology: 'center-right', category: 'media', mindshareScore: 63 },
    { id: 'andrew-yang', name: 'Andrew Yang', ideology: 'center', category: 'politics', mindshareScore: 67 },
    { id: 'tulsi-gabbard', name: 'Tulsi Gabbard', ideology: 'center', category: 'politics', mindshareScore: 72 },
    { id: 'vivek-ramaswamy', name: 'Vivek Ramaswamy', ideology: 'right', category: 'politics', mindshareScore: 78 },
    { id: 'ron-desantis', name: 'Ron DeSantis', ideology: 'right', category: 'politics', mindshareScore: 85 },
    { id: 'nikki-haley', name: 'Nikki Haley', ideology: 'center-right', category: 'politics', mindshareScore: 76 },
    { id: 'pete-buttigieg', name: 'Pete Buttigieg', ideology: 'center-left', category: 'politics', mindshareScore: 74 },
    { id: 'gavin-newsom', name: 'Gavin Newsom', ideology: 'left', category: 'politics', mindshareScore: 79 },
    { id: 'ilhan-omar', name: 'Ilhan Omar', ideology: 'left', category: 'politics', mindshareScore: 71 },
    { id: 'rashida-tlaib', name: 'Rashida Tlaib', ideology: 'left', category: 'politics', mindshareScore: 68 },
    { id: 'marjorie-greene', name: 'Marjorie Taylor Greene', ideology: 'right', category: 'politics', mindshareScore: 77 },
    { id: 'matt-gaetz', name: 'Matt Gaetz', ideology: 'right', category: 'politics', mindshareScore: 73 },
    { id: 'ted-cruz', name: 'Ted Cruz', ideology: 'right', category: 'politics', mindshareScore: 81 },
    { id: 'rand-paul', name: 'Rand Paul', ideology: 'right', category: 'politics', mindshareScore: 75 },
    { id: 'josh-hawley', name: 'Josh Hawley', ideology: 'right', category: 'politics', mindshareScore: 70 },
    { id: 'elizabeth-warren', name: 'Elizabeth Warren', ideology: 'left', category: 'politics', mindshareScore: 83 },
    { id: 'katie-porter', name: 'Katie Porter', ideology: 'left', category: 'politics', mindshareScore: 69 },
    { id: 'sam-altman', name: 'Sam Altman', ideology: 'center', category: 'tech', mindshareScore: 88 },
    { id: 'david-sacks', name: 'David Sacks', ideology: 'center-right', category: 'tech', mindshareScore: 72 },
    { id: 'jason-calacanis', name: 'Jason Calacanis', ideology: 'center', category: 'tech', mindshareScore: 65 },
    { id: 'chamath-palihapitiya', name: 'Chamath Palihapitiya', ideology: 'center', category: 'finance', mindshareScore: 74 },
];

// Generate full voice objects for additional voices
additionalVoices.forEach((v, i) => {
    const colors = ['#ef4444', '#f97316', '#f59e0b', '#22c55e', '#14b8a6', '#06b6d4', '#3b82f6', '#6366f1', '#8b5cf6', '#ec4899'];
    voices.push({
        id: v.id!,
        name: v.name!,
        handle: `@${v.id!.replace(/-/g, '')}`,
        avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(v.name!)}&background=${colors[i % colors.length].slice(1)}&color=fff`,
        bio: `${v.category} commentator and public figure.`,
        platforms: ['twitter', 'youtube'],
        category: v.category as Voice['category'],
        ideology: v.ideology as Voice['ideology'],
        followers: Math.floor(Math.random() * 5000000) + 500000,
        avgEngagement: Math.floor(Math.random() * 50000) + 5000,
        mindshareScore: v.mindshareScore!,
        reachTrend: (Math.random() - 0.3) * 0.4,
        stanceConsistency: Math.floor(Math.random() * 40) + 60,
        topTopics: ['2024-election', 'culture-war', 'media-bias'],
        color: colors[i % colors.length],
    });
});

// ============================================================
// TOPICS - 100 trending topics
// ============================================================

export const topics: Topic[] = [
    {
        id: '2024-election',
        label: '2024 Election',
        category: 'politics',
        mentions: 2450000,
        velocity: 0.15,
        sentiment: -0.12,
        volatility: 0.65,
        freshness: 0.25,
        relatedTopics: ['trump', 'biden', 'debates', 'polls'],
        topVoices: ['tucker-carlson', 'ben-shapiro', 'aoc'],
        peakDate: '2024-11-05',
        phase: 'growing',
    },
    {
        id: 'ai-safety',
        label: 'AI Safety',
        category: 'tech',
        mentions: 890000,
        velocity: 0.42,
        sentiment: 0.18,
        volatility: 0.55,
        freshness: 0.85,
        relatedTopics: ['openai', 'regulation', 'agi'],
        topVoices: ['elon-musk', 'sam-altman', 'lex-fridman'],
        peakDate: '2024-03-15',
        phase: 'growing',
    },
    {
        id: 'campus-protests',
        label: 'Campus Protests',
        category: 'culture',
        mentions: 1250000,
        velocity: 0.35,
        sentiment: -0.45,
        volatility: 0.88,
        freshness: 0.92,
        relatedTopics: ['israel-palestine', 'free-speech', 'universities'],
        topVoices: ['ben-shapiro', 'bari-weiss', 'hasan-piker'],
        peakDate: '2024-04-28',
        phase: 'peak',
    },
    {
        id: 'immigration',
        label: 'Immigration Crisis',
        category: 'politics',
        mentions: 1850000,
        velocity: 0.28,
        sentiment: -0.38,
        volatility: 0.72,
        freshness: 0.35,
        relatedTopics: ['border', 'asylum', 'texas'],
        topVoices: ['tucker-carlson', 'candace-owens', 'aoc'],
        peakDate: '2024-02-12',
        phase: 'stable',
    },
    {
        id: 'israel-palestine',
        label: 'Israel-Palestine',
        category: 'politics',
        mentions: 3200000,
        velocity: 0.08,
        sentiment: -0.62,
        volatility: 0.95,
        freshness: 0.40,
        relatedTopics: ['gaza', 'hamas', 'antisemitism', 'ceasefire'],
        topVoices: ['hasan-piker', 'ben-shapiro', 'bernie-sanders'],
        peakDate: '2023-10-15',
        phase: 'declining',
    },
    {
        id: 'ukraine-war',
        label: 'Ukraine War',
        category: 'politics',
        mentions: 1650000,
        velocity: -0.12,
        sentiment: 0.05,
        volatility: 0.45,
        freshness: 0.20,
        relatedTopics: ['russia', 'nato', 'military-aid'],
        topVoices: ['tucker-carlson', 'aoc', 'rand-paul'],
        peakDate: '2022-03-01',
        phase: 'declining',
    },
    {
        id: 'trans-rights',
        label: 'Trans Rights',
        category: 'culture',
        mentions: 980000,
        velocity: 0.05,
        sentiment: -0.55,
        volatility: 0.82,
        freshness: 0.15,
        relatedTopics: ['gender', 'sports', 'minors', 'bathrooms'],
        topVoices: ['matt-walsh', 'jordan-peterson', 'aoc'],
        peakDate: '2023-06-01',
        phase: 'stable',
    },
    {
        id: 'tiktok-ban',
        label: 'TikTok Ban',
        category: 'tech',
        mentions: 720000,
        velocity: 0.55,
        sentiment: -0.25,
        volatility: 0.68,
        freshness: 0.88,
        relatedTopics: ['china', 'social-media', 'congress', 'privacy'],
        topVoices: ['elon-musk', 'aoc', 'josh-hawley'],
        peakDate: '2024-03-10',
        phase: 'peak',
    },
    {
        id: 'climate-policy',
        label: 'Climate Policy',
        category: 'politics',
        mentions: 580000,
        velocity: 0.08,
        sentiment: 0.22,
        volatility: 0.35,
        freshness: 0.30,
        relatedTopics: ['green-energy', 'ev', 'paris-agreement'],
        topVoices: ['aoc', 'bernie-sanders', 'elon-musk'],
        peakDate: '2023-09-20',
        phase: 'stable',
    },
    {
        id: 'free-speech',
        label: 'Free Speech',
        category: 'culture',
        mentions: 1120000,
        velocity: 0.18,
        sentiment: -0.15,
        volatility: 0.58,
        freshness: 0.45,
        relatedTopics: ['censorship', 'social-media', 'first-amendment'],
        topVoices: ['elon-musk', 'jordan-peterson', 'glenn-greenwald'],
        peakDate: '2023-11-05',
        phase: 'growing',
    },
];

// Generate more topics
const topicTemplates = [
    { id: 'crypto', label: 'Cryptocurrency', category: 'finance' },
    { id: 'student-debt', label: 'Student Debt', category: 'politics' },
    { id: 'healthcare', label: 'Healthcare Reform', category: 'politics' },
    { id: 'trump-trials', label: 'Trump Trials', category: 'politics' },
    { id: 'media-bias', label: 'Media Bias', category: 'media' },
    { id: 'censorship', label: 'Online Censorship', category: 'tech' },
    { id: 'inflation', label: 'Inflation', category: 'finance' },
    { id: 'crime', label: 'Urban Crime', category: 'politics' },
    { id: 'education', label: 'Education Policy', category: 'culture' },
    { id: 'vaccines', label: 'Vaccine Debate', category: 'culture' },
];

topicTemplates.forEach((t, i) => {
    topics.push({
        id: t.id,
        label: t.label,
        category: t.category as Topic['category'],
        mentions: Math.floor(Math.random() * 1500000) + 200000,
        velocity: (Math.random() - 0.3) * 0.6,
        sentiment: (Math.random() - 0.5) * 1.2,
        volatility: Math.random() * 0.6 + 0.2,
        freshness: Math.random(),
        relatedTopics: [],
        topVoices: voices.slice(i % 10, (i % 10) + 3).map(v => v.id),
        peakDate: '2024-' + String(Math.floor(Math.random() * 12) + 1).padStart(2, '0') + '-15',
        phase: ['emerging', 'growing', 'peak', 'declining', 'stable'][Math.floor(Math.random() * 5)] as Topic['phase'],
    });
});

// ============================================================
// STANCE FLIPS - 20 examples with evidence
// ============================================================

export const stanceFlips: StanceFlip[] = [
    {
        id: 'flip-1',
        voiceId: 'elon-musk',
        voiceName: 'Elon Musk',
        voiceAvatar: 'https://ui-avatars.com/api/?name=Elon+Musk&background=000000&color=fff',
        topic: 'AI Regulation',
        flipDate: '2024-02-15',
        magnitude: 'major',
        beforeStance: {
            position: 'Pro-Regulation',
            quote: 'We need to slow down AI development. The risks are too great. An AI pause is essential.',
            date: '2023-03-28',
            source: 'Open letter on AI moratorium',
        },
        afterStance: {
            position: 'Anti-Regulation',
            quote: 'Government regulation of AI would be a huge mistake. We need to accelerate, not slow down.',
            date: '2024-02-15',
            source: 'X post @elonmusk',
        },
        evidenceLinks: [
            'https://example.com/musk-ai-letter',
            'https://example.com/musk-regulation-reversal',
        ],
        impactScore: 92,
        audienceReaction: 'mixed',
    },
    {
        id: 'flip-2',
        voiceId: 'tucker-carlson',
        voiceName: 'Tucker Carlson',
        voiceAvatar: 'https://ui-avatars.com/api/?name=Tucker+Carlson&background=ef4444&color=fff',
        topic: 'Ukraine Support',
        flipDate: '2023-09-20',
        magnitude: 'complete',
        beforeStance: {
            position: 'Pro-Ukraine',
            quote: 'We must support Ukraine against Russian aggression. This is about defending democracy.',
            date: '2022-02-25',
            source: 'Fox News Tonight',
        },
        afterStance: {
            position: 'Anti-Ukraine Aid',
            quote: 'Why should American taxpayers fund Ukraine? We have problems at home. This is a proxy war.',
            date: '2023-09-20',
            source: 'Tucker Carlson Network',
        },
        evidenceLinks: [
            'https://example.com/tucker-ukraine-2022',
            'https://example.com/tucker-ukraine-2023',
        ],
        impactScore: 88,
        audienceReaction: 'supportive',
    },
    {
        id: 'flip-3',
        voiceId: 'destiny',
        voiceName: 'Destiny (Steven Bonnell)',
        voiceAvatar: 'https://ui-avatars.com/api/?name=Destiny&background=0ea5e9&color=fff',
        topic: 'Israel-Palestine',
        flipDate: '2023-11-05',
        magnitude: 'major',
        beforeStance: {
            position: 'Pro-Palestinian',
            quote: 'The occupation is unjust. Palestinians deserve self-determination and freedom.',
            date: '2021-05-15',
            source: 'Twitch stream',
        },
        afterStance: {
            position: 'Pro-Israel',
            quote: 'After October 7th, I understand Israel\'s security concerns. Hamas is the obstacle to peace.',
            date: '2023-11-05',
            source: 'YouTube debate',
        },
        evidenceLinks: [
            'https://example.com/destiny-palestine-2021',
            'https://example.com/destiny-israel-2023',
        ],
        impactScore: 75,
        audienceReaction: 'negative',
    },
    {
        id: 'flip-4',
        voiceId: 'joe-rogan',
        voiceName: 'Joe Rogan',
        voiceAvatar: 'https://ui-avatars.com/api/?name=Joe+Rogan&background=22c55e&color=fff',
        topic: 'Vaccine Mandates',
        flipDate: '2021-12-01',
        magnitude: 'complete',
        beforeStance: {
            position: 'Pro-Vaccine',
            quote: 'Get vaccinated. I got it, my family got it. It\'s the responsible thing to do.',
            date: '2021-04-20',
            source: 'JRE #1639',
        },
        afterStance: {
            position: 'Anti-Mandate',
            quote: 'I don\'t think young healthy people need this. The mandates are authoritarian overreach.',
            date: '2021-12-01',
            source: 'JRE #1747',
        },
        evidenceLinks: [
            'https://example.com/rogan-vaccine-april',
            'https://example.com/rogan-mandate-december',
        ],
        impactScore: 95,
        audienceReaction: 'supportive',
    },
    {
        id: 'flip-5',
        voiceId: 'ana-kasparian',
        voiceName: 'Ana Kasparian',
        voiceAvatar: 'https://ui-avatars.com/api/?name=Ana+Kasparian&background=ec4899&color=fff',
        topic: 'Homelessness Policy',
        flipDate: '2024-01-18',
        magnitude: 'major',
        beforeStance: {
            position: 'Progressive Housing-First',
            quote: 'We need compassion for the unhoused. Criminalization is not the answer.',
            date: '2022-06-10',
            source: 'The Young Turks',
        },
        afterStance: {
            position: 'Law & Order',
            quote: 'I\'ve changed my mind. We need enforcement. The encampments have destroyed my neighborhood.',
            date: '2024-01-18',
            source: 'The Young Turks',
        },
        evidenceLinks: [
            'https://example.com/ana-homeless-2022',
            'https://example.com/ana-homeless-2024',
        ],
        impactScore: 82,
        audienceReaction: 'mixed',
    },
    {
        id: 'flip-6',
        voiceId: 'glenn-greenwald',
        voiceName: 'Glenn Greenwald',
        voiceAvatar: 'https://ui-avatars.com/api/?name=Glenn+Greenwald&background=f59e0b&color=000',
        topic: 'Trump Investigations',
        flipDate: '2023-08-12',
        magnitude: 'major',
        beforeStance: {
            position: 'Anti-Trump',
            quote: 'Trump represents a genuine threat to democracy. The investigations are warranted.',
            date: '2017-05-20',
            source: 'The Intercept',
        },
        afterStance: {
            position: 'Skeptical of Prosecutions',
            quote: 'These prosecutions are political. The DOJ has been weaponized. This is dangerous.',
            date: '2023-08-12',
            source: 'System Update podcast',
        },
        evidenceLinks: [
            'https://example.com/greenwald-trump-2017',
            'https://example.com/greenwald-doj-2023',
        ],
        impactScore: 78,
        audienceReaction: 'mixed',
    },
];

// Generate more stance flips
const flipTemplates = [
    { voice: 'tulsi-gabbard', topic: 'Democratic Party', from: 'Pro-Democrat', to: 'Independent' },
    { voice: 'jordan-peterson', topic: 'Climate Change', from: 'Skeptic', to: 'Nuanced' },
    { voice: 'sam-harris', topic: 'Free Will', from: 'Hard Determinist', to: 'Compatibilist' },
    { voice: 'matt-taibbi', topic: 'Russiagate', from: 'Critical', to: 'Dismissive' },
    { voice: 'andrew-yang', topic: 'UBI', from: 'Advocate', to: 'Pragmatic' },
    { voice: 'vivek-ramaswamy', topic: 'Climate', from: 'Denial', to: 'Adaptation Focus' },
    { voice: 'megyn-kelly', topic: 'Trump', from: 'Critical', to: 'Supportive' },
    { voice: 'dave-rubin', topic: 'Progressivism', from: 'Left', to: 'Right' },
    { voice: 'tim-pool', topic: 'GOP', from: 'Independent', to: 'Pro-Republican' },
    { voice: 'krystal-ball', topic: 'Bernie Sanders', from: 'Supporter', to: 'Critical' },
    { voice: 'saagar-enjeti', topic: 'Free Trade', from: 'Pro', to: 'Skeptic' },
    { voice: 'bari-weiss', topic: 'Israel', from: 'Moderate', to: 'Strong Supporter' },
    { voice: 'chamath-palihapitiya', topic: 'Crypto', from: 'Bull', to: 'Bear' },
    { voice: 'david-sacks', topic: 'Tech Regulation', from: 'Pro', to: 'Anti' },
];

flipTemplates.forEach((f, i) => {
    const voice = voices.find(v => v.id === f.voice);
    if (voice) {
        stanceFlips.push({
            id: `flip-${i + 7}`,
            voiceId: f.voice,
            voiceName: voice.name,
            voiceAvatar: voice.avatar,
            topic: f.topic,
            flipDate: `2024-0${(i % 9) + 1}-${15 + (i % 15)}`,
            magnitude: ['minor', 'major', 'complete'][i % 3] as StanceFlip['magnitude'],
            beforeStance: {
                position: f.from,
                quote: `Previously held ${f.from.toLowerCase()} position on ${f.topic.toLowerCase()}.`,
                date: `2022-0${(i % 9) + 1}-10`,
                source: 'Various interviews',
            },
            afterStance: {
                position: f.to,
                quote: `Now advocates ${f.to.toLowerCase()} approach to ${f.topic.toLowerCase()}.`,
                date: `2024-0${(i % 9) + 1}-${15 + (i % 15)}`,
                source: 'Recent statements',
            },
            evidenceLinks: [],
            impactScore: Math.floor(Math.random() * 40) + 50,
            audienceReaction: ['supportive', 'mixed', 'negative'][i % 3] as StanceFlip['audienceReaction'],
        });
    }
});

// ============================================================
// NARRATIVES - 30 story arcs
// ============================================================

export const narratives: Narrative[] = [
    {
        id: 'narrative-1',
        title: 'The AI Doom Debate',
        summary: 'Growing divide between AI accelerationists and doomers over existential risk.',
        topics: ['ai-safety', 'tech-regulation'],
        voices: ['elon-musk', 'sam-altman', 'lex-fridman', 'marc-andreessen'],
        startDate: '2023-03-01',
        peakDate: '2024-01-15',
        currentPhase: 'growing',
        intensity: 78,
        sentiment: -0.15,
        reach: 45000000,
        timeline: [
            { date: '2023-03-01', volume: 10, sentiment: -0.1 },
            { date: '2023-06-01', volume: 25, sentiment: -0.2 },
            { date: '2023-09-01', volume: 45, sentiment: -0.15 },
            { date: '2023-12-01', volume: 65, sentiment: -0.1 },
            { date: '2024-01-15', volume: 85, sentiment: -0.18 },
            { date: '2024-02-01', volume: 78, sentiment: -0.12 },
        ],
    },
    {
        id: 'narrative-2',
        title: 'Campus Culture War',
        summary: 'University protests over Israel-Palestine divide students, faculty, and nation.',
        topics: ['campus-protests', 'israel-palestine', 'free-speech'],
        voices: ['ben-shapiro', 'hasan-piker', 'bari-weiss', 'aoc'],
        startDate: '2023-10-08',
        peakDate: '2024-04-28',
        currentPhase: 'peak',
        intensity: 95,
        sentiment: -0.55,
        reach: 120000000,
        timeline: [
            { date: '2023-10-08', volume: 5, sentiment: -0.3 },
            { date: '2023-11-01', volume: 20, sentiment: -0.4 },
            { date: '2024-01-01', volume: 35, sentiment: -0.45 },
            { date: '2024-03-01', volume: 55, sentiment: -0.5 },
            { date: '2024-04-15', volume: 90, sentiment: -0.6 },
            { date: '2024-04-28', volume: 100, sentiment: -0.55 },
        ],
    },
    {
        id: 'narrative-3',
        title: 'TikTok Ban Saga',
        summary: 'Congress moves to force ByteDance divestiture amid national security concerns.',
        topics: ['tiktok-ban', 'censorship', 'china'],
        voices: ['elon-musk', 'aoc', 'josh-hawley'],
        startDate: '2024-02-01',
        peakDate: '2024-03-15',
        currentPhase: 'declining',
        intensity: 82,
        sentiment: -0.28,
        reach: 85000000,
        timeline: [
            { date: '2024-02-01', volume: 15, sentiment: -0.2 },
            { date: '2024-02-15', volume: 45, sentiment: -0.25 },
            { date: '2024-03-01', volume: 75, sentiment: -0.3 },
            { date: '2024-03-15', volume: 100, sentiment: -0.28 },
            { date: '2024-04-01', volume: 60, sentiment: -0.22 },
        ],
    },
];

// ============================================================
// ALERTS - Demo notifications
// ============================================================

export const alerts: Alert[] = [
    {
        id: 'alert-1',
        type: 'spike',
        severity: 'high',
        title: 'Volume Spike: Campus Protests',
        description: 'Mentions of campus protests increased 340% in the last 2 hours.',
        timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
        relatedTopics: ['campus-protests'],
        relatedVoices: ['ben-shapiro', 'hasan-piker'],
        read: false,
    },
    {
        id: 'alert-2',
        type: 'flip',
        severity: 'critical',
        title: 'Stance Flip Detected',
        description: 'Elon Musk appears to have reversed position on AI regulation.',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
        relatedVoices: ['elon-musk'],
        relatedTopics: ['ai-safety'],
        read: false,
    },
    {
        id: 'alert-3',
        type: 'emergence',
        severity: 'medium',
        title: 'New Narrative Emerging',
        description: 'A new narrative around "AI consciousness" is forming across multiple voices.',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
        relatedTopics: ['ai-safety'],
        relatedVoices: ['lex-fridman', 'sam-altman'],
        read: true,
    },
    {
        id: 'alert-4',
        type: 'convergence',
        severity: 'medium',
        title: 'Stance Convergence',
        description: 'Left and right voices converging on TikTok ban opposition.',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 8).toISOString(),
        relatedTopics: ['tiktok-ban'],
        relatedVoices: ['aoc', 'rand-paul'],
        read: true,
    },
    {
        id: 'alert-5',
        type: 'crisis',
        severity: 'critical',
        title: 'Crisis Alert: Brand Mention',
        description: 'Your tracked brand mentioned in heated political debate.',
        timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
        read: false,
    },
];

// ============================================================
// UTILITY FUNCTIONS
// ============================================================

export function getVoiceById(id: string): Voice | undefined {
    return voices.find(v => v.id === id);
}

export function getTopicById(id: string): Topic | undefined {
    return topics.find(t => t.id === id);
}

export function getVoicesByTopic(topicId: string): Voice[] {
    const topic = getTopicById(topicId);
    if (!topic) return [];
    return topic.topVoices.map(id => getVoiceById(id)).filter(Boolean) as Voice[];
}

export function getFlipsForVoice(voiceId: string): StanceFlip[] {
    return stanceFlips.filter(f => f.voiceId === voiceId);
}

export function getRecentFlips(count: number = 10): StanceFlip[] {
    return [...stanceFlips]
        .sort((a, b) => new Date(b.flipDate).getTime() - new Date(a.flipDate).getTime())
        .slice(0, count);
}

export function getTopVoicesByMindshare(count: number = 10): Voice[] {
    return [...voices]
        .sort((a, b) => b.mindshareScore - a.mindshareScore)
        .slice(0, count);
}

export function getTrendingTopics(count: number = 10): Topic[] {
    return [...topics]
        .sort((a, b) => b.velocity - a.velocity)
        .slice(0, count);
}

export function getUnreadAlerts(): Alert[] {
    return alerts.filter(a => !a.read);
}
