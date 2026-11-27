import React, { useState, useEffect } from 'react';
import { BarChart3, Volume2, Sparkles, Trophy, AlertCircle, Award, Target, CheckCircle2, TrendingUp, Lightbulb, Compass, FileCheck } from 'lucide-react';
import { voiceService } from '../services/voiceService';
import { aiService } from '../services/aiService';

export default function WeeklyInsights({ memories, activePersona }) {
  const [summary, setSummary] = useState(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const agentName = activePersona?.name || 'KUBERA';

  useEffect(() => {
    const data = aiService.generateWeeklySummary();
    setSummary(data);
  }, [memories]);

  const playWeeklyReflection = () => {
    if (!summary || !summary.voiceSummary) return;
    voiceService.speak(summary.voiceSummary, {
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false)
    });
  };

  if (!summary) return null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="surface-card rounded-xl p-5 border border-[#202738]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="font-mono text-[11px] font-semibold text-indigo-400 tracking-wider">
                HUMANCENTRIC OS // RETROSPECTIVE 07
              </span>
              <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-[#161c27] text-slate-400 border border-[#222a3d]">
                WEEKLY AUDIT
              </span>
            </div>
            <h2 className="text-lg font-bold text-white tracking-tight">
              Academic Velocity & Retrospective
            </h2>
            <p className="text-xs text-[#7b8ca5] mt-0.5">
              Synthesis of milestones reached, concepts retained, and strategic directives for next week.
            </p>
          </div>

          <button
            onClick={playWeeklyReflection}
            className="btn-tactile flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-mono text-xs font-semibold self-start sm:self-center"
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>{isSpeaking ? 'DEBRIEF PLAYING...' : 'PLAY VOICE RETROSPECTIVE'}</span>
          </button>
        </div>

        {/* Voice Retrospective Script Box */}
        {summary.voiceSummary && (
          <div className="mt-4 p-3.5 rounded-lg bg-[#131825] border border-[#222c42] text-xs font-mono">
            <div className="text-[10px] text-indigo-400 mb-1 flex items-center gap-1 font-semibold">
              <Volume2 className="w-3 h-3" />
              {agentName} WEEKLY DEBRIEF TRANSCRIPT
            </div>
            <p className="text-[#cbd5e1] italic font-sans leading-relaxed">
              "{summary.voiceSummary}"
            </p>
          </div>
        )}
      </div>

      {/* Telemetry Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="surface-base rounded-xl p-4 border border-[#1e2535]">
          <div className="flex items-center justify-between text-[11px] font-mono text-[#667791]">
            <span>ACTIVITIES COMPLETED</span>
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-white mt-1.5">
            {summary.activitiesCompletedCount}
          </div>
          <div className="text-[10px] font-mono text-emerald-400 mt-1 flex items-center gap-1">
            <TrendingUp className="w-2.5 h-2.5" /> STEADY CADENCE
          </div>
        </div>

        <div className="surface-base rounded-xl p-4 border border-[#1e2535]">
          <div className="flex items-center justify-between text-[11px] font-mono text-[#667791]">
            <span>ASSIGNMENTS SUBMITTED</span>
            <FileCheck className="w-3.5 h-3.5 text-indigo-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-white mt-1.5">
            {summary.assignmentsFinishedCount}
          </div>
          <div className="text-[10px] font-mono text-indigo-400 mt-1">
            VERIFIED DELIVERABLES
          </div>
        </div>

        <div className="surface-base rounded-xl p-4 border border-[#1e2535]">
          <div className="flex items-center justify-between text-[11px] font-mono text-[#667791]">
            <span>PENDING QUEUE</span>
            <Target className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-white mt-1.5">
            {summary.pendingCount}
          </div>
          <div className="text-[10px] font-mono text-amber-400 mt-1">
            SLATED FOR NEXT SPRINT
          </div>
        </div>

        <div className="surface-base rounded-xl p-4 border border-[#1e2535]">
          <div className="flex items-center justify-between text-[11px] font-mono text-[#667791]">
            <span>MILESTONES WON</span>
            <Trophy className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-white mt-1.5">
            {summary.achievementsCount}
          </div>
          <div className="text-[10px] font-mono text-amber-400 mt-1">
            ACHIEVEMENTS RECORDED
          </div>
        </div>
      </div>

      {/* Two-Column Deep Dive */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Achievements & Concepts */}
        <div className="surface-base rounded-xl p-5 border border-[#1e2535] space-y-3">
          <div className="flex items-center gap-2 pb-2 border-b border-[#181f2c] text-xs font-mono font-semibold text-white">
            <Award className="w-4 h-4 text-emerald-400" />
            <span>KNOWLEDGE ACQUIRED & MILESTONES</span>
          </div>

          <div className="space-y-2">
            {summary.achievementsList.map((ach, i) => (
              <div key={i} className="p-3 rounded-lg bg-[#0e121a] border border-[#1d2536] text-xs flex items-start gap-2.5">
                <Trophy className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                <span className="text-[#cbd5e1] font-sans font-medium">{ach}</span>
              </div>
            ))}
            {summary.learningHighlights.map((lrn, i) => (
              <div key={i} className="p-3 rounded-lg bg-[#0e121a] border border-[#1d2536] text-xs flex items-start gap-2.5">
                <Lightbulb className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5" />
                <span className="text-[#cbd5e1] font-sans font-medium">{lrn}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Strategic Directives */}
        <div className="surface-base rounded-xl p-5 border border-[#1e2535] space-y-3">
          <div className="flex items-center gap-2 pb-2 border-b border-[#181f2c] text-xs font-mono font-semibold text-white">
            <Compass className="w-4 h-4 text-indigo-400" />
            <span>{agentName} STRATEGIC DIRECTIVES // NEXT WEEK</span>
          </div>

          <div className="space-y-2">
            {summary.suggestions.map((sug, i) => (
              <div key={i} className="p-3 rounded-lg bg-[#0e121a] border border-[#1d2536] text-xs flex items-start gap-3">
                <span className="w-5 h-5 rounded bg-[#161c28] border border-[#232b3d] text-indigo-400 font-mono text-[10px] font-bold flex items-center justify-center shrink-0">
                  {i + 1}
                </span>
                <p className="text-[#cbd5e1] font-sans leading-relaxed">
                  {sug}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
