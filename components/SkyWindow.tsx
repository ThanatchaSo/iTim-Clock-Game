import React from 'react';
import { TimeState } from '../types';

interface SkyWindowProps {
  time: TimeState;
}

const SkyWindow: React.FC<SkyWindowProps> = ({ time }) => {
  const { totalMinutes } = time;
  
  // Normalize 0-1439 to 0-360 degrees for cycle rotation
  // 6:00 AM (360 mins) should be sunrise (left)
  // 12:00 PM (720 mins) should be noon (top)
  // 18:00 PM (1080 mins) should be sunset (right)
  // 00:00 AM (0 mins) should be midnight (bottom)
  
  // Shift so 12:00 (720m) is -90deg (top in CSS rotation)
  // Degrees = (totalMinutes / 1440) * 360
  // Noon (720) -> 180 deg. We want this at top.
  // We'll rotate the container.
  
  const cycleRotation = (totalMinutes / 1440) * 360;

  // Background Color Logic
  // Night: 20h - 5h
  // Dawn: 5h - 7h
  // Day: 7h - 17h
  // Dusk: 17h - 20h
  const hour = totalMinutes / 60;
  
  let bgGradient = "bg-gradient-to-b from-blue-900 to-slate-900"; // Night
  
  if (hour >= 5 && hour < 7) {
    bgGradient = "bg-gradient-to-b from-orange-300 to-pink-300"; // Dawn
  } else if (hour >= 7 && hour < 17) {
    bgGradient = "bg-gradient-to-b from-sky-400 to-sky-200"; // Day
  } else if (hour >= 17 && hour < 20) {
    bgGradient = "bg-gradient-to-b from-indigo-400 to-purple-500"; // Dusk
  } else if (hour >= 20 || hour < 5) {
    bgGradient = "bg-gradient-to-b from-slate-900 to-indigo-950"; // Night
  }

  return (
    <div className={`relative w-full h-48 sm:h-64 overflow-hidden rounded-xl border-4 border-white shadow-inner transition-colors duration-1000 ${bgGradient}`}>
      {/* Stars (Only visible at night) */}
      {(hour > 19 || hour < 6) && (
        <div className="absolute inset-0">
          <div className="star absolute top-4 left-10 text-white text-xs">★</div>
          <div className="star absolute top-12 left-1/4 text-white text-xs" style={{animationDelay: '0.5s'}}>★</div>
          <div className="star absolute top-6 right-10 text-white text-xs" style={{animationDelay: '1s'}}>★</div>
          <div className="star absolute top-20 right-1/3 text-white text-xs" style={{animationDelay: '1.5s'}}>★</div>
        </div>
      )}

      {/* Rotating Celestial Body Container */}
      {/* Center is bottom-middle of this window */}
      <div 
        className="absolute w-[150%] h-[150%] left-[-25%] top-[50%] transition-transform duration-300 ease-linear"
        style={{ transform: `rotate(${cycleRotation - 180}deg)` }}
      >
        {/* Sun (Top when rotation is 180) -> needs to be at opposite of anchor? 
            Let's place Sun at 0deg relative to container, Moon at 180deg.
        */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 sm:w-24 sm:h-24 bg-yellow-400 rounded-full shadow-[0_0_40px_rgba(250,204,21,0.6)] flex items-center justify-center">
            <span className="text-2xl sm:text-4xl">☀️</span>
        </div>

        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-14 h-14 sm:w-20 sm:h-20 bg-slate-200 rounded-full shadow-[0_0_20px_rgba(255,255,255,0.4)] flex items-center justify-center rotate-180">
             <span className="text-2xl sm:text-4xl">🌙</span>
        </div>
      </div>

      {/* Ground / Landscape */}
      <div className="absolute bottom-0 w-full h-12 bg-green-500 rounded-b-lg flex items-end justify-center overflow-hidden">
        <div className="w-full h-8 bg-green-600 rounded-t-full opacity-50 translate-y-2 scale-150"></div>
        {/* Simple House or Tree could go here */}
        <div className="absolute bottom-2 right-10 text-2xl">🌲</div>
        <div className="absolute bottom-1 left-10 text-3xl">🏠</div>
      </div>
    </div>
  );
};

export default SkyWindow;
