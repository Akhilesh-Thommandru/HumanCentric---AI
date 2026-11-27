import React, { useState } from 'react';
import { CheckSquare, Plus, Clock, CheckCircle2, Circle, AlertCircle, Calendar, ArrowRight, Tag, X } from 'lucide-react';

export default function TaskBoard({ memories, onToggleStatus, onAddTask }) {
  const [activeTab, setActiveTab] = useState('all');
  const [isAdding, setIsAdding] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('assignments');
  const [newDueDate, setNewDueDate] = useState('');

  const tasks = memories.filter(m => m.category === 'assignments' || m.category === 'exams' || m.category === 'projects');

  const filteredTasks = tasks.filter(t => {
    if (activeTab === 'pending') return t.status === 'pending';
    if (activeTab === 'completed') return t.status === 'completed';
    if (activeTab === 'in_progress') return t.status === 'in_progress';
    return true;
  });

  const handleCreate = (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    onAddTask({
      title: newTitle.trim(),
      category: newCategory,
      type: newCategory === 'assignments' ? 'Assignment' : newCategory === 'exams' ? 'Exam' : 'Project Task',
      status: 'pending',
      priority: 'high',
      dueDate: newDueDate || null,
      details: 'Added manually via Action Matrix.'
    });

    setNewTitle('');
    setNewDueDate('');
    setIsAdding(false);
  };

  const getCount = (status) => {
    if (status === 'all') return tasks.length;
    return tasks.filter(t => t.status === status).length;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="surface-card rounded-xl p-5 border border-[#202738]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="font-mono text-[11px] font-semibold text-indigo-400 tracking-wider">
                HUMANCENTRIC OS // REGISTRY 03
              </span>
              <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-[#161c27] text-slate-400 border border-[#222a3d]">
                ACTION MATRIX
              </span>
            </div>
            <h2 className="text-lg font-bold text-white tracking-tight">
              Academic Deliverables & Tasks
            </h2>
            <p className="text-xs text-[#7b8ca5] mt-0.5">
              Live task queue synced with conversation memories.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-center">
            {/* Status Segments */}
            <div className="flex items-center bg-[#0d1017] p-1 rounded-lg border border-[#1b2230]">
              {[
                { id: 'all', label: 'ALL' },
                { id: 'pending', label: 'PENDING' },
                { id: 'in_progress', label: 'IN PROGRESS' },
                { id: 'completed', label: 'COMPLETED' }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`btn-tactile px-2.5 py-1 rounded text-[10px] font-mono transition-colors ${activeTab === tab.id
                    ? 'bg-[#1b2333] text-indigo-300 font-semibold border border-[#2e3b52]'
                    : 'text-[#6c7d96] hover:text-[#cbd5e1]'
                    }`}
                >
                  {tab.label} ({getCount(tab.id)})
                </button>
              ))}
            </div>

            <button
              onClick={() => setIsAdding(!isAdding)}
              className="btn-tactile flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-mono font-medium"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>NEW TASK</span>
            </button>
          </div>
        </div>

        {/* Inline Creation Drawer */}
        {isAdding && (
          <form onSubmit={handleCreate} className="mt-4 pt-4 border-t border-[#1a2130] space-y-3 animate-fadeIn">
            <div className="flex items-center justify-between text-[11px] font-mono text-[#8b9bb2]">
              <span>REGISTER NEW ACADEMIC TASK:</span>
              <button onClick={() => setIsAdding(false)} className="text-[#55647a] hover:text-white">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g. Complete Compiler Design LL(1) Parsing Table Exercise"
                className="md:col-span-6 bg-[#0b0e14] border border-[#222a3a] rounded-lg px-3 py-2 text-xs text-white placeholder-[#4b5970] focus:outline-none focus:border-indigo-500 font-sans"
                required
              />

              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                className="md:col-span-3 bg-[#0b0e14] border border-[#222a3a] rounded-lg px-2.5 py-2 text-xs text-[#cbd5e1] focus:outline-none focus:border-indigo-500 font-mono"
              >
                <option value="assignments">Assignment</option>
                <option value="exams">Exam Prep</option>
                <option value="projects">Project / Hackathon</option>
              </select>

              <input
                type="date"
                value={newDueDate}
                onChange={(e) => setNewDueDate(e.target.value)}
                className="md:col-span-3 bg-[#0b0e14] border border-[#222a3a] rounded-lg px-2.5 py-2 text-xs text-[#cbd5e1] focus:outline-none focus:border-indigo-500 font-mono"
              />
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="btn-tactile px-3 py-1.5 rounded-lg text-xs font-mono text-[#6c7c94] hover:text-white"
              >
                CANCEL
              </button>
              <button
                type="submit"
                className="btn-tactile px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-mono font-medium text-white"
              >
                COMMIT DELIVERABLE
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Task Matrix List */}
      <div className="surface-base rounded-xl border border-[#1c2230] divide-y divide-[#171d29] overflow-hidden">
        {filteredTasks.length === 0 ? (
          <div className="p-12 text-center text-[#55657d] font-mono text-xs">
            NO DELIVERABLES MATCHING CURRENT FILTER
          </div>
        ) : (
          filteredTasks.map((task) => (
            <div
              key={task.id}
              className={`p-4 transition-colors flex items-center justify-between gap-4 ${task.status === 'completed' ? 'bg-[#0b0d13]/60 opacity-60' : 'hover:bg-[#111520]'
                }`}
            >
              <div className="flex items-start gap-3.5">
                <button
                  onClick={() => onToggleStatus(task.id)}
                  className={`w-5 h-5 mt-0.5 rounded flex items-center justify-center transition-colors ${task.status === 'completed'
                    ? 'bg-emerald-600 text-white'
                    : 'border border-[#344057] hover:border-indigo-400 text-transparent'
                    }`}
                  title="Toggle status"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                </button>

                <div>
                  <h4 className={`text-sm font-semibold tracking-tight ${task.status === 'completed' ? 'line-through text-[#65758d]' : 'text-white'
                    }`}>
                    {task.title}
                  </h4>

                  <div className="flex flex-wrap items-center gap-2 mt-1.5 font-mono text-[10px]">
                    <span className="px-1.5 py-0.2 rounded bg-[#131722] text-[#8192aa] border border-[#1f2638]">
                      {task.category.toUpperCase()}
                    </span>

                    {task.dueDate && (
                      <span className="text-amber-400 flex items-center gap-1">
                        <Clock className="w-2.5 h-2.5" />
                        DUE: {task.dueDate}
                      </span>
                    )}

                    <span className="text-[#51617a]">
                      ADDED VIA {task.originalText ? 'VOICE' : 'MANUAL'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="shrink-0 font-mono text-[10px]">
                <span className={`px-2 py-0.5 rounded ${task.status === 'completed' ? 'text-emerald-400 bg-emerald-950/40 border border-emerald-800/30' :
                  task.status === 'pending' ? 'text-amber-400 bg-amber-950/40 border border-amber-800/30' :
                    'text-indigo-400 bg-indigo-950/40 border border-indigo-800/30'
                  }`}>
                  {task.status.toUpperCase()}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
