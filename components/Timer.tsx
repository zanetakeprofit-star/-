
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Settings, Session, FOCUS_LEVEL_MAP, FocusLevel } from '../types';

interface TimerProps {
  settings: Settings;
  onComplete: (session: Session) => void;
  onRate: (id: string, level: FocusLevel) => void;
}

const Timer: React.FC<TimerProps> = ({ settings, onComplete, onRate }) => {
  const [timeLeft, setTimeLeft] = useState(settings.focusDuration * 60);
  const [isActive, setIsActive] = useState(false);
  const [phase, setPhase] = useState<'focus' | 'break'>('focus');
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [goal, setGoal] = useState('');
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [distractions, setDistractions] = useState(0);
  const [isLocked, setIsLocked] = useState(false);

  // Fix: Use number for browser-based timer instead of NodeJS.Timeout to resolve "Cannot find namespace 'NodeJS'" error
  const timerRef = useRef<number | null>(null);

  // Audio elements
  const endAudio = useRef(new Audio('https://assets.mixkit.co/sfx/preview/mixkit-software-interface-start-2574.mp3'));

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStartAttempt = () => {
    if (phase === 'focus') {
      setShowGoalModal(true);
    } else {
      startTimer();
    }
  };

  const startTimer = () => {
    setIsActive(true);
    setShowGoalModal(false);
    if (phase === 'focus') {
      const newId = Math.random().toString(36).substr(2, 9);
      setCurrentSessionId(newId);
      setDistractions(0);
      
      if (settings.lockMode) {
        enterLockMode();
      }
    }
  };

  const enterLockMode = () => {
    if (document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen();
      setIsLocked(true);
    }
  };

  const exitLockMode = () => {
    if (document.fullscreenElement) {
      document.exitFullscreen();
    }
    setIsLocked(false);
  };

  const playNotification = () => {
    endAudio.current.play().catch(() => {});
  };

  useEffect(() => {
    if (isActive && timeLeft > 0) {
      // Fix: Use window.setInterval to ensure it returns a number compatible with the browser's type system
      timerRef.current = window.setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isActive) {
      handleComplete();
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive, timeLeft]);

  const handleComplete = () => {
    setIsActive(false);
    playNotification();
    
    if (phase === 'focus' && currentSessionId) {
      const session: Session = {
        id: currentSessionId,
        startTime: Date.now(),
        durationMinutes: settings.focusDuration,
        type: 'focus',
        goal: goal,
        distractions: distractions,
        completed: true
      };
      onComplete(session);
      setShowRatingModal(true);
    }
    
    // Switch phase
    if (phase === 'focus') {
      setPhase('break');
      setTimeLeft(settings.breakDuration * 60);
    } else {
      setPhase('focus');
      setTimeLeft(settings.focusDuration * 60);
      setGoal('');
    }

    if (isLocked) {
      exitLockMode();
    }
  };

  const handleVisibilityChange = useCallback(() => {
    if (document.hidden && isActive && phase === 'focus') {
      setDistractions(d => d + 1);
      console.log('Distraction detected: App hidden');
    }
  }, [isActive, phase]);

  const handleBlur = useCallback(() => {
    if (isActive && phase === 'focus') {
      setDistractions(d => d + 1);
      console.log('Distraction detected: Window blurred');
    }
  }, [isActive, phase]);

  useEffect(() => {
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleBlur);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleBlur);
    };
  }, [handleVisibilityChange, handleBlur]);

  const togglePause = () => {
    setIsActive(!isActive);
  };

  const resetTimer = () => {
    setIsActive(false);
    setTimeLeft(phase === 'focus' ? settings.focusDuration * 60 : settings.breakDuration * 60);
    if (isLocked) exitLockMode();
  };

  const selectRating = (level: FocusLevel) => {
    if (currentSessionId) {
      onRate(currentSessionId, level);
    }
    setShowRatingModal(false);
  };

  return (
    <div className="flex flex-col items-center justify-center flex-1 py-12">
      <div className={`apple-card w-full max-w-md p-10 text-center transition-all duration-500 transform ${isActive ? 'scale-105' : 'scale-100'}`}>
        <div className="mb-6">
          <span className={`px-4 py-1.5 rounded-full text-sm font-semibold tracking-wide ${
            phase === 'focus' ? 'bg-indigo-100 text-indigo-600' : 'bg-green-100 text-green-600'
          }`}>
            {phase === 'focus' ? '专注于您的目标' : '休息时间'}
          </span>
        </div>

        {goal && phase === 'focus' && (
          <div className="mb-4 text-gray-500 italic text-sm">
            “{goal}”
          </div>
        )}

        <div className="text-8xl font-light tracking-tighter text-gray-800 mb-10 tabular-nums">
          {formatTime(timeLeft)}
        </div>

        <div className="flex justify-center gap-6">
          {!isActive && timeLeft > 0 ? (
            <button 
              onClick={handleStartAttempt}
              className="w-16 h-16 flex items-center justify-center bg-indigo-600 text-white rounded-full shadow-lg hover:bg-indigo-700 transition-all hover:scale-110"
            >
              <svg className="w-8 h-8 ml-1" fill="currentColor" viewBox="0 0 20 20"><path d="M4.5 3a.5.5 0 00-.5.5v13a.5.5 0 00.757.429l11-6.5a.5.5 0 000-.858l-11-6.5A.5.5 0 004.5 3z" /></svg>
            </button>
          ) : (
            <>
              <button 
                onClick={togglePause}
                className="w-16 h-16 flex items-center justify-center bg-gray-100 text-gray-600 rounded-full hover:bg-gray-200 transition-all"
              >
                {isActive ? (
                  <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
                ) : (
                  <svg className="w-8 h-8 ml-1" fill="currentColor" viewBox="0 0 20 20"><path d="M4.5 3a.5.5 0 00-.5.5v13a.5.5 0 00.757.429l11-6.5a.5.5 0 000-.858l-11-6.5A.5.5 0 004.5 3z" /></svg>
                )}
              </button>
              <button 
                onClick={resetTimer}
                className="w-16 h-16 flex items-center justify-center bg-gray-100 text-gray-600 rounded-full hover:bg-gray-200 transition-all"
              >
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
              </button>
            </>
          )}
        </div>

        {distractions > 0 && phase === 'focus' && (
          <div className="mt-8 text-xs text-red-500 font-medium">
            检测到 {distractions} 次可能的注意力分散
          </div>
        )}
      </div>

      <div className="mt-12 grid grid-cols-2 gap-4 w-full max-w-md">
         <button 
            onClick={() => { setPhase('focus'); setTimeLeft(25 * 60); }}
            className="apple-card p-4 hover:bg-gray-50 transition-colors text-center"
         >
            <p className="text-lg font-bold">25 + 5</p>
            <p className="text-xs text-gray-400">经典模式</p>
         </button>
         <button 
            onClick={() => { setPhase('focus'); setTimeLeft(40 * 60); }}
            className="apple-card p-4 hover:bg-gray-50 transition-colors text-center"
         >
            <p className="text-lg font-bold">40 + 10</p>
            <p className="text-xs text-gray-400">深度模式</p>
         </button>
      </div>

      {/* Goal Modal */}
      {showGoalModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center apple-blur p-4">
          <div className="apple-card w-full max-w-sm p-8">
            <h2 className="text-2xl font-bold mb-4">设定目标</h2>
            <p className="text-gray-500 mb-6">接下来的时间里，你打算完成什么事情？</p>
            <input 
              autoFocus
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder="例如：完成网页设计初稿"
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 focus:outline-none mb-6"
            />
            <div className="flex gap-4">
              <button 
                onClick={() => setShowGoalModal(false)}
                className="flex-1 py-3 bg-gray-100 rounded-xl font-semibold text-gray-600"
              >
                取消
              </button>
              <button 
                onClick={startTimer}
                disabled={!goal.trim()}
                className="flex-2 py-3 bg-indigo-600 text-white rounded-xl font-semibold disabled:opacity-50 px-8"
              >
                开始计时
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Rating Modal */}
      {showRatingModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center apple-blur p-4">
          <div className="apple-card w-full max-w-lg p-8">
            <h2 className="text-2xl font-bold mb-2">太棒了！</h2>
            <p className="text-gray-500 mb-8">刚才的 25 分钟里，你的专注程度如何？</p>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              {(Object.keys(FOCUS_LEVEL_MAP) as FocusLevel[]).map(level => (
                <button
                  key={level}
                  onClick={() => selectRating(level)}
                  className="flex flex-col items-center p-4 rounded-2xl border border-gray-100 hover:border-indigo-500 hover:shadow-md transition-all group"
                >
                  <div className={`w-12 h-12 ${FOCUS_LEVEL_MAP[level].color} rounded-full flex items-center justify-center text-white text-xl font-bold mb-3 group-hover:scale-110 transition-transform`}>
                    {level}
                  </div>
                  <span className="text-sm font-semibold">{FOCUS_LEVEL_MAP[level].label}</span>
                  <span className="text-xs text-gray-400">{FOCUS_LEVEL_MAP[level].score}分</span>
                </button>
              ))}
            </div>

            <button 
              onClick={() => setShowRatingModal(false)}
              className="w-full py-3 bg-gray-50 text-gray-400 rounded-xl font-medium"
            >
              稍后评估
            </button>
          </div>
        </div>
      )}

      {/* Security Overlay for Lock Mode (Optional visual) */}
      {isLocked && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 px-6 py-2 bg-black/80 text-white rounded-full text-sm font-medium z-[100] backdrop-blur-md">
          已启用沉浸模式 · 全屏状态下无法查看其他应用
        </div>
      )}
    </div>
  );
};

export default Timer;
