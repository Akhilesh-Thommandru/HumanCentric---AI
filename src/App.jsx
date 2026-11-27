import React, { useState, useEffect } from 'react';
import { 
  Mic, Database, CheckSquare, Clock, Search, Calendar, 
  BarChart3, Settings, Volume2, ShieldCheck, Radio, Activity, Cpu, Users
} from 'lucide-react';
import VoiceCompanion from './components/VoiceCompanion';
import TodayMemories from './components/TodayMemories';
import TaskBoard from './components/TaskBoard';
import UpcomingDeadlines from './components/UpcomingDeadlines';
import AskKubera from './components/AskKubera';
import DailyPlanner from './components/DailyPlanner';
import WeeklyInsights from './components/WeeklyInsights';
import VoiceAgentRoster from './components/VoiceAgentRoster';
import SettingsModal from './components/SettingsModal';
import { memoryStorage } from './services/memoryStorage';
import { getPersonaById, getDefaultPersona } from './services/agentPersonas';
import { voiceService } from './services/voiceService';

export default function App() {
  const [activeTab, setActiveTab] = useState('companion');
  const [memories, setMemories] = useState([]);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [activePersona, setActivePersona] = useState(getDefaultPersona());

  useEffect(() => {
    const loaded = memoryStorage.getMemories();
    setMemories(loaded);

    const settings = memoryStorage.getSettings();
    if (settings.activeAgentId) {
      const persona = getPersonaById(settings.activeAgentId);
      setActivePersona(persona);
      voiceService.setAgentPersona(persona);
    }
  }, []);

  const handleSelectPersona = (newPersona) => {
    setActivePersona(newPersona);
    const settings = memoryStorage.getSettings();
    memoryStorage.saveSettings({ ...settings, activeAgentId: newPersona.id });
    voiceService.setAgentPersona(newPersona);
  };

  const handleMemorySaved = (newItems) => {
    memoryStorage.addMultipleMemories(newItems);
    setMemories(memoryStorage.getMemories());
  };

  const handleDeleteMemory = (id) => {
    const updated = memoryStorage.deleteMemory(id);
    setMemories(updated);
  };

  const handleToggleTaskStatus = (id) => {
    const target = memories.find(m => m.id === id);
    if (target) {
      const nextStatus = target.status === 'completed' ? 'pending' : 'completed';
      memoryStorage.updateMemory(id, { status: nextStatus });
      setMemories(memoryStorage.getMemories());
    }
  };

  const handleAddTask = (newTask) => {
    memoryStorage.addMemory(newTask);
    setMemories(memoryStorage.getMemories());
  };

  const handleResetData = () => {
    const reset = memoryStorage.resetToDefault();
    setMemories(reset);
  };

  const navigationItems = [
    { id: 'companion', num: '01', label: 'Voice Station', icon: Mic, badge: 'Live Audio' },
    { id: 'agents', num: '02', label: 'Voice Agents', icon: Users, badge: `${activePersona.name} (${activePersona.genderLabel})` },
    { id: 'today', num: '03', label: 'Memory Ledger', icon: Database, count: memories.length },
    { id: 'tasks', num: '04', label: 'Action Matrix', icon: CheckSquare, count: memories.filter(m => m.status === 'pending').length },
    { id: 'deadlines', num: '05', label: 'Deadline Radar', icon: Clock, count: memories.filter(m => m.dueDate && m.status !== 'completed').length },
    { id: 'ask', num: '06', label: 'Query Console', icon: Search },
    { id: 'planner', num: '07', label: 'Chrono-Plan', icon: Calendar },
    { id: 'insights', num: '08', label: 'Retrospective', icon: BarChart3 },
  ];

  const pendingCount = memories.filter(m => m.status === 'pending').length;
  const deadlineCount = memories.filter(m => m.dueDate && m.status !== 'completed').length;
  const isFemale = activePersona.gender === 'female';

  return (
    <div className="min-h-screen bg-[#090b10] text-[#f1f3f7] flex flex-col font-sans tactile-grid-bg">
      {/* Workspace App Header */}
      <header className="sticky top-0 z-40 bg-[#0d1017]/95 backdrop-blur-md border-b border-[#1c2230]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-16 flex items-center justify-between">
            {/* Left: Brand Identity */}
            <div className="flex items-center gap-3.5">
              <div className={`w-9 h-9 rounded-lg border flex items-center justify-center font-mono font-bold text-xs tracking-wider shadow-inner ${
                isFemale ? 'bg-[#101b1b] text-emerald-400 border-emerald-800/40' : 'bg-[#141824] text-indigo-400 border-[#2b354c]'
              }`}>
                {isFemale ? 'T·AI' : 'K·AI'}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-base tracking-tight text-white">
                    HumanCentric <span className={isFemale ? 'text-emerald-400 font-medium' : 'text-indigo-400 font-medium'}>OS</span>
                  </span>
                  <button
                    onClick={() => setActiveTab('agents')}
                    className={`px-2 py-0.5 rounded text-[10px] font-mono font-medium border flex items-center gap-1 transition-all ${
                      isFemale 
                        ? 'bg-emerald-950/60 text-emerald-300 border-emerald-700/50 hover:bg-emerald-900/40' 
                        : 'bg-indigo-950/60 text-indigo-300 border-indigo-700/50 hover:bg-indigo-900/40'
                    }`}
                    title="Change voice persona"
                  >
                    AGENT: {activePersona.name} ({activePersona.genderLabel}) ▾
                  </button>
                </div>
                <p className="text-[11px] text-[#7888a6] hidden sm:block">
                  Your day, remembered. Your tomorrow, smarter.
                </p>
              </div>
            </div>

            {/* Right: Telemetry & Controls */}
            <div className="flex items-center gap-2.5 sm:gap-3">
              <button
                onClick={() => setActiveTab('agents')}
                className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#111520] hover:bg-[#181f2f] border border-[#1e2535] text-[11px] font-mono text-[#8b9bb4]"
              >
                <Users className="w-3.5 h-3.5 text-indigo-400" />
                <span>ROSTER: <strong className="text-white">{activePersona.name}</strong> ({activePersona.ageGroup.split(' ')[0]})</span>
              </button>

              <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#111520] border border-[#1e2535] text-[11px] font-mono text-[#8b9bb4]">
                <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                <span>{memories.length} RECORDS</span>
                {deadlineCount > 0 && (
                  <>
                    <span className="text-[#344059]">|</span>
                    <span className="text-amber-400 font-medium">{deadlineCount} DUE</span>
                  </>
                )}
              </div>

              <button
                onClick={() => setIsSettingsOpen(true)}
                className="btn-tactile flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#131722] hover:bg-[#1a2130] border border-[#232c40] text-xs text-[#a0aec0] hover:text-white"
                title="Studio Configuration"
              >
                <Settings className="w-3.5 h-3.5" />
                <span className="hidden sm:inline font-mono text-[11px]">CONFIG</span>
              </button>
            </div>
          </div>

          {/* Segmented Workspace Navigation Bar */}
          <nav className="flex items-center gap-1 overflow-x-auto py-2 no-scrollbar border-t border-[#181e2b]">
            {navigationItems.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`btn-tactile flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                    isActive
                      ? isFemale 
                        ? 'bg-[#13201f] text-emerald-300 border border-emerald-700/50 shadow-sm' 
                        : 'bg-[#181f2f] text-white border border-[#2e3b54] shadow-sm'
                      : 'text-[#8796af] hover:text-[#e2e8f0] hover:bg-[#121622] border border-transparent'
                  }`}
                >
                  <span className={`font-mono text-[10px] ${isActive ? (isFemale ? 'text-emerald-400' : 'text-indigo-400') : 'text-[#4e5c77]'}`}>
                    {tab.num}
                  </span>
                  <Icon className={`w-3.5 h-3.5 ${isActive ? (isFemale ? 'text-emerald-400' : 'text-indigo-400') : 'text-[#64748b]'}`} />
                  <span>{tab.label}</span>
                  {tab.badge && (
                    <span className={`px-1.5 py-0.2 rounded text-[9px] font-mono font-semibold ${
                      tab.id === 'agents' 
                        ? (isFemale ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20' : 'bg-indigo-500/10 text-indigo-300 border border-indigo-500/20')
                        : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                    }`}>
                      {tab.badge}
                    </span>
                  )}
                  {tab.count !== undefined && (
                    <span className={`px-1.5 py-0.2 rounded text-[10px] font-mono ${
                      isActive ? 'bg-indigo-950/60 text-indigo-300 border border-indigo-800/40' : 'bg-[#141824] text-[#6b7c96]'
                    }`}>
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Workspace Stage */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'companion' && (
          <VoiceCompanion 
            onMemorySaved={handleMemorySaved} 
            memories={memories}
            activePersona={activePersona}
            onOpenRoster={() => setActiveTab('agents')}
          />
        )}

        {activeTab === 'agents' && (
          <VoiceAgentRoster 
            activePersona={activePersona}
            onSelectPersona={handleSelectPersona}
          />
        )}

        {activeTab === 'today' && (
          <TodayMemories 
            memories={memories} 
            onDeleteMemory={handleDeleteMemory} 
          />
        )}

        {activeTab === 'tasks' && (
          <TaskBoard 
            memories={memories} 
            onToggleStatus={handleToggleTaskStatus}
            onAddTask={handleAddTask}
          />
        )}

        {activeTab === 'deadlines' && (
          <UpcomingDeadlines 
            memories={memories} 
            onCompleteTask={handleToggleTaskStatus}
          />
        )}

        {activeTab === 'ask' && (
          <AskKubera 
            memories={memories} 
            activePersona={activePersona}
          />
        )}

        {activeTab === 'planner' && (
          <DailyPlanner 
            memories={memories} 
            onTaskStatusToggle={handleToggleTaskStatus}
            activePersona={activePersona}
          />
        )}

        {activeTab === 'insights' && (
          <WeeklyInsights 
            memories={memories} 
            activePersona={activePersona}
          />
        )}
      </main>

      {/* Tactical Status Footer */}
      <footer className="border-t border-[#181d28] bg-[#0b0d13] py-4 text-xs text-[#5f708a]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 font-mono text-[11px]">
            <span className="text-[#94a3b8] font-semibold">HumanCentric AI</span>
            <span className="text-[#3b465c]">/</span>
            <span>Active Agent: <strong className="text-slate-300">{activePersona.name} ({activePersona.genderLabel})</strong></span>
            <span className="text-[#3b465c]">/</span>
            <span className="text-emerald-500 font-medium">LocalStorage Verified</span>
          </div>

          <div className="font-mono text-[11px] text-[#64748b]">
            PERSONA ID: <span className="text-slate-300">{activePersona.id}</span> · LOCAL TIME: <span className="text-slate-300">{new Date().toLocaleDateString()}</span>
          </div>
        </div>
      </footer>

      {/* Studio Configuration Modal */}
      <SettingsModal 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)}
        onResetData={handleResetData}
      />
    </div>
  );
}
