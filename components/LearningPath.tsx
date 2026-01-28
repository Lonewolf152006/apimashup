
import React from 'react';
import { NormalizedResource } from '../types';
import { Book, GraduationCap, Flame, ChevronRight } from 'lucide-react';

interface LearningPathProps {
  path: {
    foundational: NormalizedResource[];
    review: NormalizedResource[];
    cuttingEdge: NormalizedResource[];
  };
}

const LearningPath: React.FC<LearningPathProps> = ({ path }) => {
  return (
    <div className="bg-indigo-600 text-white rounded-[3rem] p-8 lg:p-12 shadow-2xl shadow-indigo-600/30 overflow-hidden relative">
      <div className="absolute top-0 right-0 p-12 opacity-10">
        <GraduationCap className="w-64 h-64" />
      </div>

      <div className="relative z-10">
        <div className="flex items-center gap-3 mb-10">
          <div className="p-2 bg-white/20 rounded-xl">
            <GraduationCap className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-black tracking-tight">AI-Generated Learning Path</h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Step 1 */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-indigo-200 text-xs font-black uppercase tracking-widest">
              <span className="w-6 h-6 rounded-full bg-white text-indigo-600 flex items-center justify-center text-[10px]">1</span>
              Foundational Concepts
            </div>
            <div className="space-y-3">
              {path.foundational.map(item => (
                <div key={item.id} className="bg-white/10 hover:bg-white/20 transition-colors p-4 rounded-2xl border border-white/10 flex items-start gap-3">
                  <Book className="w-4 h-4 mt-1 shrink-0" />
                  <div className="overflow-hidden">
                    <p className="text-sm font-bold truncate">{item.title}</p>
                    <p className="text-[10px] text-indigo-200 font-medium">Book • {item.year}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="hidden lg:flex items-center justify-center opacity-30">
            <ChevronRight className="w-8 h-8" />
          </div>

          {/* Step 2 */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-indigo-200 text-xs font-black uppercase tracking-widest">
              <span className="w-6 h-6 rounded-full bg-white text-indigo-600 flex items-center justify-center text-[10px]">2</span>
              Consolidated Reviews
            </div>
            <div className="space-y-3">
              {path.review.length > 0 ? path.review.map(item => (
                <div key={item.id} className="bg-white/10 hover:bg-white/20 transition-colors p-4 rounded-2xl border border-white/10 flex items-start gap-3">
                  <GraduationCap className="w-4 h-4 mt-1 shrink-0" />
                  <div className="overflow-hidden">
                    <p className="text-sm font-bold truncate">{item.title}</p>
                    <p className="text-[10px] text-indigo-200 font-medium">High Impact Review • {item.year}</p>
                  </div>
                </div>
              )) : <div className="p-4 bg-white/5 rounded-2xl border border-dashed border-white/20 text-xs italic opacity-60">No peer-reviewed summaries found.</div>}
            </div>
          </div>

          <div className="hidden lg:flex items-center justify-center opacity-30">
            <ChevronRight className="w-8 h-8" />
          </div>

          {/* Step 3 */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-indigo-200 text-xs font-black uppercase tracking-widest">
              <span className="w-6 h-6 rounded-full bg-white text-indigo-600 flex items-center justify-center text-[10px]">3</span>
              Cutting-Edge Research
            </div>
            <div className="space-y-3">
              {path.cuttingEdge.map(item => (
                <div key={item.id} className="bg-white/10 hover:bg-white/20 transition-colors p-4 rounded-2xl border border-white/10 flex items-start gap-3">
                  <Flame className="w-4 h-4 mt-1 shrink-0" />
                  <div className="overflow-hidden">
                    <p className="text-sm font-bold truncate">{item.title}</p>
                    <p className="text-[10px] text-indigo-200 font-medium">State-of-the-Art • {item.year}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LearningPath;
