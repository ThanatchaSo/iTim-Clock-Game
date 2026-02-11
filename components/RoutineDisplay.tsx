import React from 'react';
import { Routine } from '../types';

interface RoutineDisplayProps {
  routine: Routine;
  timeString: string;
  aiMessage?: string;
  isLoadingAi?: boolean;
}

const RoutineDisplay: React.FC<RoutineDisplayProps> = ({ routine, timeString, aiMessage, isLoadingAi }) => {
  return (
    <div className={`w-full max-w-md p-6 rounded-2xl shadow-lg transition-colors duration-500 ${routine.color} border-4 border-white`}>
      <div className="flex items-center justify-between mb-4">
        <div className="text-5xl animate-bounce">{routine.emoji}</div>
        <div className="text-right">
          <h2 className="text-3xl font-bold font-mono tracking-wider">{timeString}</h2>
          <span className="text-sm opacity-75 font-semibold uppercase tracking-widest">{routine.name}</span>
        </div>
      </div>
      
      <div className="bg-white/50 p-4 rounded-xl backdrop-blur-sm">
        <p className="text-lg font-medium leading-relaxed">
          {isLoadingAi ? (
            <span className="animate-pulse">Thinking of something fun...</span>
          ) : (
            aiMessage || routine.description
          )}
        </p>
      </div>
    </div>
  );
};

export default RoutineDisplay;
