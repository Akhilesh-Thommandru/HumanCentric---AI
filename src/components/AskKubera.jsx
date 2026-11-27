import React, { useState } from 'react';
import { Search, Mic, MicOff, Volume2, Sparkles, CheckCircle2, ShieldCheck, Database, ArrowRight, CornerDownLeft, Terminal, FileText } from 'lucide-react';
import { voiceService } from '../services/voiceService';
import { aiService } from '../services/aiService';

export default function AskKubera({ memories, activePersona }) {
  const [query, setQuery] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(false);
  const [askNotice, setAskNotice] = useState(null);

  const agentName = activePersona?.name || 'KUBERA';

  const suggestedQuestions = [
    { label: "Yesterday's Lectures", text: "What did I study yesterday?" },
    { label: "Pending Deliverables", text: "Which assignments are still pending?" },
    { label: "Hackathon Progress", text: "What progress did I make on my hackathon project?" },
    { label: "Approaching Exams", text: "What deadlines are approaching?" },
    { label: "Knowledge Acquired", text: "What did I learn last week?" }
  ];

  const handleSearch = async (textToQuery = query) => {
    if (!textToQuery || textToQuery.trim().length === 0) return;
    setLoading(true);
    setResponse(null);
    setAskNotice(null);

    const result = await aiService.answerMemoryQuery(textToQuery);
    setLoading(false);
    setResponse(result);

    if (result.answer) {
      voiceService.speak(result.answer, {
        onStart: () => setIsSpeaking(true),
        onEnd: () => setIsSpeaking(false)
      });
    }
  };

  const handleVoiceQuery = () => {
    if (isListening) {
      voiceService.stopListening();
      setIsListening(false);
      return;
    }

    voiceService.startListening({
      onInterim: (text) => setQuery(text),
      onFinal: (text) => {
        setQuery(text);
        setIsListening(false);
        handleSearch(text);
      },
      onError: (err) => {
        setIsListening(false);
        setAskNotice(err);
      }
    });

    setIsListening(true);
  };

  const replayVoice = () => {
    if (response && response.answer) {
      voiceService.speak(response.answer, {
        onStart: () => setIsSpeaking(true),
        onEnd: () => setIsSpeaking(false)
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="surface-card rounded-xl p-5 border border-[#202738]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="font-mono text-[11px] font-semibold text-indigo-400 tracking-wider">
                HUMANCENTRIC OS // QUERY CONSOLE 05
              </span>
              <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-[#161c27] text-slate-400 border border-[#222a3d]">
                DETERMINISTIC RETRIEVAL
              </span>
            </div>
            <h2 className="text-lg font-bold text-white tracking-tight">
              Acoustic Memory Retrieval Console
            </h2>
            <p className="text-xs text-[#7b8ca5] mt-0.5">
              Query verified previous activities via speech or text. KUBERA strictly quotes stored memories.
            </p>
          </div>

          <div className="flex items-center gap-2 font-mono text-xs text-emerald-400 bg-emerald-950/30 border border-emerald-800/30 px-3 py-1.5 rounded-lg self-start sm:self-center">
            <ShieldCheck className="w-4 h-4" />
            <span>ZERO HALLUCINATION PROTOCOL</span>
          </div>
        </div>

        {/* Command Bar */}
        <div className="mt-5 flex items-center gap-2 bg-[#0a0d13] border border-[#232c40] rounded-lg p-2 focus-within:border-indigo-500 transition-colors">
          <Terminal className="w-4 h-4 text-indigo-400 ml-2 shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            placeholder="Type query or tap mic: 'What did I study yesterday?', 'Which assignments are pending?'"
            className="flex-1 bg-transparent border-none text-xs text-slate-100 placeholder-[#4c5c75] focus:outline-none px-2 font-mono"
          />

          <button
            onClick={handleVoiceQuery}
            className={`btn-tactile p-2 rounded-md transition-colors ${
              isListening
                ? 'bg-rose-600 text-white'
                : 'bg-[#151a26] hover:bg-[#1d2538] text-indigo-400 border border-[#232b3d]'
            }`}
            title="Acoustic Query"
          >
            {isListening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
          </button>

          <button
            onClick={() => handleSearch()}
            disabled={loading || !query.trim()}
            className="btn-tactile px-3.5 py-1.5 rounded-md bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white font-mono text-xs font-semibold flex items-center gap-1.5"
          >
            <span>{loading ? 'RETRIEVING...' : 'QUERY'}</span>
            <CornerDownLeft className="w-3 h-3" />
          </button>
        </div>

        {askNotice && (
          <div className="mt-3 p-3 rounded-lg bg-[#1a1418] border border-rose-900/40 text-xs font-mono text-rose-300 flex items-center justify-between">
            <span>{askNotice}</span>
            <button onClick={() => setAskNotice(null)} className="text-slate-400 hover:text-white ml-2">✕</button>
          </div>
        )}

        {/* Suggested Queries */}
        <div className="mt-4 flex flex-wrap items-center gap-1.5 pt-3 border-t border-[#171e2c]">
          <span className="text-[10px] font-mono text-[#5f718a] mr-1">CARTRIDGES:</span>
          {suggestedQuestions.map((sq, idx) => (
            <button
              key={idx}
              onClick={() => {
                setQuery(sq.text);
                handleSearch(sq.text);
              }}
              className="btn-tactile text-[11px] font-mono px-2.5 py-1 rounded bg-[#0f121a] hover:bg-[#151a26] border border-[#1b2232] text-[#8697af] hover:text-white transition-colors"
            >
              {sq.label}
            </button>
          ))}
        </div>
      </div>

      {/* Answer Dossier Card */}
      {response && (
        <div className="surface-base rounded-xl p-5 border border-[#232c40] space-y-4 animate-fadeIn">
          <div className="flex items-center justify-between pb-3 border-b border-[#1b2333]">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
              <span className="font-mono text-xs font-semibold text-white">
                {agentName} INTELLIGENCE DOSSIER
              </span>
              <span className="font-mono text-[10px] text-[#637590]">
                TIMESTAMP: {new Date().toLocaleTimeString()}
              </span>
            </div>

            <button
              onClick={replayVoice}
              className="btn-tactile flex items-center gap-1.5 px-3 py-1 rounded bg-[#131722] hover:bg-[#1a2130] border border-[#232b3d] text-xs font-mono text-indigo-300 hover:text-white"
            >
              <Volume2 className="w-3.5 h-3.5 text-indigo-400" />
              <span>{isSpeaking ? 'SPEAKING...' : 'REPLAY AUDIO'}</span>
            </button>
          </div>

          <div className="surface-card rounded-lg p-4 border border-[#20293d]">
            <p className="text-sm text-[#e2e8f0] leading-relaxed font-sans font-normal">
              "{response.answer}"
            </p>
          </div>

          {/* Citations & Verified Evidence */}
          {response.matchedMemories && response.matchedMemories.length > 0 && (
            <div className="pt-2">
              <div className="flex items-center gap-1.5 text-xs font-mono text-[#788ba3] mb-2 font-semibold">
                <Database className="w-3.5 h-3.5 text-indigo-400" />
                <span>VERIFIED SOURCE CITATIONS ({response.matchedMemories.length} RECORDS):</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {response.matchedMemories.map((item) => (
                  <div key={item.id} className="p-3 rounded-lg bg-[#0e121a] border border-[#1d2536] text-xs font-mono">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold text-indigo-300 font-sans">{item.title}</span>
                      <span className="text-[10px] text-[#55647a]">{item.timestamp?.split('T')[0]}</span>
                    </div>
                    {item.details && <p className="text-[#788aa3] text-[11px] font-sans mt-0.5 line-clamp-2">{item.details}</p>}
                    <div className="mt-1.5 flex items-center gap-1.5 text-[9px] text-[#5d6e87]">
                      <span className="px-1 py-0.2 rounded bg-[#131722] text-[#8ba0be] border border-[#1e2638]">
                        {item.category.toUpperCase()}
                      </span>
                      <span>STATUS: {item.status.toUpperCase()}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
