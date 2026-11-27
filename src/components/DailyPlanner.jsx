import React, { useState, useEffect } from 'react';
import { Calendar, Volume2, Sparkles, CheckCircle2, Clock, RefreshCw, Check, ArrowRight, Sun, Sunset, Moon, Sunrise } from 'lucide-react';
import { voiceService } from '../services/voiceService';
import { aiService } from '../services/aiService';

export default function DailyPlanner({ memories, onTaskStatusToggle, activePersona }) {
  const [plan, setPlan] = useState(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const agentName = activePersona?.name || 'KUBERA';

  useEffect(() => {
    generatePlan();
  }, [memories]);

  const generatePlan = () => {
    const generated = aiService.generateDailyPlan();
    setPlan(generated);
  };

  const playMorningBriefing = () => {
    if (!plan || !plan.voiceBriefing) return;
    voiceService.speak(plan.voiceBriefing, {
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false)
    });
  };

  const getSlotIcon = (idx) => {
    if (idx === 0) return <Sunrise className="w-4 h-4 text-amber-400" />;
    if (idx === 1) return <Sun className="w-4 h-4 text-cyan-400" />;
    if (idx === 2) return <Sunset className="w-4 h-4 text-indigo-400" />;
    return <Moon className="w-4 h-4 text-slate-400" />;
  };

  return (
    <div className="space-y-6">
      {/* Header & Voice Briefing */}
      <div className="surface-card rounded-xl p-5 border border-[#202738]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="font-mono text-[11px] font-semibold text-indigo-400 tracking-wider">
                HUMANCENTRIC OS // CHRONO-PLAN 06
              </span>
              <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-[#161c27] text-slate-400 border border-[#222a3d]">
                ALGORITHMIC TIMETABLE
              </span>
            </div>
            <h2 className="text-lg font-bold text-white tracking-tight">
              Personalized Chrono-Schedule
            </h2>
            <p className="text-xs text-[#7b8ca5] mt-0.5">
              Time-blocked academic agenda synthesized from approaching deadlines and pending milestones.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-center">
            <button
              onClick={playMorningBriefing}
              className="btn-tactile flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-mono text-xs font-semibold"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>{isSpeaking ? 'BRIEFING IN PROGRESS...' : 'PLAY MORNING BRIEFING'}</span>
            </button>

            <button
              onClick={generatePlan}
              className="btn-tactile p-2 rounded-lg bg-[#141824] hover:bg-[#1c2233] border border-[#232b3d] text-[#8696ad] hover:text-white"
              title="Regenerate Agenda"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Morning Briefing Transcription Box */}
        {plan && plan.voiceBriefing && (
          <div className="mt-4 p-3.5 rounded-lg bg-[#131825] border border-[#222c42] text-xs font-mono">
            <div className="text-[10px] text-indigo-400 mb-1 flex items-center gap-1 font-semibold">
              <Volume2 className="w-3 h-3" />
              {agentName} MORNING BRIEFING TRANSCRIPT
            </div>
            <p className="text-[#cbd5e1] italic font-sans leading-relaxed">
              "{plan.voiceBriefing}"
            </p>
          </div>
        )}
      </div>

      {/* Time-Blocked Agenda Feed */}
      {plan && plan.schedule && (
        <div className="space-y-3">
          <div className="text-xs font-mono text-[#788ca6] uppercase font-semibold tracking-wider px-1">
            SCHEDULED ACADEMIC TIME BLOCKS // TODAY
          </div>

          <div className="surface-base rounded-xl border border-[#1c2230] divide-y divide-[#171d29] overflow-hidden">
            {plan.schedule.map((block, idx) => (
              <div
                key={idx}
                className="p-4 hover:bg-[#111520] transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-lg bg-[#131724] border border-[#21293c] flex items-center justify-center shrink-0">
                    {getSlotIcon(idx)}
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-2 font-mono text-[10px]">
                      <span className="font-semibold text-indigo-400">
                        {block.timeBlock}
                      </span>
                      <span className={`px-1.5 py-0.2 rounded uppercase font-bold ${
                        block.priority === 'critical' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' :
                        block.priority === 'high' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                        'bg-slate-700/30 text-slate-300'
                      }`}>
                        {block.priority} PRIORITY
                      </span>
                    </div>

                    <h4 className="text-sm font-semibold text-white tracking-tight mt-1">
                      {block.focus}
                    </h4>
                    <p className="text-xs text-[#7d8fa8] mt-0.5">
                      {block.activity}
                    </p>
                  </div>
                </div>

                <div className="self-end md:self-center shrink-0">
                  {block.taskId && onTaskStatusToggle ? (
                    <button
                      onClick={() => onTaskStatusToggle(block.taskId)}
                      className="btn-tactile px-3 py-1 rounded bg-[#131722] hover:bg-emerald-950/40 border border-[#1e2638] hover:border-emerald-800/40 text-xs font-mono text-[#8b9cb5] hover:text-emerald-300 transition-colors flex items-center gap-1.5"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>RESOLVE</span>
                    </button>
                  ) : (
                    <span className="font-mono text-[10px] text-[#55647a]">
                      AUTO-SCHEDULED
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
