import React, { useState } from 'react';
import { Database, Clock, Filter, Trash2, Tag, Calendar, ExternalLink, CheckCircle } from 'lucide-react';

export default function TodayMemories({ memories, onDeleteMemory }) {
  const [selectedCategory, setSelectedCategory] = useState('all');

  const filteredMemories = memories.filter(m => {
    if (selectedCategory !== 'all' && m.category !== selectedCategory) return false;
    return true;
  });

  const categories = [
    { id: 'all', label: 'ALL RECORDS' },
    { id: 'academics', label: 'CLASSES & LABS' },
    { id: 'assignments', label: 'ASSIGNMENTS' },
    { id: 'exams', label: 'EXAMS' },
    { id: 'projects', label: 'PROJECTS & REPOS' },
    { id: 'learning', label: 'LEARNINGS' },
    { id: 'achievements', label: 'ACHIEVEMENTS' },
  ];

  const categoryCount = (catId) => {
    if (catId === 'all') return memories.length;
    return memories.filter(m => m.category === catId).length;
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="surface-card rounded-xl p-5 border border-[#202738]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="font-mono text-[11px] font-semibold text-indigo-400 tracking-wider">
                HUMANCENTRIC OS // LEDGER 02
              </span>
              <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-[#161c27] text-slate-400 border border-[#222a3d]">
                PERSISTENT STORE
              </span>
            </div>
            <h2 className="text-lg font-bold text-white tracking-tight">
              Acoustic Memory Ledger
            </h2>
            <p className="text-xs text-[#7b8ca5] mt-0.5">
              Verified, searchable repository of all academic conversations processed by KUBERA.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-center font-mono text-xs">
            <div className="px-3 py-1.5 rounded-lg bg-[#111520] border border-[#1e2535] text-[#93a2b7]">
              TOTAL LOGS: <span className="text-white font-bold">{memories.length}</span>
            </div>
          </div>
        </div>

        {/* Filter Toolbar */}
        <div className="flex flex-wrap items-center gap-1.5 mt-4 pt-3 border-t border-[#181f2c]">
          {categories.map((cat) => {
            const count = categoryCount(cat.id);
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`btn-tactile px-2.5 py-1 rounded text-[11px] font-mono flex items-center gap-1.5 transition-colors ${isSelected
                  ? 'bg-[#1b2233] text-indigo-300 border border-[#313f59] font-medium'
                  : 'bg-[#0f121a] hover:bg-[#141824] text-[#697a94] hover:text-[#cbd5e1] border border-[#1a2130]'
                  }`}
              >
                <span>{cat.label}</span>
                <span className={`text-[10px] px-1 rounded ${isSelected ? 'bg-indigo-950 text-indigo-300' : 'bg-[#161b26] text-[#55647c]'
                  }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Ledger Feed */}
      {filteredMemories.length === 0 ? (
        <div className="surface-base rounded-xl p-14 text-center border border-[#1b212f]">
          <Database className="w-8 h-8 text-[#2c364c] mx-auto mb-2" />
          <div className="font-mono text-xs text-[#73849e]">LEDGER EMPTY IN THIS CATEGORY</div>
          <p className="text-[11px] text-[#516075] mt-1 max-w-sm mx-auto">
            Log lectures, lab submissions, or hackathon sprints via Voice Station to populate this record view.
          </p>
        </div>
      ) : (
        <div className="surface-base rounded-xl border border-[#1c2230] divide-y divide-[#171d29] overflow-hidden">
          {filteredMemories.map((item, index) => (
            <div
              key={item.id}
              className="p-4 hover:bg-[#111520] transition-colors flex flex-col md:flex-row md:items-start justify-between gap-4 group"
            >
              {/* Left Column: Metadata Tags */}
              <div className="w-full md:w-48 shrink-0 space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase tracking-wider ${item.category === 'academics' ? 'bg-cyan-500/10 text-cyan-300 border border-cyan-500/20' :
                    item.category === 'assignments' ? 'bg-amber-500/10 text-amber-300 border border-amber-500/20' :
                      item.category === 'exams' ? 'bg-rose-500/10 text-rose-300 border border-rose-500/20' :
                        item.category === 'projects' ? 'bg-indigo-500/10 text-indigo-300 border border-indigo-500/20' :
                          item.category === 'achievements' ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20' :
                            'bg-slate-700/30 text-slate-300'
                    }`}>
                    {item.type || item.category}
                  </span>
                </div>

                <div className="font-mono text-[10px] text-[#63748e] flex items-center gap-1.5">
                  <Clock className="w-3 h-3 text-[#4b5970]" />
                  <span>{item.timestamp ? item.timestamp.replace('T', ' ').substring(0, 16) : 'TODAY'}</span>
                </div>

                <div className="text-[10px] font-mono">
                  <span className={`px-1.5 py-0.2 rounded ${item.status === 'completed' ? 'text-emerald-400 bg-emerald-950/40 border border-emerald-800/30' :
                    item.status === 'pending' ? 'text-amber-400 bg-amber-950/40 border border-amber-800/30' :
                      'text-indigo-400 bg-indigo-950/40 border border-indigo-800/30'
                    }`}>
                    {item.status.toUpperCase()}
                  </span>
                </div>
              </div>

              {/* Center Column: Title & Content */}
              <div className="flex-1 space-y-1">
                <h3 className="text-sm font-semibold text-white tracking-tight leading-snug">
                  {item.title}
                </h3>
                {item.details && (
                  <p className="text-xs text-[#899bb3] leading-relaxed">
                    {item.details}
                  </p>
                )}
                {item.originalText && (
                  <div className="font-mono text-[10px] text-[#55657e] pt-1">
                    PROVENANCE: "{item.originalText}"
                  </div>
                )}
                {item.dueDate && (
                  <div className="font-mono text-[11px] text-amber-400 flex items-center gap-1 pt-1">
                    <Calendar className="w-3 h-3" />
                    <span>TARGET DEADLINE: {item.dueDate}</span>
                  </div>
                )}
              </div>

              {/* Right Column: Actions */}
              <div className="flex items-center gap-2 self-end md:self-start shrink-0">
                <button
                  onClick={() => onDeleteMemory(item.id)}
                  className="btn-tactile p-1.5 rounded bg-[#131722] hover:bg-rose-950/40 border border-[#1e2638] hover:border-rose-900/60 text-[#5a6a84] hover:text-rose-400 transition-colors"
                  title="Purge Record"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
