import React from 'react';
import { Calendar, Clock, AlertTriangle, CheckCircle2, ShieldAlert, ArrowRight } from 'lucide-react';

export default function UpcomingDeadlines({ memories, onCompleteTask }) {
  const deadlines = memories
    .filter(m => (m.dueDate || m.category === 'exams') && m.status !== 'completed')
    .sort((a, b) => new Date(a.dueDate || 0) - new Date(b.dueDate || 0));

  const calculateDaysRemaining = (dueDateStr) => {
    if (!dueDateStr) return null;
    const due = new Date(dueDateStr);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    due.setHours(0, 0, 0, 0);
    const diffTime = due - today;
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const urgentItems = deadlines.filter(d => {
    const days = calculateDaysRemaining(d.dueDate);
    return days !== null && days <= 1;
  });

  const upcomingItems = deadlines.filter(d => {
    const days = calculateDaysRemaining(d.dueDate);
    return days === null || days > 1;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="surface-card rounded-xl p-5 border border-[#202738]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="font-mono text-[11px] font-semibold text-amber-400 tracking-wider">
                HUMANCENTRIC OS // RADAR 04
              </span>
              <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-[#1f1911] text-amber-400 border border-amber-800/30">
                TIME HORIZON
              </span>
            </div>
            <h2 className="text-lg font-bold text-white tracking-tight">
              Academic Deadline & Exam Radar
            </h2>
            <p className="text-xs text-[#7b8ca5] mt-0.5">
              Prioritized runway of submissions, midterms, and lab reviews.
            </p>
          </div>

          <div className="flex items-center gap-2 font-mono text-xs">
            <span className="px-3 py-1.5 rounded-lg bg-[#111520] border border-[#1e2535] text-[#93a2b7]">
              QUEUED: <span className="text-white font-bold">{deadlines.length}</span>
            </span>
            {urgentItems.length > 0 && (
              <span className="px-3 py-1.5 rounded-lg bg-rose-950/40 border border-rose-800/30 text-rose-400 font-bold">
                {urgentItems.length} IMMEDIATE
              </span>
            )}
          </div>
        </div>
      </div>

      {deadlines.length === 0 ? (
        <div className="surface-base rounded-xl p-14 text-center border border-[#1b212f]">
          <CheckCircle2 className="w-8 h-8 text-emerald-500/40 mx-auto mb-2" />
          <div className="font-mono text-xs text-[#73849e]">ALL SCHEDULED DEADLINES CLEARED</div>
          <p className="text-[11px] text-[#516075] mt-1 max-w-sm mx-auto">
            No pending submissions or examinations currently recorded in memory storage.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Urgent Runway */}
          {urgentItems.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs font-mono text-rose-400 font-bold uppercase tracking-wider">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>IMMEDIATE ATTENTION // DUE ≤ 24 HOURS</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {urgentItems.map((item) => {
                  const daysLeft = calculateDaysRemaining(item.dueDate);
                  return (
                    <div
                      key={item.id}
                      className="surface-card rounded-xl p-4 border border-rose-900/50 bg-[#140e13] flex flex-col justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center justify-between text-[10px] font-mono mb-2">
                          <span className="px-1.5 py-0.2 rounded bg-rose-500/10 text-rose-400 border border-rose-500/20 font-bold uppercase">
                            {item.category === 'exams' ? 'EXAMINATION' : 'ASSIGNMENT'}
                          </span>
                          <span className="font-bold text-rose-400">
                            {daysLeft === 0 ? 'DUE TODAY' : 'DUE TOMORROW'}
                          </span>
                        </div>

                        <h3 className="text-sm font-semibold text-white tracking-tight leading-snug">
                          {item.title}
                        </h3>
                        {item.details && (
                          <p className="text-xs text-[#9aa7bc] mt-1 leading-relaxed">
                            {item.details}
                          </p>
                        )}
                      </div>

                      <div className="pt-3 border-t border-[#23151c] flex items-center justify-between text-[11px] font-mono">
                        <span className="text-[#8494ab] flex items-center gap-1">
                          <Calendar className="w-3 h-3" /> {item.dueDate}
                        </span>
                        <button
                          onClick={() => onCompleteTask(item.id)}
                          className="btn-tactile px-3 py-1 rounded bg-[#201319] hover:bg-emerald-950/40 border border-[#381c29] hover:border-emerald-800/50 text-rose-300 hover:text-emerald-300 transition-colors"
                        >
                          RESOLVE
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Upcoming Horizon */}
          {upcomingItems.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs font-mono text-[#788aa3] font-bold uppercase tracking-wider">
                <Clock className="w-3.5 h-3.5 text-indigo-400" />
                <span>ACTIVE HORIZON // FORTHCOMING DEADLINES</span>
              </div>

              <div className="surface-base rounded-xl border border-[#1c2230] divide-y divide-[#171d29] overflow-hidden">
                {upcomingItems.map((item) => {
                  const daysLeft = calculateDaysRemaining(item.dueDate);
                  return (
                    <div
                      key={item.id}
                      className="p-4 hover:bg-[#111520] transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-[10px] font-mono">
                          <span className="px-1.5 py-0.2 rounded bg-[#141824] text-indigo-300 border border-[#212a3d] font-bold uppercase">
                            {item.category.toUpperCase()}
                          </span>
                          <span className="text-[#64748c]">
                            DUE: {item.dueDate || 'PENDING SCHEDULE'}
                          </span>
                        </div>

                        <h4 className="text-sm font-semibold text-white tracking-tight">
                          {item.title}
                        </h4>
                        {item.details && (
                          <p className="text-xs text-[#7b8ca5]">
                            {item.details}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-3 self-end sm:self-center shrink-0 font-mono text-xs">
                        <span className="text-amber-400">
                          {daysLeft !== null ? `IN ${daysLeft} DAYS` : 'HORIZON'}
                        </span>
                        <button
                          onClick={() => onCompleteTask(item.id)}
                          className="btn-tactile px-3 py-1 rounded bg-[#131722] hover:bg-emerald-950/40 border border-[#1e2638] hover:border-emerald-800/40 text-[#7a8ca4] hover:text-emerald-300 transition-colors"
                        >
                          RESOLVE
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
