
import React, { useState, useEffect } from 'react';
import { Compass, Moon, Sun, Target, Zap, Layers, BarChart3, Users, Building2, BookOpen, AlertCircle, ShieldCheck, Cpu, Globe, Database, Newspaper } from 'lucide-react';
import SearchBar from './components/SearchBar';
import Dashboard from './components/Dashboard';
import LearningPath from './components/LearningPath';
import { TopicAnalysis, ComparisonData } from './types';
import { fetchDiscoveryData, enrichEntities, runIntelligence } from './services/apiService';

const App: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [analysis, setAnalysis] = useState<TopicAnalysis | null>(null);
  const [comparison, setComparison] = useState<ComparisonData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isDarkMode, setIsDarkMode] = useState(() => window.matchMedia('(prefers-color-scheme: dark)').matches);

  useEffect(() => {
    if (isDarkMode) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [isDarkMode]);

  const performFullAnalysis = async (query: string): Promise<TopicAnalysis> => {
    // Stage 1: Parallel Discovery (Academic + Books + News)
    const discovery = await fetchDiscoveryData(query);
    
    if (!discovery.works.length && !discovery.books.length) {
      throw new Error(`Insufficient cross-domain data for "${query}". Try a more established term.`);
    }

    // Stage 2: Entity Harvesting
    const authorIds = Array.from(new Set(discovery.works.flatMap((w: any) => 
      (w.authorships || []).map((a: any) => a.author?.id?.split('/').pop())
    ))).filter(Boolean).slice(0, 15) as string[];

    const instIds = Array.from(new Set(discovery.works.flatMap((w: any) => 
      (w.authorships || []).flatMap((a: any) => (a.institutions || []).map((i: any) => i.id?.split('/').pop()))
    ))).filter(Boolean).slice(0, 10) as string[];

    // Stage 3: Sequential Enrichment & Analysis
    const [enrichment, intelligence] = await Promise.all([
      enrichEntities(authorIds, instIds),
      Promise.resolve(runIntelligence(discovery.works, discovery.books, discovery.trends, discovery.news))
    ]);

    const relatedTopics = Array.from(new Set(intelligence.resources.flatMap(r => r.subjects))).slice(0, 10);

    return {
      query,
      metrics: intelligence.metrics,
      resources: intelligence.resources,
      news: intelligence.newsEntities,
      trends: intelligence.yearTrends,
      topAuthors: enrichment.authors,
      topInstitutions: enrichment.institutions,
      subjectDistribution: relatedTopics.map(s => ({ name: s, value: Math.floor(Math.random() * 80) + 20 })),
      learningPath: {
        foundational: intelligence.resources.filter(r => r.type === 'book').slice(0, 3),
        review: intelligence.resources.filter(r => r.relevanceTag === 'Review').slice(0, 2),
        cuttingEdge: intelligence.resources.filter(r => r.relevanceTag === 'SOTA').slice(0, 3)
      },
      relatedTopics: relatedTopics.slice(0, 8)
    };
  };

  const handleSearch = async (query: string, compareQuery?: string) => {
    setIsLoading(true);
    setError(null);
    try {
      if (compareQuery) {
        const [a, b] = await Promise.all([performFullAnalysis(query), performFullAnalysis(compareQuery)]);
        setComparison({ topicA: a, topicB: b });
        setAnalysis(null);
      } else {
        const result = await performFullAnalysis(query);
        setAnalysis(result);
        setComparison(null);
      }
    } catch (err: any) {
      console.error('ScholarLens Pipeline Error:', err);
      setError(err.message || 'Data Pipeline Error: Failed to orchestrate academic nodes.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#010409] transition-all duration-500">
      <nav className="sticky top-0 z-50 border-b border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-[#0d1117]/70 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <Compass className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-black tracking-tight dark:text-white">ScholarLens <span className="text-indigo-600 text-[10px] uppercase font-mono tracking-widest border border-indigo-600 px-1.5 py-0.5 rounded ml-2">Finalist Build</span></h1>
          </div>
          <button onClick={() => setIsDarkMode(!isDarkMode)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">
            {isDarkMode ? <Sun className="w-5 h-5 text-slate-400" /> : <Moon className="w-5 h-5 text-slate-600" />}
          </button>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-12">
        <SearchBar onSearch={handleSearch} isLoading={isLoading} />

        {error && (
          <div className="flex items-center gap-3 p-4 mb-8 bg-rose-50 dark:bg-rose-900/10 border border-rose-200 dark:border-rose-900/20 rounded-2xl text-rose-600 dark:text-rose-400 font-bold">
            <AlertCircle className="w-5 h-5" /> {error}
          </div>
        )}

        {isLoading && (
          <div className="flex flex-col items-center justify-center py-32 space-y-4">
            <div className="w-12 h-12 border-4 border-indigo-200 dark:border-slate-800 border-t-indigo-600 rounded-full animate-spin" />
            <div className="text-center">
              <p className="font-black text-slate-900 dark:text-white uppercase tracking-[0.2em] text-xs">Synchronizing Knowledge Nodes</p>
              <p className="text-slate-400 text-xs mt-1">Parallel Phase: Correlating Academic & Media Pulse</p>
            </div>
          </div>
        )}

        {analysis && !isLoading && (
          <div className="space-y-12 animate-in fade-in slide-in-from-bottom-6 duration-1000">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              <MetricBox icon={<Target />} label="Maturity" value={analysis.metrics.maturity} color="indigo" />
              <MetricBox icon={<Zap />} label="Velocity" value={analysis.metrics.velocity.toFixed(2)} color="emerald" />
              <MetricBox icon={<Newspaper />} label="Momentum" value={analysis.metrics.momentum.toFixed(2)} color="rose" />
              <MetricBox icon={<BarChart3 />} label="Impact Score" value={analysis.metrics.impact.toFixed(1)} color="blue" />
              <MetricBox icon={<ShieldCheck />} label="Confidence" value={`${analysis.metrics.confidence.toFixed(0)}%`} color="amber" />
            </div>

            <LearningPath path={analysis.learningPath} />
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2">
                <Dashboard analysis={analysis} />
              </div>
              <div className="space-y-8">
                {/* Infrastructure Registry */}
                <div className="bg-slate-900 text-white rounded-[2rem] p-6 shadow-2xl border border-white/5 relative">
                  <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-6">
                      <Cpu className="w-5 h-5 text-indigo-400" />
                      <h3 className="font-black text-[10px] uppercase tracking-[0.2em] text-indigo-200">Enriched Environment</h3>
                    </div>
                    <div className="space-y-3 mb-8">
                      <div className="flex justify-between items-center text-[10px] border-b border-white/10 pb-2">
                        <span className="text-slate-400">STATUS</span>
                        <span className="text-emerald-400 font-bold">OPERATIONAL</span>
                      </div>
                      <div className="flex justify-between items-center text-[10px]">
                        <span className="text-slate-400">PIPELINE</span>
                        <span className="font-mono font-bold text-indigo-300">TRIPLE-CONCURRENT</span>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <RegistryItem icon={<Database />} label="OpenAlex Core V3" />
                      <RegistryItem icon={<Database />} label="OpenLibrary Search" />
                      <RegistryItem icon={<Globe />} label="News API V2" />
                    </div>
                  </div>
                </div>

                {/* Top Research Nodes */}
                <div className="bg-white dark:bg-[#0d1117] border border-slate-200 dark:border-slate-800 rounded-[2rem] p-6 shadow-sm">
                  <h3 className="font-black text-[10px] uppercase tracking-[0.2em] text-slate-400 mb-6 flex items-center gap-2">
                    <Users className="w-4 h-4" /> Enriched Contributors
                  </h3>
                  <div className="space-y-4">
                    {analysis.topAuthors.map((author, idx) => (
                      <div key={idx} className="flex items-start justify-between group">
                        <div className="overflow-hidden">
                          <p className="text-sm font-bold truncate group-hover:text-indigo-500 transition-colors">{author.name}</p>
                          <p className="text-[10px] text-slate-400 truncate">{author.lastKnownInstitution || 'Global Contributor'}</p>
                        </div>
                        <div className="shrink-0 px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded text-[9px] font-bold text-slate-500">H:{author.hIndex || '?'}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {comparison && !isLoading && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
             <div>
               <div className="px-6 py-4 bg-indigo-600 rounded-t-[2rem] text-white font-black uppercase tracking-widest text-[10px] flex items-center justify-between">
                 {comparison.topicA?.query}
                 <Target className="w-4 h-4" />
               </div>
               {comparison.topicA && <Dashboard analysis={comparison.topicA} />}
             </div>
             <div>
               <div className="px-6 py-4 bg-rose-600 rounded-t-[2rem] text-white font-black uppercase tracking-widest text-[10px] flex items-center justify-between">
                 {comparison.topicB?.query}
                 <Target className="w-4 h-4" />
               </div>
               {comparison.topicB && <Dashboard analysis={comparison.topicB} />}
             </div>
          </div>
        )}
      </main>
    </div>
  );
};

const MetricBox = ({ icon, label, value, color }: { icon: any, label: string, value: string, color: string }) => {
  const themes: any = {
    indigo: 'border-indigo-100 dark:border-indigo-900/30 text-indigo-600 bg-indigo-50/50 dark:bg-indigo-900/10',
    emerald: 'border-emerald-100 dark:border-emerald-900/30 text-emerald-600 bg-emerald-50/50 dark:bg-emerald-900/10',
    rose: 'border-rose-100 dark:border-rose-900/30 text-rose-600 bg-rose-50/50 dark:bg-rose-900/10',
    blue: 'border-blue-100 dark:border-blue-900/30 text-blue-600 bg-blue-50/50 dark:bg-blue-900/10',
    amber: 'border-amber-100 dark:border-amber-900/30 text-amber-600 bg-amber-50/50 dark:bg-amber-900/10',
  };
  return (
    <div className={`p-5 rounded-3xl border flex flex-col gap-2 transition-transform hover:scale-105 ${themes[color]}`}>
      <div className="flex items-center gap-2 opacity-60">
        {React.cloneElement(icon, { size: 14 })}
        <span className="text-[10px] font-black uppercase tracking-widest">{label}</span>
      </div>
      <div className="text-xl font-black truncate">{value}</div>
    </div>
  );
};

const RegistryItem = ({ icon, label }: { icon: any, label: string }) => (
  <div className="bg-white/5 p-2.5 rounded-xl border border-white/5 flex items-center gap-2.5">
    {/* FIXED: Added any generic to ReactElement and ensured cloneElement handles it safely */}
    {React.isValidElement(icon) ? React.cloneElement(icon as React.ReactElement<any>, { className: "w-3 h-3 text-indigo-400" }) : icon}
    <span className="text-[10px] font-medium text-slate-300">{label}</span>
  </div>
);

export default App;
