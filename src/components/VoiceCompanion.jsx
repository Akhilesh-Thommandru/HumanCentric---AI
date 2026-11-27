import React, { useState, useEffect } from 'react';
import { 
  Mic, MicOff, Volume2, Sparkles, CheckCircle2, Clock, AlertCircle, 
  RefreshCw, Send, Check, Trash2, Edit3, ShieldAlert, MessageSquarePlus, X,
  Radio, AudioWaveform, Sliders, ArrowUpRight, Terminal, BookOpen, AlertTriangle, Globe
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { voiceService } from '../services/voiceService';
import { aiService } from '../services/aiService';

export default function VoiceCompanion({ onMemorySaved, memories, activePersona, onOpenRoster }) {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interimText, setInterimText] = useState('');
  const [visualizerBars, setVisualizerBars] = useState(new Array(24).fill(6));
  const [volumeLevel, setVolumeLevel] = useState(0);
  const [extractedData, setExtractedData] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [noiseWarning, setNoiseWarning] = useState(null);
  const [statusNotice, setStatusNotice] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [manualInput, setManualInput] = useState('');
  const [showTextInput, setShowTextInput] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState('en-IN');

  const agentName = activePersona?.name || 'KUBERA';
  const welcomeMessage = activePersona?.welcomeMessage || "Hey! Welcome back. I'm KUBERA, your personal AI memory companion. How was your day? Tell me what happened, and I'll make sure the important things are remembered.";

  const languages = [
    { code: 'en-IN', label: 'English (India)' },
    { code: 'en-US', label: 'English (US)' },
    { code: 'en-GB', label: 'English (UK)' },
    { code: 'te-IN', label: 'Telugu (తెలుగు)' },
    { code: 'hi-IN', label: 'Hindi (हिंदी)' }
  ];

  const presets = [
    {
      title: "Academic & Hackathon Day",
      tag: "STANDARD",
      text: "Today I attended a machine learning class, completed my blockchain assignment, and worked on my hackathon project. I still need to prepare for tomorrow's examination."
    },
    {
      title: "Tenglish (Telugu + English)",
      tag: "CODE-MIXED",
      text: "Today Java class attend chesanu, assignment complete cheyyali, and tomorrow project review undi."
    },
    {
      title: "Hinglish (Hindi + English)",
      tag: "CODE-MIXED",
      text: "Aaj Data Structures class attend kiya, hackathon project pe kaam kiya, aur kal compiler design ka test prepare karna hai."
    },
    {
      title: "Ambient Noise Simulation",
      tag: "LOW CONFIDENCE",
      text: "Uh... ml... class... mumble...",
      forceConfidence: 0.35
    }
  ];

  const handleLanguageChange = (langCode) => {
    setSelectedLanguage(langCode);
    voiceService.setRecognitionLanguage(langCode);
  };

  const handleStartListening = () => {
    setNoiseWarning(null);
    setStatusNotice(null);
    setExtractedData(null);
    setInterimText('');
    setTranscript('');

    voiceService.setRecognitionLanguage(selectedLanguage);

    voiceService.startListening({
      onTranscriptChange: ({ fullText, interim }) => {
        setTranscript(fullText);
        setInterimText(interim);
      },
      onFinal: (finalText, conf) => {
        setTranscript(finalText);
        setInterimText('');
        setIsListening(false);
        processSpokenText(finalText, conf);
      },
      onError: (errMsg) => {
        setIsListening(false);
        setStatusNotice(errMsg);
      },
      onNoiseDetected: ({ message }) => {
        setNoiseWarning(message);
        voiceService.speak(message, {
          onStart: () => setIsSpeaking(true),
          onEnd: () => setIsSpeaking(false)
        });
      },
      onVisualizerData: (dataArray, avg) => {
        setVolumeLevel(avg);
        const sampled = [];
        const step = Math.floor(dataArray.length / 24) || 1;
        for (let i = 0; i < 24; i++) {
          sampled.push(Math.max(4, (dataArray[i * step] / 255) * 44));
        }
        setVisualizerBars(sampled);
      }
    });

    setIsListening(true);
  };

  const handleStopListening = () => {
    voiceService.stopListening();
    setIsListening(false);
  };

  const processSpokenText = async (text, conf = 0.95) => {
    if (!text || text.trim().length === 0) return;
    setIsProcessing(true);
    setNoiseWarning(null);
    setStatusNotice(null);

    const result = await aiService.processDailyConversation(text, conf);
    setIsProcessing(false);

    if (result.needsClarification) {
      setNoiseWarning(result.clarificationPrompt);
      voiceService.speak(result.clarificationPrompt, {
        onStart: () => setIsSpeaking(true),
        onEnd: () => setIsSpeaking(false)
      });
      return;
    }

    setExtractedData(result);

    if (result.voiceResponse) {
      voiceService.speak(result.voiceResponse, {
        onStart: () => setIsSpeaking(true),
        onEnd: () => setIsSpeaking(false)
      });
    }
  };

  const speakWelcome = () => {
    voiceService.speak(welcomeMessage, {
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false)
    });
  };

  const handleSaveConfirmedMemories = () => {
    if (!extractedData || !extractedData.items || extractedData.items.length === 0) return;

    if (onMemorySaved) {
      onMemorySaved(extractedData.items);
    }

    try {
      confetti({ particleCount: 60, spread: 60, origin: { y: 0.7 } });
    } catch (e) {}

    const successMsg = `Committed ${extractedData.items.length} items to your permanent memory bank.`;
    voiceService.speak(successMsg, {
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false)
    });

    setExtractedData(null);
    setTranscript('');
    setInterimText('');
    setManualInput('');
  };

  const handleRemoveItem = (index) => {
    const updated = [...extractedData.items];
    updated.splice(index, 1);
    setExtractedData({ ...extractedData, items: updated });
  };

  const handleApplyPreset = (preset) => {
    setTranscript(preset.text);
    processSpokenText(preset.text, preset.forceConfidence || 0.95);
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (!manualInput.trim()) return;
    setTranscript(manualInput);
    processSpokenText(manualInput, 0.95);
  };

  return (
    <div className="space-y-6">
      {/* Active Voice Agent Greeting Console */}
      <div className="surface-card rounded-xl p-5 border border-[#232b3d]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className={`w-10 h-10 rounded-lg border flex items-center justify-center font-mono font-bold text-xs shrink-0 ${
              activePersona?.gender === 'female' 
                ? 'bg-emerald-950/50 text-emerald-300 border-emerald-800/40' 
                : 'bg-[#182030] text-indigo-400 border-[#2e3b54]'
            }`}>
              {isSpeaking ? (
                <span className="w-3 h-3 rounded-full bg-emerald-400 animate-ping"></span>
              ) : (
                <Radio className="w-4 h-4" />
              )}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="font-mono text-[11px] font-semibold text-indigo-400 tracking-wider">
                  {agentName} CONVERSATIONAL AGENT
                </span>
                <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-[#161c27] text-slate-300 border border-[#222a3d]">
                  {activePersona?.archetype || 'Voice Companion'}
                </span>
                <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  ONLINE
                </span>
              </div>
              <p className="text-sm text-[#cbd5e1] leading-relaxed font-normal">
                "{welcomeMessage}"
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start md:self-center shrink-0">
            <button
              onClick={speakWelcome}
              className="btn-tactile flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#161c28] hover:bg-[#1f283a] border border-[#263145] text-xs font-mono text-[#cbd5e1] hover:text-white"
            >
              <Volume2 className="w-3.5 h-3.5 text-indigo-400" />
              <span>{isSpeaking ? 'SPEAKING...' : 'PLAY GREETING'}</span>
            </button>

            {onOpenRoster && (
              <button
                onClick={onOpenRoster}
                className="btn-tactile px-3 py-1.5 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/40 text-indigo-300 text-xs font-mono"
              >
                SWITCH AGENT
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Notice Banner */}
      {statusNotice && (
        <div className="p-3 rounded-lg bg-[#1b151a] border border-rose-900/40 text-rose-300 text-xs font-mono flex items-center justify-between gap-3 animate-fadeIn">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{statusNotice}</span>
          </div>
          <button onClick={() => setStatusNotice(null)} className="text-rose-400 hover:text-rose-200">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Main Dual-Console Workstation */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: The Acoustic Control Station (7 Cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="surface-base rounded-xl border border-[#202738] p-5">
            {/* Console Header Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-[#1a2130] text-xs font-mono">
              <span className="text-[#8899b2] flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${isListening ? 'bg-rose-500 recording-indicator' : 'bg-slate-600'}`}></span>
                CHANNEL 01 // AUDIO INGESTION
              </span>

              {/* Language / Dialect Switcher for Crystal-Clear Recognition */}
              <div className="flex items-center gap-1">
                <Globe className="w-3 h-3 text-[#62738c]" />
                <select
                  value={selectedLanguage}
                  onChange={(e) => handleLanguageChange(e.target.value)}
                  className="bg-[#0b0e14] border border-[#222a3d] rounded px-2 py-0.5 text-[11px] font-mono text-indigo-300 focus:outline-none focus:border-indigo-500"
                >
                  {languages.map(lang => (
                    <option key={lang.code} value={lang.code}>{lang.label}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Tactile VU Meter Bar */}
            <div className="surface-inset rounded-lg p-3 border border-[#171c26] mb-4">
              <div className="flex items-center justify-between text-[10px] font-mono text-[#61728d] mb-1.5">
                <span>VU METER · SIGNAL SPECTRUM</span>
                <span className={isListening ? 'text-emerald-400 font-semibold' : ''}>
                  {isListening ? `MIC ACTIVE (dB: ${Math.round(volumeLevel)})` : 'STANDBY'}
                </span>
              </div>
              <div className="flex items-end justify-between gap-1 h-12 px-1">
                {visualizerBars.map((height, i) => (
                  <div
                    key={i}
                    className={`w-full rounded-sm vu-bar ${
                      isListening
                        ? i > 18 ? 'bg-rose-500' : i > 12 ? 'bg-amber-400' : 'bg-indigo-400'
                        : 'bg-[#1b2230]'
                    }`}
                    style={{ height: isListening ? `${height}px` : '4px' }}
                  ></div>
                ))}
              </div>
            </div>

            {/* Tactile Hardware Recording Trigger */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <button
                onClick={isListening ? handleStopListening : handleStartListening}
                className={`btn-tactile flex-1 py-3 px-5 rounded-lg font-mono font-semibold text-xs flex items-center justify-center gap-2.5 shadow-sm transition-all ${
                  isListening
                    ? 'bg-rose-600 hover:bg-rose-700 text-white border border-rose-500 shadow-rose-950/40'
                    : 'bg-[#1b2232] hover:bg-[#232c42] text-white border border-[#2f3b55]'
                }`}
              >
                {isListening ? (
                  <>
                    <MicOff className="w-4 h-4 text-white" />
                    <span>[ HALT CAPTURE ] TAP WHEN FINISHED SPEAKING</span>
                  </>
                ) : (
                  <>
                    <Mic className="w-4 h-4 text-indigo-400" />
                    <span>[ REC ] TAP TO SPEAK TO {agentName}</span>
                  </>
                )}
              </button>

              <button
                onClick={() => setShowTextInput(!showTextInput)}
                className="btn-tactile px-3.5 py-3 rounded-lg bg-[#121622] hover:bg-[#181e2e] border border-[#20283a] text-xs font-mono text-[#8a9bb5] hover:text-white flex items-center justify-center gap-2"
              >
                <MessageSquarePlus className="w-3.5 h-3.5" />
                <span>{showTextInput ? 'HIDE TEXT' : 'TEXT INPUT'}</span>
              </button>
            </div>

            {/* Continuous speech instruction */}
            <div className="mt-2.5 flex items-center justify-between text-[10px] font-mono text-[#6c7d99] pt-2 border-t border-[#171d29]">
              <span>CONTINUOUS MODE: Active (pauses won't cut you off)</span>
              <span>TAP [HALT CAPTURE] TO PROCESS</span>
            </div>

            {/* Noise Alert */}
            {noiseWarning && (
              <div className="mt-3 p-3 rounded-lg bg-[#1f1911] border border-amber-900/40 text-amber-300 text-xs font-mono flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-amber-200">Acoustic Clarity Notice:</div>
                  <div className="text-amber-300/90 mt-0.5">{noiseWarning}</div>
                </div>
              </div>
            )}

            {/* Direct Text Input (Quiet Mode) */}
            {showTextInput && (
              <form onSubmit={handleManualSubmit} className="mt-4 pt-3 border-t border-[#1a2130] space-y-2">
                <label className="block text-[11px] font-mono text-[#8292ab]">
                  QUIET MODE // TYPE ACADEMIC CONVERSATION DIRECTLY:
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={manualInput}
                    onChange={(e) => setManualInput(e.target.value)}
                    placeholder="e.g. Attended ML lecture, submitted blockchain lab, tomorrow exam prep..."
                    className="flex-1 bg-[#0b0e14] border border-[#222a3a] rounded-lg px-3 py-2 text-xs text-white placeholder-[#4c5a70] focus:outline-none focus:border-indigo-500 font-sans"
                  />
                  <button
                    type="submit"
                    disabled={!manualInput.trim()}
                    className="btn-tactile px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white font-mono text-xs font-medium"
                  >
                    EXTRACT
                  </button>
                </div>
              </form>
            )}

            {/* Live Conversation Transcript */}
            {(transcript || interimText) && (
              <div className="mt-4 surface-card rounded-lg p-3.5 border border-[#242d40]">
                <div className="flex items-center justify-between mb-2 pb-1.5 border-b border-[#1c2333] text-[11px] font-mono text-[#8b9cb5]">
                  <span className="flex items-center gap-1.5">
                    <Terminal className="w-3 h-3 text-indigo-400" />
                    CAPTURED SPEECH STREAM (LIVE)
                  </span>
                  <button
                    onClick={() => setIsEditing(!isEditing)}
                    className="text-xs hover:text-white flex items-center gap-1 text-[#6b7d99]"
                  >
                    <Edit3 className="w-3 h-3" />
                    <span>{isEditing ? 'LOCK' : 'EDIT'}</span>
                  </button>
                </div>

                {isEditing ? (
                  <textarea
                    value={transcript}
                    onChange={(e) => setTranscript(e.target.value)}
                    className="w-full bg-[#0b0e14] border border-[#283247] rounded p-2.5 text-xs text-slate-100 font-sans focus:outline-none focus:border-indigo-500"
                    rows={3}
                  />
                ) : (
                  <p className="text-xs text-[#cbd5e1] leading-relaxed font-sans">
                    {transcript}
                    {interimText && <span className="text-indigo-400 font-medium"> {interimText}</span>}
                  </p>
                )}

                {isEditing && (
                  <button
                    onClick={() => processSpokenText(transcript, 1.0)}
                    className="btn-tactile mt-2 px-3 py-1 rounded bg-indigo-600 hover:bg-indigo-500 text-[11px] font-mono text-white flex items-center gap-1"
                  >
                    <Send className="w-3 h-3" />
                    RE-PROCESS
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Quick Scenario Cartridges */}
          <div className="surface-card rounded-xl p-4 border border-[#1f2636]">
            <div className="flex items-center justify-between mb-3 text-[11px] font-mono text-[#7687a1]">
              <span className="flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-indigo-400" />
                ACADEMIC SCENARIO CARTRIDGES
              </span>
              <span className="text-[#516078]">QUICK LOAD</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {presets.map((preset, idx) => (
                <button
                  key={idx}
                  onClick={() => handleApplyPreset(preset)}
                  className="btn-tactile text-left p-2.5 rounded-lg bg-[#0e121a] hover:bg-[#151b27] border border-[#1d2433] hover:border-[#2f3c54] group"
                >
                  <div className="flex items-center justify-between text-[10px] font-mono text-[#61738e] mb-1">
                    <span>PRESET #{idx + 1}</span>
                    <span className="px-1 py-0.2 rounded bg-[#131822] text-indigo-400 border border-[#202738]">
                      {preset.tag}
                    </span>
                  </div>
                  <div className="text-xs font-semibold text-[#cbd5e1] group-hover:text-white">
                    {preset.title}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Extracted Memory Ledger (5 Cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="surface-base rounded-xl border border-[#202738] p-5">
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#1c2333] text-xs font-mono">
              <span className="text-[#8899b2] flex items-center gap-2">
                <BookOpen className="w-3.5 h-3.5 text-indigo-400" />
                MEMORY EXTRACTION STAGING
              </span>
              {extractedData?.items && (
                <span className="text-emerald-400 font-semibold">
                  {extractedData.items.length} EXTRACTED
                </span>
              )}
            </div>

            {isProcessing ? (
              <div className="py-16 text-center text-[#7485a0] space-y-2">
                <RefreshCw className="w-5 h-5 animate-spin mx-auto text-indigo-400" />
                <p className="font-mono text-xs">PARSING CONVERSATION & CATEGORIZING...</p>
              </div>
            ) : extractedData?.items && extractedData.items.length > 0 ? (
              <div className="space-y-3">
                {extractedData.voiceResponse && (
                  <div className="p-3 rounded-lg bg-[#141a27] border border-[#25324a] text-xs text-[#cbd5e1]">
                    <div className="text-[10px] font-mono text-indigo-400 mb-1 flex items-center gap-1 font-semibold">
                      <Volume2 className="w-3 h-3" />
                      {agentName} AURAL CONFIRMATION
                    </div>
                    <p className="italic font-sans text-slate-300">
                      "{extractedData.voiceResponse}"
                    </p>
                  </div>
                )}

                <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
                  {extractedData.items.map((item, idx) => (
                    <div
                      key={idx}
                      className="surface-card rounded-lg p-3 border border-[#20293d] flex items-start justify-between gap-2.5"
                    >
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className={`px-1.5 py-0.2 rounded text-[9px] font-mono uppercase font-bold tracking-wider ${
                            item.category === 'academics' ? 'bg-cyan-500/10 text-cyan-300 border border-cyan-500/20' :
                            item.category === 'assignments' ? 'bg-amber-500/10 text-amber-300 border border-amber-500/20' :
                            item.category === 'exams' ? 'bg-rose-500/10 text-rose-300 border border-rose-500/20' :
                            item.category === 'projects' ? 'bg-indigo-500/10 text-indigo-300 border border-indigo-500/20' :
                            'bg-slate-700/30 text-slate-300'
                          }`}>
                            {item.type || item.category}
                          </span>

                          <span className="text-[9px] font-mono text-[#61738e]">
                            STATUS: {item.status}
                          </span>
                        </div>

                        <div className="text-xs font-semibold text-white mt-1 leading-snug">
                          {item.title}
                        </div>
                        {item.details && (
                          <div className="text-[11px] text-[#7d8ea6] mt-0.5 line-clamp-2">
                            {item.details}
                          </div>
                        )}
                        {item.dueDate && (
                          <div className="text-[10px] font-mono text-amber-400 mt-1 flex items-center gap-1">
                            <Clock className="w-2.5 h-2.5" />
                            DUE: {item.dueDate}
                          </div>
                        )}
                      </div>

                      <button
                        onClick={() => handleRemoveItem(idx)}
                        className="text-[#55647d] hover:text-rose-400 p-1 transition-colors"
                        title="Remove"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                <button
                  onClick={handleSaveConfirmedMemories}
                  className="btn-tactile w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-mono text-xs font-semibold flex items-center justify-center gap-2 shadow-sm"
                >
                  <Check className="w-4 h-4" />
                  <span>COMMIT ALL TO MEMORY LEDGER</span>
                </button>
              </div>
            ) : (
              <div className="py-14 text-center text-[#596982] space-y-2">
                <AudioWaveform className="w-8 h-8 mx-auto text-[#2a354c]" />
                <p className="font-mono text-xs">NO MEMORIES STAGED YET</p>
                <p className="text-[11px] text-[#6d7e99] max-w-xs mx-auto">
                  Speak about your classes, assignments, hackathon updates or exams to see structured memories extracted here.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
