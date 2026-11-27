import React, { useState } from 'react';
import { 
  Volume2, Check, Sparkles, User, Users, Radio, Shield, 
  GraduationCap, Zap, Heart, BookOpen, Play, CheckCircle2
} from 'lucide-react';
import { VOICE_PERSONAS } from '../services/agentPersonas';
import { voiceService } from '../services/voiceService';

export default function VoiceAgentRoster({ activePersona, onSelectPersona }) {
  const [playingId, setPlayingId] = useState(null);
  const [filterGender, setFilterGender] = useState('all');

  const handleTestSample = (persona, e) => {
    e.stopPropagation();
    setPlayingId(persona.id);
    voiceService.setAgentPersona(persona);
    voiceService.speak(persona.sampleSpeech, {
      onEnd: () => setPlayingId(null),
      onError: () => setPlayingId(null)
    });
  };

  const handleSelect = (persona) => {
    voiceService.setAgentPersona(persona);
    onSelectPersona(persona);
  };

  const filteredPersonas = VOICE_PERSONAS.filter(p => {
    if (filterGender === 'male') return p.gender === 'male';
    if (filterGender === 'female') return p.gender === 'female';
    return true;
  });

  const getPersonaIcon = (persona) => {
    if (persona.ageTier === 'mentor') return <GraduationCap className="w-4 h-4" />;
    if (persona.ageTier === 'coach') return <Zap className="w-4 h-4" />;
    if (persona.ageTier === 'advisor') return <Heart className="w-4 h-4" />;
    return <Sparkles className="w-4 h-4" />;
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header Banner */}
      <div className="surface-card rounded-xl p-5 border border-[#202738]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="font-mono text-[11px] font-semibold text-indigo-400 tracking-wider">
                HUMANCENTRIC OS // VOICE AGENTS
              </span>
              <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-[#161c27] text-slate-400 border border-[#222a3d]">
                MULTI-PERSONA ROSTER
              </span>
            </div>
            <h2 className="text-lg font-bold text-white tracking-tight">
              Select Your Voice Memory Companion
            </h2>
            <p className="text-xs text-[#7b8ca5] mt-0.5">
              Choose your favorite AI companion across male (<strong className="text-indigo-400">KUBERA</strong>) and female (<strong className="text-emerald-400">TARA</strong>) personas spanning college peers, academic mentors, and focus advisors.
            </p>
          </div>

          {/* Gender Filter Tabs */}
          <div className="flex items-center gap-1.5 bg-[#0e121a] p-1 rounded-lg border border-[#1d2433] self-start md:self-center">
            {[
              { id: 'all', label: 'ALL PERSONAS (6)' },
              { id: 'male', label: 'MALE: KUBERA (3)' },
              { id: 'female', label: 'FEMALE: TARA (3)' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setFilterGender(tab.id)}
                className={`btn-tactile px-2.5 py-1 rounded text-[11px] font-mono transition-colors ${
                  filterGender === tab.id
                    ? 'bg-[#1a2233] text-indigo-300 font-semibold border border-[#2d3a54]'
                    : 'text-[#687994] hover:text-[#cbd5e1]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Current Active Persona Telemetry */}
        <div className="mt-4 pt-3 border-t border-[#181f2d] flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
          <div className="flex items-center gap-2">
            <span className="text-[#64748c]">ACTIVE AGENT:</span>
            <span className="px-2 py-0.5 rounded bg-indigo-950/70 border border-indigo-700/50 text-indigo-300 font-bold">
              {activePersona.name} ({activePersona.genderLabel}) · {activePersona.archetype}
            </span>
          </div>

          <div className="text-[11px] text-[#55667e]">
            VOCAL TONE: <span className="text-slate-300">{activePersona.tagline}</span>
          </div>
        </div>
      </div>

      {/* Persona Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredPersonas.map((persona) => {
          const isActive = activePersona.id === persona.id;
          const isPlaying = playingId === persona.id;
          const isMale = persona.gender === 'male';

          return (
            <div
              key={persona.id}
              onClick={() => handleSelect(persona)}
              className={`surface-card rounded-xl p-5 border cursor-pointer relative flex flex-col justify-between transition-all ${
                isActive
                  ? isMale
                    ? 'border-indigo-500/70 bg-[#121727] shadow-lg shadow-indigo-950/30'
                    : 'border-emerald-500/70 bg-[#0f191a] shadow-lg shadow-emerald-950/30'
                  : 'border-[#1e2535] hover:border-[#303c54]'
              }`}
            >
              <div>
                {/* Header Badge Row */}
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2">
                    <span className={`w-8 h-8 rounded-lg flex items-center justify-center font-mono font-bold text-xs border ${
                      isMale 
                        ? 'bg-indigo-950/50 text-indigo-300 border-indigo-800/40' 
                        : 'bg-emerald-950/50 text-emerald-300 border-emerald-800/40'
                    }`}>
                      {getPersonaIcon(persona)}
                    </span>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-sm text-white tracking-tight">
                          {persona.name}
                        </span>
                        <span className={`text-[9px] font-mono px-1.5 py-0.2 rounded font-semibold ${
                          isMale ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        }`}>
                          {persona.genderLabel.toUpperCase()}
                        </span>
                      </div>
                      <span className="text-[10px] font-mono text-[#6c7d96]">
                        {persona.ageGroup}
                      </span>
                    </div>
                  </div>

                  {isActive ? (
                    <span className="flex items-center gap-1 text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-indigo-500 text-white shadow-sm">
                      <Check className="w-3 h-3" /> ACTIVE
                    </span>
                  ) : (
                    <span className="text-[10px] font-mono text-[#526177] hover:text-white">
                      SELECT
                    </span>
                  )}
                </div>

                {/* Archetype & Description */}
                <div className="mt-1">
                  <h4 className="text-xs font-semibold text-indigo-300">
                    {persona.archetype}
                  </h4>
                  <p className="text-xs text-[#8c9cb3] mt-1 leading-relaxed">
                    {persona.tagline}
                  </p>
                </div>

                {/* Sample Speech Quote Box */}
                <div className="mt-3.5 p-3 rounded-lg bg-[#0b0e14] border border-[#1b2230] text-[11px] text-[#cbd5e1] italic leading-relaxed">
                  "{persona.sampleSpeech}"
                </div>
              </div>

              {/* Action Toolbar */}
              <div className="mt-4 pt-3 border-t border-[#181f2d] flex items-center justify-between gap-2 font-mono text-xs">
                <button
                  type="button"
                  onClick={(e) => handleTestSample(persona, e)}
                  className={`btn-tactile px-3 py-1.5 rounded-lg flex items-center gap-1.5 text-[11px] border ${
                    isPlaying
                      ? 'bg-rose-950/50 text-rose-300 border-rose-800/40 animate-pulse'
                      : 'bg-[#141824] hover:bg-[#1b2233] text-[#93a4be] hover:text-white border-[#21293b]'
                  }`}
                  title="Audition voice persona"
                >
                  <Volume2 className="w-3.5 h-3.5 text-indigo-400" />
                  <span>{isPlaying ? 'PREVIEWING...' : 'HEAR VOICE SAMPLE'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleSelect(persona)}
                  className={`btn-tactile px-3 py-1.5 rounded-lg text-[11px] font-semibold flex items-center gap-1 ${
                    isActive
                      ? 'bg-[#1a2235] text-indigo-300 border border-indigo-700/50'
                      : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                  }`}
                >
                  {isActive ? <Check className="w-3 h-3" /> : null}
                  <span>{isActive ? 'CURRENT' : 'USE AGENT'}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
