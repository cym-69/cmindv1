'use client';

import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BubbleData } from '@/components/charts/PackedBubbleChart';
import { TreemapData } from '@/components/charts/TopicTreemap';
import { generateDemoTimelineData, demoTimelineEvents } from '@/components/charts/PremiumMomentumTimeline';
import { demoFlowNodes, demoFlowEdges } from '@/components/charts/CulturalFlowNetwork';
import { RankedList } from '@/components/dashboard/RankedList';
import { ActivityFeed } from '@/components/dashboard/ActivityFeed';
import { TrendBar } from '@/components/dashboard/TrendBar';
import { ClusterAttractionPanel, generateDemoAttractionData } from '@/components/dashboard/ClusterAttractionPanel';
import { TopicDetailModal } from '@/components/dashboard/TopicDetailModal';
import { MainNavigation } from '@/components/layout/MainNavigation';
import { FixedBottomNav } from '@/components/ui/PremiumComponents';
import { DataTable } from '@/components/dashboard/DataTable';
import { IntelligenceFeed } from '@/components/intelligence/IntelligenceFeed';
import { LiquidGlassButton, LiquidGlassCard } from '@/components/animated';
import dynamic from 'next/dynamic';
import { useSimulationStore } from '@/lib/store/simulationStore';
import { WelcomeModal } from '@/components/onboarding/WelcomeModal';

const AttentionFlowScene = dynamic(() => import('@/components/visualizations/3d/AttentionFlowScene'), { ssr: false });
const TopicBubbleField = dynamic(() => import('@/components/charts/TopicBubbleField').then(mod => mod.TopicBubbleField), { ssr: false });
const TopicTreemap = dynamic(() => import('@/components/charts/TopicTreemap').then(mod => mod.TopicTreemap), { ssr: false });
import { HolographicGlobe } from '@/components/visualizations/HolographicGlobe';
const PremiumMomentumTimeline = dynamic(() => import('@/components/charts/PremiumMomentumTimeline').then(mod => mod.PremiumMomentumTimeline), { ssr: false });
const PremiumFlowNetwork = dynamic(() => import('@/components/charts/CulturalFlowNetwork').then(mod => mod.PremiumFlowNetwork), { ssr: false });
import { getVoiceLocation } from '@/lib/locationUtils';

const categoryColors: Record<string, string> = {
  politics: '#ef4444',
  media: '#f97316',
  tech: '#3b82f6',
  culture: '#8b5cf6',
};

// Generate deterministic sparkline based on seed
const generateSparkline = (seed: string) => {
  let h = 0xdeadbeef;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 2654435761);
  const rand = () => {
    h = Math.imul(h ^ (h >>> 17), 597399067);
    return ((h >>> 0) / 4294967296);
  };
  return Array.from({ length: 12 }, () => rand() * 100);
};

type VizMode = 'bubbles' | 'treemap' | 'stream' | 'flow' | '3d' | 'table';

