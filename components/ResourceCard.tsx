
import React from 'react';
import { NormalizedResource } from '../types';
import { BookOpen, FileText, ExternalLink, Users, Calendar, Award, Tag } from 'lucide-react';

interface ResourceCardProps {
  resource: NormalizedResource;
}

const ResourceCard: React.FC<ResourceCardProps> = ({ resource }) => {
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-5 hover:shadow-xl hover:border-indigo-100 dark:hover:border-indigo-900/50 transition-all group relative overflow-hidden">
      <div className="flex items-start justify-between mb-4">
        <div className={`p-2.5 rounded-2xl ${
          resource.type === 'paper' 
            ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400' 
            : 'bg-rose-50 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400'
        }`}>
          {resource.type === 'paper' ? <FileText className="w-5 h-5" /> : <BookOpen className="w-5 h-5" />}
        </div>
        <div className="flex items-center gap-1.5 text-[10px] font-black text-slate-400 dark:text-slate-500 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 rounded-full border border-slate-100 dark:border-slate-700">
          <Award className="w-3.5 h-3.5" />
          {Math.round(resource.impactScore)}pts
        </div>
      </div>

      <h4 className="font-bold text-slate-900 dark:text-white mb-3 leading-snug group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors text-lg">
        {resource.title}
      </h4>

      <div className="space-y-2 mb-4">
        <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
          <Users className="w-4 h-4 shrink-0" />
          <span className="truncate font-medium">
            {resource.authors.map(a => a.name).join(', ') || 'Anonymous'}
          </span>
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
          <Calendar className="w-4 h-4 shrink-0" />
          <span>{resource.year}</span>
          <span className="mx-1 opacity-30">•</span>
          <span className="font-bold text-slate-700 dark:text-slate-300">
            {resource.type === 'paper' ? `${resource.externalCount.toLocaleString()} citations` : `${resource.externalCount} editions`}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-5">
        {resource.subjects.slice(0, 2).map((s, i) => (
          <div key={i} className="flex items-center gap-1 px-2 py-0.5 bg-slate-50 dark:bg-slate-800 text-slate-400 dark:text-slate-500 rounded-lg text-[10px] font-bold border border-slate-100 dark:border-slate-700 uppercase tracking-tighter">
            <Tag className="w-2.5 h-2.5" />
            {s}
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-slate-50 dark:border-slate-800">
        <span className="text-xs font-bold text-slate-400 dark:text-slate-500 truncate max-w-[150px]">
          {resource.publisher || 'Unknown Venue'}
        </span>
        <a
          href={resource.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-indigo-600 dark:text-indigo-400 hover:gap-2.5 transition-all"
        >
          Explore <ExternalLink className="w-4 h-4" />
        </a>
      </div>
    </div>
  );
};

export default ResourceCard;
