'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import type { Route } from 'next';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';

// Mock Data for Search
const MOCK_DATA = {
    voices: [
        { id: 'candace', label: 'Candace Owens', subtext: 'Commentator • 212K Reach', url: '/profile/candace', type: 'voice' },
        { id: 'tucker', label: 'Tucker Carlson', subtext: 'Commentator • 198K Reach', url: '/profile/tucker', type: 'voice' },
        { id: 'rogan', label: 'Joe Rogan', subtext: 'Influencer • 156K Reach', url: '/profile/rogan', type: 'voice' },
        { id: 'shapiro', label: 'Ben Shapiro', subtext: 'Commentator • 138K Reach', url: '/profile/shapiro', type: 'voice' },
        { id: 'musk', label: 'Elon Musk', subtext: 'Influencer • 320K Reach', url: '/profile/musk', type: 'voice' },
    ],
    topics: [
        { id: 'immigration', label: 'Immigration', subtext: 'High Activity • Trending', url: '/topics/immigration', type: 'topic' },
        { id: 'ai', label: 'AI Safety', subtext: 'Emerging • Tech', url: '/topics/ai', type: 'topic' },
        { id: 'ukraine', label: 'Ukraine Aid', subtext: 'Controversial • Politics', url: '/topics/ukraine', type: 'topic' },
        { id: 'crypto', label: 'Crypto Regulation', subtext: 'Finance • Policy', url: '/topics/crypto', type: 'topic' },
    ],
    pages: [
        { id: 'dashboard', label: 'Dashboard', subtext: 'Main Overview', url: '/dashboard', type: 'page' },
        { id: 'voices', label: 'Voices Leaderboard', subtext: 'All Voices', url: '/voices', type: 'page' },
        { id: 'ai-insights', label: 'AI Insights', subtext: 'Predictions & Analysis', url: '/ai-insights', type: 'page' },
    ]
};

interface SearchResult {
    id: string;
    type: string;
    label: string;
    subtext: string;
    url: string;
}

export function Search() {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<SearchResult[]>([]);
    const [isOpen, setIsOpen] = useState(false);
    const [selectedIndex, setSelectedIndex] = useState(-1);
    const containerRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const router = useRouter();

    // Close on click outside
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Keyboard shortcut to focus
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
                e.preventDefault();
                inputRef.current?.focus();
            }
            if (e.key === 'Escape') {
                setIsOpen(false);
                inputRef.current?.blur();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    const handleSearch = (value: string) => {
        setQuery(value);
        setSelectedIndex(-1);

        if (value.length < 2) {
            setResults([]);
            setIsOpen(false);
            return;
        }

        setIsOpen(true);
        const lowerQuery = value.toLowerCase();

        const filteredVoices = MOCK_DATA.voices.filter(item =>
            item.label.toLowerCase().includes(lowerQuery) || item.subtext.toLowerCase().includes(lowerQuery)
        );
        const filteredTopics = MOCK_DATA.topics.filter(item =>
            item.label.toLowerCase().includes(lowerQuery)
        );
        const filteredPages = MOCK_DATA.pages.filter(item =>
            item.label.toLowerCase().includes(lowerQuery)
        );

        setResults([...filteredPages, ...filteredVoices, ...filteredTopics]);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (!isOpen) return;

        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setSelectedIndex(prev => (prev < results.length - 1 ? prev + 1 : prev));
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setSelectedIndex(prev => (prev > 0 ? prev - 1 : prev));
        } else if (e.key === 'Enter') {
            e.preventDefault();
            if (selectedIndex >= 0 && results[selectedIndex]) {
                router.push(results[selectedIndex].url as Route);
                setIsOpen(false);
                setQuery('');
            }
        }
    };

    return (
        <div ref={containerRef} className="relative z-50">
            <motion.div
                className={`relative flex items-center bg-white/5 border transition-all rounded-full px-4 py-2 ${isOpen ? 'bg-white/10 border-blue-500/50 w-72' : 'border-white/10 focus-within:bg-white/10 focus-within:border-blue-500/50 w-64 focus-within:w-72'
                    }`}
                layout
            >
                <div className="mr-3 text-white/40">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M21 21L15 15M17 10C17 13.866 13.866 17 10 17C6.13401 17 3 13.866 3 10C3 6.13401 6.13401 3 10 3C13.866 3 17 6.13401 17 10Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                </div>
                <input
                    ref={inputRef}
                    type="text"
                    value={query}
                    placeholder="Search..."
                    className="bg-transparent border-none text-sm text-white placeholder:text-white/30 focus:outline-none w-full"
                    onChange={(e) => handleSearch(e.target.value)}
                    onKeyDown={handleKeyDown}
                    onFocus={() => { if (query.length >= 2) setIsOpen(true); }}
                />
                <div className="hidden md:flex items-center gap-1 ml-2">
                    <span className="text-[10px] bg-white/10 text-white/40 px-1.5 py-0.5 rounded border border-white/5">⌘K</span>
                </div>
            </motion.div>

            <AnimatePresence>
                {isOpen && (results.length > 0 || query.length >= 2) && (
                    <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        transition={{ duration: 0.2 }}
                        className="absolute top-full left-0 mt-3 w-80 bg-[#0a0a0a]/95 backdrop-blur-2xl border border-white/10 rounded-xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.5)] flex flex-col"
                    >
                        {results.length > 0 ? (
                            <div className="py-2 max-h-[400px] overflow-y-auto custom-scrollbar">
                                {results.map((result, index) => (
                                    <Link
                                        key={`${result.type}-${result.id}`}
                                        href={result.url as Route}
                                        onClick={() => {
                                            setIsOpen(false);
                                            setQuery('');
                                        }}
                                        className={`flex items-center gap-3 px-4 py-3 transition-colors ${index === selectedIndex ? 'bg-white/10' : 'hover:bg-white/5'
                                            }`}
                                        onMouseEnter={() => setSelectedIndex(index)}
                                    >
                                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold shadow-lg ${result.type === 'voice' ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30' :
                                            result.type === 'topic' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                                                'bg-white/10 text-white/60 border border-white/10'
                                            }`}>
                                            {result.type === 'voice' ? '👤' : result.type === 'topic' ? '#️⃣' : '📄'}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="text-sm font-medium text-white truncate">
                                                {result.label}
                                            </div>
                                            <div className="text-xs text-white/40 truncate">
                                                {result.subtext}
                                            </div>
                                        </div>
                                        {index === selectedIndex && (
                                            <div className="text-white/20 text-xs">
                                                ↵
                                            </div>
                                        )}
                                    </Link>
                                ))}
                            </div>
                        ) : (
                            <div className="p-8 text-center text-white/30">
                                <div className="mb-2 text-2xl">🔍</div>
                                <div className="text-xs">No results found for &quot;{query}&quot;</div>
                            </div>
                        )}

                        <div className="px-3 py-2 bg-white/[0.02] border-t border-white/5 text-[10px] text-white/20 flex justify-between">
                            <span>Search voices, topics, pages</span>
                            <span>Esc to close</span>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
