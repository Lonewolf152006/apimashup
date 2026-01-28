
import React, { useState, useMemo } from 'react';
import { TopicAnalysis, NormalizedResource } from '../types';
import TrendChart from './TrendChart';
import ResourceCard from './ResourceCard';
import { TrendingUp, AlertTriangle, Users, BookMarked, Layers, Download, Radio, PieChart as PieChartIcon, Newspaper, Activity } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip } from 'recharts';

interface DashboardProps {
  analysis: TopicAnalysis;
}

const COLORS = ['#6366f1', '#f43f5e', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899'];

const Dashboard: React.FC<DashboardProps> = ({ analysis }) => {
  const [filterType, setFilterType] = useState<'all' | 'paper' | 'book'>('all');

  const filteredResources = useMemo(() => {
    if (filterType === 'all') return analysis.resources;
    return analysis.resources.filter(r => r.type === filterType);
  }, [analysis.resources, filterType]);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard icon={<Layers />} label="Discovery Nodes" value={analysis.resources.length.toLocaleString()} color="indigo" />
        <MetricCard icon={<Activity />} label="Research Velocity" value={analysis.metrics.velocity.toFixed(2)} color="emerald" />
        <MetricCard icon={<Radio />} label="News Momentum" value={analysis.metrics.momentum.toFixed(2)} color="rose" />
        <MetricCard icon={<AlertTriangle />} label="Lifecycle Phase" value={analysis.metrics.maturity} color="orange" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <TrendChart data={analysis.trends} title={`Longitudinal Interest: ${analysis.query}`} />
          
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold dark:text-white">Validated Resources</h3>
              <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
                {(['all', 'paper', 'book'] as const).map((type) => (
                  <button
                    key={type}
                    onClick={() => setFilterType(type)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      filterType === type 
                        ? 'bg-white dark:bg-slate-700 text-indigo-600 shadow-sm' 
                        : 'text-slate-500'
                    }`}
                  >
                    {type.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredResources.slice(0, 8).map((res) => (
                <ResourceCard key={res.id} resource={res} />
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-8">
          {/* Correlation Engine Visualizer */}
          <div className="bg-indigo-600 text-white rounded-[2rem] p-6 shadow-xl relative overflow-hidden">
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-4">
                <Activity className="w-5 h-5" />
                <h4 className="text-[10px] font-black uppercase tracking-widest">Correlation Engine</h4>
              </div>
              <div className="mb-6">
                <div className="text-3xl font-black mb-1">{analysis.metrics.correlation}</div>
                <p className="text-xs text-indigo-100 opacity-80 leading-relaxed">
                  {analysis.metrics.correlation === 'Media-Driven' 
                    ? "Current interest is driven by high news volume relative to academic research citations." 
                    : "Consistent research growth aligns with market literature and global news presence."}
                </p>
              </div>
              <div className="space-y-2">
                 <div className="flex justify-between text-[10px] font-bold">
                    <span>ACADEMIC WEIGHT</span>
                    <span>{Math.round(analysis.metrics.velocity * 10)}%</span>
                 </div>
                 <div className="h-1.5 bg-white/20 rounded-full overflow-hidden">
                    <div className="h-full bg-white" style={{ width: `${analysis.metrics.velocity * 10}%` }} />
                 </div>
              </div>
            </div>
          </div>

          {/* Real-world Momentum (News) */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[2rem] p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-rose-50 dark:bg-rose-900/30 rounded-xl text-rose-600">
                <Newspaper className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold dark:text-white">Media Validation</h3>
            </div>
            <div className="space-y-4">
              {analysis.news.slice(0, 4).map((n) => (
                <a 
                  key={n.id} 
                  href={n.url} 
                  target="_blank" 
                  rel="noopener"
                  className="block group"
                >
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200 group-hover:text-indigo-600 transition-colors line-clamp-2 leading-snug">
                    {n.title}
                  </p>
                  <div className="flex items-center gap-2 mt-1.5">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">{n.source}</span>
                    <span className="text-[10px] text-slate-300">•</span>
                    <span className="text-[10px] text-slate-400">{new Date(n.publishedAt).toLocaleDateString()}</span>
                  </div>
                </a>
              ))}
              {analysis.news.length === 0 && <p className="text-xs text-slate-400 italic">No recent news momentum detected.</p>}
            </div>
          </div>

          {/* Gap Brief */}
          <div className="bg-slate-50 dark:bg-slate-800/50 rounded-[2rem] p-6 border border-slate-200 dark:border-slate-700">
            <div className="flex items-center gap-3 mb-4">
              <Layers className="w-5 h-5 text-indigo-500" />
              <h3 className="text-sm font-black uppercase tracking-widest text-slate-500">Market Gap Status</h3>
            </div>
            <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800">
               <div className="text-xl font-black text-indigo-600 mb-1">{analysis.metrics.gapStatus}</div>
               <p className="text-[10px] text-slate-500 leading-relaxed font-medium">
                 {analysis.metrics.gapStatus === 'Research-Heavy' 
                  ? "Advanced theories are proliferating but consumer-grade books (synthesized knowledge) are limited."
                  : "Topic is well-documented in literature with a balanced academic input."}
               </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const MetricCard = ({ icon, label, value, color }: { icon: any, label: string, value: string, color: string }) => {
  const themes: any = {
    indigo: 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600',
    emerald: 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600',
    rose: 'bg-rose-50 dark:bg-rose-900/30 text-rose-600',
    orange: 'bg-orange-50 dark:bg-orange-900/30 text-orange-600',
  };
  return (
    <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm">
      <div className="flex items-center gap-3 mb-3">
        <div className={`p-2 rounded-xl ${themes[color]}`}>{icon}</div>
        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{label}</span>
      </div>
      <div className="text-2xl font-black dark:text-white">{value}</div>
    </div>
  );
};

export default Dashboard;
