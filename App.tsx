import React, { useState, useEffect, useCallback } from 'react';
import { TimeState, GameMode, Routine } from './types';
import { ROUTINES, getRoutineForTime } from './constants';
import { generateFriendlyMessage, generateChallengeTime } from './services/geminiService';
import Clock from './components/Clock';
import SkyWindow from './components/SkyWindow';
import RoutineDisplay from './components/RoutineDisplay';

// Helper to format HH:MM AM/PM
const formatTime = (totalMinutes: number) => {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  const period = h >= 12 ? 'PM' : 'AM';
  const displayH = h % 12 === 0 ? 12 : h % 12;
  const displayM = m < 10 ? `0${m}` : m;
  return `${displayH}:${displayM} ${period}`;
};

const App: React.FC = () => {
  // Start at 8:00 AM
  const [time, setTime] = useState<TimeState>({ totalMinutes: 480 });
  const [mode, setMode] = useState<GameMode>(GameMode.EXPLORE);
  const [currentRoutine, setCurrentRoutine] = useState<Routine>(ROUTINES[1]);
  const [aiMessage, setAiMessage] = useState<string>("");
  const [isAiLoading, setIsAiLoading] = useState(false);
  
  // Challenge Mode State
  const [challengeTarget, setChallengeTarget] = useState<{h: number, m: number, prompt: string} | null>(null);
  const [challengeFeedback, setChallengeFeedback] = useState<string>("");

  // Debounce AI calls to avoid spamming while dragging
  useEffect(() => {
    if (mode === GameMode.EXPLORE) {
      const routine = getRoutineForTime(time.totalMinutes);
      setCurrentRoutine(routine);

      const timer = setTimeout(async () => {
        setIsAiLoading(true);
        const msg = await generateFriendlyMessage(formatTime(time.totalMinutes), routine);
        setAiMessage(msg);
        setIsAiLoading(false);
      }, 800);

      return () => clearTimeout(timer);
    }
  }, [time.totalMinutes, mode]);

  const handleTimeChange = (newTotal: number) => {
    setTime({ totalMinutes: newTotal });
    if (mode === GameMode.CHALLENGE) {
      setChallengeFeedback(""); // Clear feedback when user moves hands
    }
  };

  const startChallenge = async () => {
    setMode(GameMode.CHALLENGE);
    setIsAiLoading(true);
    const challenge = await generateChallengeTime();
    setChallengeTarget({ h: challenge.hours, m: challenge.minutes, prompt: challenge.prompt });
    setIsAiLoading(false);
    setChallengeFeedback("");
    // Randomize current time to start away from target
    setTime({ totalMinutes: Math.floor(Math.random() * 1440) });
  };

  const checkChallenge = () => {
    if (!challengeTarget) return;
    
    // Calculate difference
    const currentH24 = Math.floor(time.totalMinutes / 60);
    const currentM = time.totalMinutes % 60;
    
    // Normalize target to 12h format comparison usually, but clock stores 24h.
    // The challenge is usually "3:00". It could be 3am or 3pm.
    // We should accept both.
    const currentH12 = currentH24 % 12 === 0 ? 12 : currentH24 % 12;
    const targetH12 = challengeTarget.h; // Assumed 12h format from prompt
    
    // Allow +/- 5 minutes margin
    const isHourCorrect = currentH12 === targetH12;
    const isMinuteCorrect = Math.abs(currentM - challengeTarget.m) <= 5;

    if (isHourCorrect && isMinuteCorrect) {
      setChallengeFeedback("🎉 Correct! You are a Time Master! 🌟");
      // Confetti effect could go here
    } else {
      setChallengeFeedback("Not quite! Try moving the hands a bit more. 🤔");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center py-8 px-4 font-sans">
      <header className="mb-6 text-center">
        <h1 className="text-4xl font-extrabold text-blue-600 tracking-tight drop-shadow-sm">
          Tick Tock Time 🕰️
        </h1>
        <p className="text-slate-500 mt-2 font-medium">Learn to tell time with the Sun and Moon!</p>
      </header>

      {/* Mode Switcher */}
      <div className="flex gap-4 mb-8 bg-white p-2 rounded-full shadow-sm border border-slate-200">
        <button
          onClick={() => setMode(GameMode.EXPLORE)}
          className={`px-6 py-2 rounded-full font-bold transition-all ${
            mode === GameMode.EXPLORE 
              ? 'bg-blue-500 text-white shadow-md' 
              : 'text-slate-400 hover:text-blue-500'
          }`}
        >
          Explore 🌍
        </button>
        <button
          onClick={startChallenge}
          className={`px-6 py-2 rounded-full font-bold transition-all ${
            mode === GameMode.CHALLENGE
              ? 'bg-purple-500 text-white shadow-md'
              : 'text-slate-400 hover:text-purple-500'
          }`}
        >
          Game 🎮
        </button>
      </div>

      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
        {/* Left Column: Clock */}
        <div className="flex flex-col items-center space-y-6">
          <Clock time={time} onTimeChange={handleTimeChange} />
          
          {/* Digital Time Readout */}
          <div className="bg-slate-800 text-green-400 font-mono text-3xl px-6 py-3 rounded-lg border-4 border-slate-300 shadow-inner">
            {formatTime(time.totalMinutes)}
          </div>

          {/* Manual Controls for finer adjustment */}
          <div className="flex gap-4">
             <button 
               onClick={() => handleTimeChange(time.totalMinutes - 60)}
               className="w-12 h-12 rounded-full bg-slate-200 hover:bg-slate-300 text-2xl font-bold text-slate-600 active:scale-95 transition-transform"
               aria-label="Subtract Hour"
             >
               -H
             </button>
             <button 
               onClick={() => handleTimeChange(time.totalMinutes - 5)}
               className="w-12 h-12 rounded-full bg-slate-200 hover:bg-slate-300 text-xl font-bold text-slate-600 active:scale-95 transition-transform"
               aria-label="Subtract 5 Minutes"
             >
               -M
             </button>
             <button 
               onClick={() => handleTimeChange(time.totalMinutes + 5)}
               className="w-12 h-12 rounded-full bg-slate-200 hover:bg-slate-300 text-xl font-bold text-slate-600 active:scale-95 transition-transform"
               aria-label="Add 5 Minutes"
             >
               +M
             </button>
             <button 
               onClick={() => handleTimeChange(time.totalMinutes + 60)}
               className="w-12 h-12 rounded-full bg-slate-200 hover:bg-slate-300 text-2xl font-bold text-slate-600 active:scale-95 transition-transform"
               aria-label="Add Hour"
             >
               +H
             </button>
          </div>
        </div>

        {/* Right Column: Routine / Game Context */}
        <div className="flex flex-col items-center space-y-6 w-full">
          <SkyWindow time={time} />

          {mode === GameMode.EXPLORE ? (
            <RoutineDisplay 
              routine={currentRoutine} 
              timeString={formatTime(time.totalMinutes)}
              aiMessage={aiMessage}
              isLoadingAi={isAiLoading}
            />
          ) : (
            <div className="w-full max-w-md p-6 bg-purple-50 rounded-2xl border-4 border-purple-200 shadow-lg text-center">
              <h3 className="text-xl font-bold text-purple-800 mb-2">Can you set the clock?</h3>
              {isAiLoading ? (
                 <div className="h-16 flex items-center justify-center text-purple-400 animate-pulse">Loading challenge...</div>
              ) : (
                <>
                  <p className="text-2xl font-bold text-purple-600 mb-4">{challengeTarget?.prompt}</p>
                  <button 
                    onClick={checkChallenge}
                    className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl shadow-md transition-transform hover:-translate-y-1 active:translate-y-0"
                  >
                    Check My Answer! ✨
                  </button>
                  {challengeFeedback && (
                    <div className={`mt-4 p-3 rounded-lg font-bold text-lg animate-bounce ${challengeFeedback.includes('Correct') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {challengeFeedback}
                    </div>
                  )}
                  {challengeFeedback.includes('Correct') && (
                     <button onClick={startChallenge} className="mt-4 text-purple-600 underline font-semibold">Next Challenge &rarr;</button>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default App;
