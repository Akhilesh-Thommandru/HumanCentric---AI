import React, { useState, useEffect } from 'react';
import { Settings, Volume2, Key, Sliders, Mic, RefreshCw, Check, X, ShieldCheck, Cpu } from 'lucide-react';
import { voiceService } from '../services/voiceService';
import { memoryStorage } from '../services/memoryStorage';

export default function SettingsModal({ isOpen, onClose, onResetData }) {
  const [settings, setSettings] = useState(memoryStorage.getSettings());
  const [voices, setVoices] = useState([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState('');
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const available = voiceService.getAvailableVoices();
      setVoices(available);
      if (voiceService.selectedVoice) {
        setSelectedVoiceURI(voiceService.selectedVoice.voiceURI);
      }
      setSettings(memoryStorage.getSettings());
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSave = () => {
    memoryStorage.saveSettings(settings);
    if (selectedVoiceURI) {
      voiceService.setVoice(selectedVoiceURI);
    }
    voiceService.voiceRate = settings.speechRate || 1.0;
    voiceService.voicePitch = settings.speechPitch || 1.05;
    voiceService.confidenceThreshold = settings.confidenceThreshold || 0.5;

    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
    }, 600);
  };

  const handleTestVoice = () => {
    if (selectedVoiceURI) {
      voiceService.setVoice(selectedVoiceURI);
    }
    voiceService.voiceRate = settings.speechRate || 1.0;
    voiceService.voicePitch = settings.speechPitch || 1.05;
    voiceService.speak("Acoustic calibration confirmed. I'm KUBERA, your personal voice memory companion.");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="surface-elevated rounded-xl p-5 max-w-lg w-full border border-[#2b354c] space-y-5 relative max-h-[90vh] overflow-y-auto font-sans">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[#202738]">
          <div className="flex items-center gap-2">
            <Cpu className="w-4 h-4 text-indigo-400" />
            <h3 className="font-mono text-xs font-bold text-white tracking-wider">
              KUBERA STUDIO CONFIGURATION // CONTROL PANEL
            </h3>
          </div>
          <button onClick={onClose} className="p-1 rounded text-[#64748b] hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Voice Selection */}
        <div className="space-y-2">
          <label className="text-[11px] font-mono text-[#8a9bb2] uppercase font-semibold flex items-center gap-1.5">
            <Volume2 className="w-3.5 h-3.5 text-indigo-400" />
            SYNTHESIS ENGINE & REGIONAL DIALECT
          </label>
          <select
            value={selectedVoiceURI}
            onChange={(e) => setSelectedVoiceURI(e.target.value)}
            className="w-full bg-[#0a0d14] border border-[#232b3d] rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
          >
            {voices.length === 0 ? (
              <option value="">System Default Synthesizer</option>
            ) : (
              voices.map((v) => (
                <option key={v.voiceURI} value={v.voiceURI}>
                  {v.name} ({v.lang})
                </option>
              ))
            )}
          </select>

          <div className="flex items-center justify-between pt-0.5 text-[10px] font-mono text-[#61728c]">
            <span>Optimal: Indian English (en-IN) or Natural UK</span>
            <button
              onClick={handleTestVoice}
              className="btn-tactile text-[10px] px-2.5 py-0.5 rounded bg-[#161c28] hover:bg-[#1e2638] text-indigo-300 border border-[#263145]"
            >
              TEST TONE
            </button>
          </div>
        </div>

        {/* Speed & Pitch Calibration */}
        <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#1a2130]">
          <div>
            <label className="text-[10px] font-mono text-[#7b8ca5] block mb-1">
              RATE: {settings.speechRate || 1.0}X
            </label>
            <input
              type="range"
              min="0.75"
              max="1.3"
              step="0.05"
              value={settings.speechRate || 1.0}
              onChange={(e) => setSettings({ ...settings, speechRate: parseFloat(e.target.value) })}
              className="w-full accent-indigo-500"
            />
          </div>

          <div>
            <label className="text-[10px] font-mono text-[#7b8ca5] block mb-1">
              PITCH: {settings.speechPitch || 1.05}
            </label>
            <input
              type="range"
              min="0.8"
              max="1.3"
              step="0.05"
              value={settings.speechPitch || 1.05}
              onChange={(e) => setSettings({ ...settings, speechPitch: parseFloat(e.target.value) })}
              className="w-full accent-indigo-500"
            />
          </div>
        </div>

        {/* Noise Filter Threshold */}
        <div className="space-y-1.5 pt-2 border-t border-[#1a2130]">
          <label className="text-[11px] font-mono text-[#8a9bb2] uppercase font-semibold flex items-center gap-1.5">
            <Mic className="w-3.5 h-3.5 text-indigo-400" />
            ACOUSTIC FILTER & CONFIDENCE GATE
          </label>
          <p className="text-[10px] font-mono text-[#60708a]">
            If confidence falls below threshold, KUBERA requests clarification instead of writing false memories.
          </p>
          <input
            type="range"
            min="0.3"
            max="0.8"
            step="0.05"
            value={settings.confidenceThreshold || 0.5}
            onChange={(e) => setSettings({ ...settings, confidenceThreshold: parseFloat(e.target.value) })}
            className="w-full accent-indigo-500"
          />
          <div className="flex justify-between text-[9px] font-mono text-[#52627a]">
            <span>Permissive (0.3)</span>
            <span>Active: {settings.confidenceThreshold || 0.5}</span>
            <span>Strict (0.8)</span>
          </div>
        </div>

        {/* Gemini API Key */}
        <div className="space-y-1.5 pt-2 border-t border-[#1a2130]">
          <label className="text-[11px] font-mono text-[#8a9bb2] uppercase font-semibold flex items-center gap-1.5">
            <Key className="w-3.5 h-3.5 text-indigo-400" />
            GOOGLE GEMINI API KEY (OPTIONAL)
          </label>
          <p className="text-[10px] font-mono text-[#60708a]">
            Default: Built-in local multilingual NLP runs 100% offline. Adding a key enhances conversational depth.
          </p>
          <input
            type="password"
            value={settings.geminiApiKey || ''}
            onChange={(e) => setSettings({ ...settings, geminiApiKey: e.target.value })}
            placeholder="AIzaSy..."
            className="w-full bg-[#0a0d14] border border-[#232b3d] rounded-lg p-2 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
          />
        </div>

        {/* Purge / Reset */}
        <div className="pt-2 border-t border-[#1a2130] flex items-center justify-between">
          <button
            onClick={() => {
              if (confirm("Reset local memory store to default sample data?")) {
                onResetData();
                onClose();
              }
            }}
            className="text-[11px] font-mono text-rose-400 hover:text-rose-300 flex items-center gap-1"
          >
            <RefreshCw className="w-3 h-3" /> RESTORE FACTORY SAMPLES
          </button>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#1a2130]">
          <button
            onClick={onClose}
            className="btn-tactile px-3 py-1.5 rounded-lg text-xs font-mono text-[#7687a0] hover:text-white"
          >
            CANCEL
          </button>
          <button
            onClick={handleSave}
            className="btn-tactile px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-mono text-xs font-semibold flex items-center gap-1.5"
          >
            {savedSuccess ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : null}
            <span>{savedSuccess ? 'SAVED' : 'SAVE CONFIG'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
