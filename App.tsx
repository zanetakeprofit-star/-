
import React, { useState, useEffect, useCallback } from 'react';
import { Settings, Session, FocusLevel } from './types';
import Dashboard from './components/Dashboard';
import Timer from './components/Timer';
import Sidebar from './components/Sidebar';
import SettingsView from './components/SettingsView';
import HistoryView from './components/HistoryView';

const DEFAULT_SETTINGS: Settings = {
  focusDuration: 25,
  breakDuration: 5,
  longBreakDuration: 15,
  sessionsUntilLongBreak: 4,
  lockMode: false,
  whitelistUrls: ['pan.baidu.com', 'quark.cn'],
  unlockKey: '1234'
};

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'timer' | 'history' | 'settings'>('timer');
  const [settings, setSettings] = useState<Settings>(() => {
    const saved = localStorage.getItem('pomodoro_settings');
    return saved ? JSON.parse(saved) : DEFAULT_SETTINGS;
  });
  const [sessions, setSessions] = useState<Session[]>(() => {
    const saved = localStorage.getItem('pomodoro_history');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('pomodoro_settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem('pomodoro_history', JSON.stringify(sessions));
  }, [sessions]);

  const addSession = useCallback((session: Session) => {
    setSessions(prev => [session, ...prev]);
  }, []);

  const updateSessionRating = useCallback((id: string, level: FocusLevel) => {
    setSessions(prev => prev.map(s => s.id === id ? { ...s, focusLevel: level } : s));
  }, []);

  return (
    <div className="flex min-h-screen bg-gray-50 text-gray-900">
      {/* Sidebar - Apple Style */}
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />

      <main className="flex-1 p-4 md:p-8 overflow-y-auto">
        <div className="max-w-4xl mx-auto h-full flex flex-col">
          {activeTab === 'timer' && (
            <Timer 
              settings={settings} 
              onComplete={addSession} 
              onRate={updateSessionRating}
            />
          )}
          {activeTab === 'history' && (
            <HistoryView sessions={sessions} />
          )}
          {activeTab === 'settings' && (
            <SettingsView settings={settings} setSettings={setSettings} />
          )}
        </div>
      </main>
    </div>
  );
};

export default App;
