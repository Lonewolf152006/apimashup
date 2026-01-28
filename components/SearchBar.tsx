
import React, { useState } from 'react';
import { Search, ArrowRightLeft, Sparkles, X } from 'lucide-react';

interface SearchBarProps {
  onSearch: (query: string, compareQuery?: string) => void;
  isLoading: boolean;
}

const SearchBar: React.FC<SearchBarProps> = ({ onSearch, isLoading }) => {
  const [query, setQuery] = useState('');
  const [compareQuery, setCompareQuery] = useState('');
  const [isComparing, setIsComparing] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    onSearch(query, isComparing ? compareQuery : undefined);
  };

  return (
    <div className="w-full max-w-5xl mx-auto mb-16 px-4">
      <form onSubmit={handleSubmit} className="relative group">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1 relative group/input">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search topic (e.g., Deep Learning)..."
              className="w-full pl-14 pr-4 py-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-xl shadow-slate-200/40 dark:shadow-none focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all outline-none text-xl text-slate-900 dark:text-white"
              disabled={isLoading}
            />
            <Search className={`absolute left-5 top-1/2 -translate-y-1/2 w-6 h-6 transition-colors ${isLoading ? 'text-indigo-500 animate-pulse' : 'text-slate-400 group-focus-within/input:text-indigo-500'}`} />
          </div>

          {isComparing && (
            <div className="flex-1 relative animate-in fade-in slide-in-from-right-4 duration-300">
              <input
                type="text"
                value={compareQuery}
                onChange={(e) => setCompareQuery(e.target.value)}
                placeholder="Compare with..."
                className="w-full pl-6 pr-4 py-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-xl shadow-slate-200/40 dark:shadow-none focus:ring-4 focus:ring-rose-500/20 focus:border-rose-500 transition-all outline-none text-xl text-slate-900 dark:text-white"
                disabled={isLoading}
              />
              <button 
                type="button"
                onClick={() => setIsComparing(false)}
                className="absolute right-4 top-1/2 -translate-y-1/2 p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading || !query.trim()}
            className="px-10 py-5 bg-indigo-600 text-white rounded-3xl font-black text-lg hover:bg-indigo-700 hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-50 disabled:scale-100 shadow-xl shadow-indigo-600/20"
          >
            {isLoading ? (
              <div className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                Analyze
              </>
            )}
          </button>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={() => setIsComparing(!isComparing)}
            className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-black uppercase tracking-widest transition-all ${
              isComparing 
                ? 'bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400 border border-rose-100 dark:border-rose-800' 
                : 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-800 hover:scale-105'
            }`}
          >
            <ArrowRightLeft className="w-4 h-4" />
            {isComparing ? 'Close Comparison' : 'Compare Two Domains'}
          </button>
          
          {!isLoading && !isComparing && (
            <div className="hidden sm:flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              <span>Try:</span>
              {['Natural Language Processing', 'Synthetic Biology', 'Cybersecurity'].map(tag => (
                <button 
                  key={tag}
                  type="button"
                  onClick={() => setQuery(tag)}
                  className="hover:text-indigo-500 transition-colors"
                >
                  {tag}
                </button>
              ))}
            </div>
          )}
        </div>
      </form>
    </div>
  );
};

export default SearchBar;