export default function Dashboard() {
  const { topics, voices, events, globalMetrics, tick, initialize } = useSimulationStore();

  const [detailTopic, setDetailTopic] = useState<BubbleData | null>(null);
  const [hoveredTopic, setHoveredTopic] = useState<BubbleData | null>(null);
  const [colorMode, setColorMode] = useState<'sentiment' | 'category'>('category');
  const [vizMode, setVizMode] = useState<VizMode>('flow');
  const [showNoise, setShowNoise] = useState(true);

  // Initialize and Tick
  useEffect(() => {
    initialize();
    const interval = setInterval(tick, 2000); // 2-second tick for live feel
    return () => clearInterval(interval);
  }, [initialize, tick]);

  // Transform Store Topics to BubbleData
  const bubbleData: BubbleData[] = useMemo(() => topics.map(t => ({
    id: t.id,
    label: t.label,
    value: t.value,
    velocity: t.velocity,
    sentiment: t.sentiment,
    category: t.category,
    volatility: t.volatility,
    freshness: t.freshness,
    audienceProfile: t.audienceProfile,
    historicalAudience: t.historicalAudience,
  })), [topics]);

  // Cluster attraction data (static/demo for now)
  const attractionData = useMemo(() => generateDemoAttractionData(), []);

  // Treemap data
  const treemapData: TreemapData[] = useMemo(() => {
    const maxValue = Math.max(...topics.map(t => t.value));
    return topics.map(t => ({
      id: t.id,
      name: t.label,
      label: t.label,
      value: t.value,
      category: t.category,
      velocity: t.velocity,
      volatility: t.volatility,
      dominance: t.value / maxValue,
      historicalValues: t.historicalAudience?.map(v => v * (t.value / 1000)) ||
        Array.from({ length: 7 }, (_, i) => (t.value / 1000) * (0.7 + i * 0.05)),
      audienceSegments: t.audienceProfile ? {
        conservative: t.audienceProfile[0],
        liberal: t.audienceProfile[1],
        young: t.audienceProfile[2],
        urban: t.audienceProfile[4],
      } : undefined,
    }));
  }, [topics]);

  // KPI Cards
  const kpiData = useMemo(() => [
    {
      label: 'Total Mentions',
      value: (globalMetrics.totalMentions / 1000000).toFixed(2) + 'M',
      change: '+12.3% vs yesterday',
      changeType: 'positive' as const,
      sparkline: generateSparkline("total-mentions"),
    },
    {
      label: 'Active Topics',
      value: globalMetrics.activeTopics.toString(),
      change: '+2 since 6h ago',
      changeType: 'positive' as const,
      sparkline: generateSparkline("active-topics"),
    },
    {
      label: 'Avg Sentiment',
      value: globalMetrics.avgSentiment.toFixed(2),
      change: 'Slightly negative',
      changeType: 'negative' as const,
      sparkline: generateSparkline("avg-sentiment"),
    },
    {
      label: 'Velocity',
      value: globalMetrics.velocity + '/min',
      change: 'Accelerating',
      changeType: 'positive' as const,
      sparkline: generateSparkline("velocity"),
    },
  ], [globalMetrics]);

  // Ranked Topics
  const rankedTopics = useMemo(() =>
    [...topics]
      .sort((a, b) => b.value - a.value)
      .slice(0, 10)
      .map((t, i) => ({
        id: t.id,
        rank: i + 1,
        label: t.label,
        value: (t.value / 1000).toFixed(0) + 'K',
        change: t.velocity > 0 ? '↑' : '↓',
        color: categoryColors[t.category],
        changeValue: Math.abs(t.velocity * 100).toFixed(0) + '%'
      })),
    [topics]);

  // Trend Bar Data
  const trendData = useMemo(() =>
    [...topics]
      .filter(t => Math.abs(t.velocity) > 0.1)
      .sort((a, b) => b.velocity - a.velocity)
      .slice(0, 6)
      .map((t, i) => {
        const seed = t.id.charCodeAt(0);
        const isPos = seed % 2 === 0;
        return {
          id: `trend-${i}`,
          label: t.label,
          change: `${isPos ? '+' : '-'}${Math.floor((seed % 20) + 10)}%`,
          changeType: isPos ? 'positive' as const : 'negative' as const,
          sparkline: generateSparkline(t.id)
        };
      }),
    [topics]);

  // Voices Data for List (Transform from Store)
  const rankedVoices = useMemo(() =>
    voices.map(v => ({
      id: v.id,
      label: v.label,
      value: (v.followers / 1000000).toFixed(1) + 'M',
      change: v.change,
      changeType: v.changeType as 'positive' | 'negative' | 'neutral',
      color: categoryColors[v.category.toLowerCase()] || '#8b5cf6',
      subtitle: v.category
    })).sort((a, b) => parseFloat(b.value) - parseFloat(a.value)),
    [voices]);

  // Related voices for modal
  const getRelatedVoices = (topicId: string) => {
    return voices
      .filter((_, i) => (topicId.length + i) % 2 === 0)
      .slice(0, 3)
      .map(v => ({
        id: v.id,
        name: v.label,
        mentions: v.followers / 10000,
        sentiment: Math.random() * 2 - 1
      }));
  };


  // Map Voices to Globe Points (Live Data)
  const globePoints = useMemo(() => {
    return voices.map(v => {
      const loc = getVoiceLocation(v.id);
      return {
        id: v.id,
        label: v.label,
        lat: loc.lat,
        lng: loc.lng,
        value: v.followers / 10000,
        category: v.category.toLowerCase(),
        description: `${v.platform} • ${v.change}`,
        trend: v.changeType === 'positive' ? 'up' : v.changeType === 'negative' ? 'down' : 'stable' as 'up' | 'down' | 'stable'
      };
    });
  }, [voices]);

  // Viz Options
  const vizOptions = useMemo<{ id: VizMode; icon: string; label?: string }[]>(() => [
    { id: 'bubbles', icon: '⚪' },
    { id: 'treemap', icon: '🔲' },
    { id: 'stream', icon: '≋' },
    { id: 'flow', icon: '🌊', label: 'Flow' },
    { id: '3d', icon: '🪐', label: '3D' },
    { id: 'table', icon: '📋', label: 'Table' },
  ], []);

  // 3D Viz Nodes (for AttentionFlowScene)
  const vizNodes = useMemo(() => {
    const nodes: Record<string, { label: string; sub: string; x: number; y: number; color: number; value: number; desc: string }> = {};
    const categoryPositions: Record<string, { baseX: number; baseY: number }> = {
      politics: { baseX: -15, baseY: 8 },
      tech: { baseX: 15, baseY: 8 },
      media: { baseX: -15, baseY: -8 },
      culture: { baseX: 15, baseY: -8 },
    };
    const categoryIndex: Record<string, number> = {};

    topics.forEach(t => {
      const catPos = categoryPositions[t.category] || { baseX: 0, baseY: 0 };
      const idx = categoryIndex[t.category] || 0;
      categoryIndex[t.category] = idx + 1;
      const offsetX = (idx % 3) * 6 - 6;
      const offsetY = Math.floor(idx / 3) * 5 - 2.5;

      nodes[t.id] = {
        label: t.label,
        sub: t.category,
        x: catPos.baseX + offsetX,
        y: catPos.baseY + offsetY,
        color: parseInt(categoryColors[t.category].replace('#', '0x')),
        value: t.value > 100000 ? 8 : Math.max(3, t.value / 20000),
        desc: t.description
      };
    });
    return nodes;
  }, [topics]);

  // 3D Viz Flows
  const vizFlows = useMemo(() => {
    const flows: Array<{ from: string, to: string, weight: number }> = [];
    const cats = ['politics', 'tech', 'media', 'culture'];
    cats.forEach(cat => {
      const inCat = topics.filter(t => t.category === cat);
      for (let i = 0; i < inCat.length - 1; i++) {
        const weight = (inCat[i].id.length % 3) + 1;
        flows.push({ from: inCat[i].id, to: inCat[i + 1].id, weight });
      }
      if (inCat.length > 1) {
        flows.push({ from: inCat[inCat.length - 1].id, to: inCat[0].id, weight: 2 });
      }
    });
    return flows;
  }, [topics]);

  // 3D Globe Nodes (for PremiumFlowNetwork)
  const { flowNodes, flowLinks } = useMemo(() => {
    // Transform topics into FlowNodes
    const nodes = topics.map(t => ({
      id: t.id,
      label: t.label,
      type: 'topic' as const,
      influence: t.value / 200000, // Normalize roughly 0-1
      momentum: t.velocity / 2 // Normalize roughly -1 to 1
    }));

    // Generate links based on category relationships
    const links = [];
    for (let i = 0; i < nodes.length; i++) {
      // Link to next node in same category
      const target = nodes.find((n, idx) => idx > i && topics[idx].category === topics[i].category);
      if (target) {
        links.push({
          source: nodes[i].id,
          target: target.id,
          weight: Math.random() * 0.5 + 0.5,
          sentiment: (nodes[i].momentum || 0)
        });
      }

      // Random cross-category links
      if (Math.random() > 0.7) {
        const randomTarget = nodes[Math.floor(Math.random() * nodes.length)];
        if (randomTarget.id !== nodes[i].id) {
          links.push({
            source: nodes[i].id,
            target: randomTarget.id,
            weight: Math.random() * 0.3,
            sentiment: 0
          });
        }
      }
    }

    return { flowNodes: nodes, flowLinks: links };
  }, [topics]);

  return (
    <div className="min-h-screen bg-black text-white premium-grid-bg">
      <WelcomeModal />
      <div className="animated-gradient-mesh" />
      <MainNavigation />
      <FixedBottomNav
        items={vizOptions.map(opt => ({
          id: opt.id,
          icon: <span>{opt.icon}</span>,
          label: opt.label || opt.id,
        }))}
        activeId={vizMode}
        onItemClick={(id) => setVizMode(id as VizMode)}
      />

      <div className="pt-24 p-6 pb-24">
        <div className="mb-6">
          <TrendBar trends={trendData} />
        </div>

        <div className="space-y-6">
          {/* KPI Row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {kpiData.map((kpi, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="p-4 rounded-xl bg-black/60 backdrop-blur-xl border border-white/[0.08] hover:border-white/15 transition-all"
              >
                <div className="flex items-start justify-between mb-2">
                  <span className="text-white/50 text-xs font-medium uppercase tracking-wider">
                    {kpi.label}
                  </span>
                </div>
                <div className="text-2xl font-bold text-white tabular-nums">
                  {kpi.value}
                </div>
                {kpi.change && (
                  <div className={`text-xs font-medium mt-1 ${kpi.changeType === 'positive' ? 'text-green-400' :
                    kpi.changeType === 'negative' ? 'text-red-400' : 'text-white/40'
                    }`}>
                    {kpi.changeType === 'positive' && '↑ '}
                    {kpi.changeType === 'negative' && '↓ '}
                    {kpi.change}
                  </div>
                )}
              </motion.div>
            ))}
          </div>

          <div className="grid grid-cols-12 gap-6">
            {/* Visualization Panel */}
            <div className="col-span-12 lg:col-span-8">
              <LiquidGlassCard className="p-6 min-h-[600px]">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-4">
                    <h2 className="text-white/70 text-xs font-semibold uppercase tracking-wider">
                      {vizMode === 'bubbles' && 'Topic Landscape'}
                      {vizMode === 'treemap' && 'Mindshare Distribution'}
                      {vizMode === 'stream' && 'Momentum Over Time'}
                      {vizMode === 'flow' && 'Mindshare Flow'}
                      {vizMode === '3d' && 'Attention Ecology'}
                      {vizMode === 'table' && 'Market Overview'}
                    </h2>
                    <div className="flex items-center gap-2">
                      <LiquidGlassButton
                        onClick={() => setShowNoise(!showNoise)}
                        size="sm"
                        variant={showNoise ? 'primary' : 'ghost'}
                        enableSpecular
                      >
                        4D/5D
                      </LiquidGlassButton>
                      <div className="flex items-center gap-1 p-1 rounded-xl bg-black/50 border border-white/[0.04]">
                        <LiquidGlassButton
                          onClick={() => setColorMode('category')}
                          size="sm"
                          variant={colorMode === 'category' ? 'secondary' : 'ghost'}
                        >
                          Category
                        </LiquidGlassButton>
                        <LiquidGlassButton
                          onClick={() => setColorMode('sentiment')}
                          size="sm"
                          variant={colorMode === 'sentiment' ? 'secondary' : 'ghost'}
                        >
                          Sentiment
                        </LiquidGlassButton>
                      </div>
                    </div>
                  </div>
                  {hoveredTopic && (
                    <div className="text-xs text-white/50">
                      <span className="text-white font-medium">{hoveredTopic.label}</span>
                      <span className="mx-2">•</span>
                      <span>{(hoveredTopic.value / 1000).toFixed(0)}K mentions</span>
                      <span className="mx-2">•</span>
                      <span className={hoveredTopic.velocity > 0 ? 'text-green-400' : 'text-red-400'}>
                        {hoveredTopic.velocity > 0 ? '+' : ''}{(hoveredTopic.velocity * 100).toFixed(0)}%
                      </span>
                    </div>
                  )}
                </div>

                {/* Row 2: Flow Network & 3D Globe - Equal Height & Liquid Glass */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 relative z-10">
                  {/* Flow Network */}
                  <LiquidGlassCard className="h-[550px] flex flex-col border-blue-500/20 shadow-[0_0_100px_rgba(59,130,246,0.1)]">
                    <div className="absolute top-6 left-6 z-20 pointer-events-none">
                      <h3 className="text-xl font-bold text-white mb-1">Cultural Flow Network</h3>
                      <p className="text-sm text-white/50">Real-time narrative propagation paths</p>
                    </div>
                    <div className="flex-1 w-full h-full">
                      <PremiumFlowNetwork
                        nodes={flowNodes}
                        edges={flowLinks}
                        width={800} // Responsive width handling handled by component or container
                        height={550}
                      />
                    </div>
                  </LiquidGlassCard>

                  {/* 3D Globe */}
                  <LiquidGlassCard className="h-[550px] relative overflow-hidden flex flex-col border-purple-500/20 shadow-[0_0_100px_rgba(139,92,246,0.1)]">
                    <div className="absolute top-6 left-6 z-20 pointer-events-none">
                      <h3 className="text-xl font-bold text-white mb-1">Global Influence Map</h3>
                      <p className="text-sm text-white/50">Live voice activity & stance tracking</p>
                    </div>
                    <div className="flex-1 w-full h-full -mt-10"> {/* Negative margin to pull globe up slightly */}
                      <HolographicGlobe
                        points={globePoints}
                        height={600}
                        className="h-full w-full border-none bg-transparent"
                        autoRotate={true}
                      />
                    </div>
                  </LiquidGlassCard>
                </div>
                <div className="flex-1 w-full relative min-h-[500px]">
                  {vizMode === '3d' && (
                    <div className="absolute inset-0 z-10">
                      <AttentionFlowScene nodes={vizNodes} flows={vizFlows} />
                    </div>
                  )}

                  {vizMode === 'table' && (
                    <div className="absolute inset-0 z-10 p-4">
                      <DataTable
                        data={bubbleData}
                        onRowClick={(item) => setDetailTopic(item)}
                      />
                    </div>
                  )}

                  {vizMode !== '3d' && vizMode !== 'table' && (
                    <>
                      <AnimatePresence mode="wait">
                        {vizMode === 'bubbles' && (
                          <motion.div
                            key="bubbles"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.3 }}
                            className="h-full"
                          >
                            <TopicBubbleField
                              data={bubbleData.map(d => ({
                                ...d,
                                mentions: d.value,
                                category: d.category as 'politics' | 'tech' | 'culture' | 'media' | 'social'
                              }))}
                              width={800}
                              height={500}
                              onTopicClick={(topic) => {
                                const original = bubbleData.find(t => t.id === topic.id);
                                if (original) setDetailTopic(original);
                              }}
                            />
                          </motion.div>
                        )}
                        {vizMode === 'treemap' && (
                          <motion.div
                            key="treemap"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.3 }}
                            className="h-full"
                          >
                            <TopicTreemap
                              data={treemapData}
                              onNodeClick={(node) => setDetailTopic(bubbleData.find(t => t.id === node.id) || null)}
                            />
                          </motion.div>
                        )}
                        {vizMode === 'stream' && (
                          <motion.div
                            key="stream"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.3 }}
                            className="h-full"
                          >
                            <PremiumMomentumTimeline
                              series={generateDemoTimelineData()}
                              events={demoTimelineEvents}
                              width={1000}
                              height={350}
                            />
                          </motion.div>
                        )}
                        {vizMode === 'flow' && (
                          <motion.div
                            key="flow"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.3 }}
                            className="h-full"
                          >
                            <PremiumFlowNetwork
                              nodes={demoFlowNodes}
                              edges={demoFlowEdges}
                              width={1000}
                              height={550}
                            />
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </>
                  )}
                </div>

                <div className="flex items-center justify-center gap-6 mt-4 text-xs text-white/40">
                  {colorMode === 'category' ? (
                    <>
                      <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-red-500" /><span>Politics</span></div>
                      <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-blue-500" /><span>Tech</span></div>
                      <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-orange-500" /><span>Media</span></div>
                      <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-purple-500" /><span>Culture</span></div>
                    </>
                  ) : (
                    <>
                      <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-red-500" /><span>Negative</span></div>
                      <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-slate-500" /><span>Neutral</span></div>
                      <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-green-500" /><span>Positive</span></div>
                    </>
                  )}
                </div>
              </LiquidGlassCard>
              <div className="mt-4"><ClusterAttractionPanel data={attractionData} /></div>
              <div className="absolute bottom-6 right-6 z-20 text-xs text-white/40 bg-black/40 px-3 py-1.5 rounded-lg">
                {vizOptions.find(v => v.id === vizMode)?.label || vizMode}
              </div>
            </div>

            {/* Right Column */}
            <div className="col-span-12 lg:col-span-3 space-y-4">
              <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.06]">
                <IntelligenceFeed maxItems={4} compact />
              </div>

              <RankedList
                title="Trending Topics"
                items={rankedTopics}
                maxItems={5}
                onItemClick={(item) => {
                  const topic = bubbleData.find(t => t.id === item.id);
                  if (topic) setDetailTopic(topic);
                }}
              />

              <RankedList
                title="Top Voices"
                items={rankedVoices}
                maxItems={4}
              />

              <ActivityFeed events={events.map(e => ({
                id: e.id,
                type: e.type as 'surge' | 'emergence' | 'split' | 'merge' | 'mention',
                description: e.description,
                timestamp: e.timestamp,
                user: 'System'
              }))} maxEvents={4} />
            </div>
          </div>
        </div>

        <TopicDetailModal
          topic={detailTopic}
          onClose={() => setDetailTopic(null)}
          relatedVoices={detailTopic ? getRelatedVoices(detailTopic.id) : []}
        />

        <div className="fixed bottom-4 left-6 text-[10px] font-mono text-white/30 flex items-center gap-3">
          <span>Topics: {topics.length}</span>
          <span>•</span>
          <span>Voices: {voices.length}</span>
          <span>•</span>
          <span>Events: {events.length}</span>
        </div>
      </div>
    </div>
  );
}
