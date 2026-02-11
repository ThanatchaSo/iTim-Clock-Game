import React, { useState, useRef, useEffect, useCallback } from 'react';
import { TimeState } from '../types';

interface ClockProps {
  time: TimeState;
  onTimeChange: (newTotalMinutes: number) => void;
  isInteractive?: boolean;
}

const Clock: React.FC<ClockProps> = ({ time, onTimeChange, isInteractive = true }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  
  // Calculate current angles
  const totalMinutes = time.totalMinutes;
  const minuteAngle = (totalMinutes % 60) * 6;
  const hourAngle = ((totalMinutes / 60) % 12) * 30; // 30 degrees per hour

  const getAngleFromCenter = (clientX: number, clientY: number) => {
    if (!svgRef.current) return 0;
    const rect = svgRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    
    // Calculate angle in radians, then degrees
    // atan2(y, x) returns angle from X-axis. We want 0 at Y-axis (top).
    // dx = clientX - cx, dy = clientY - cy
    // 0 deg is 12 o'clock (-90 in standard math terms)
    const angleRad = Math.atan2(clientY - cy, clientX - cx);
    let angleDeg = angleRad * (180 / Math.PI) + 90; 
    
    if (angleDeg < 0) angleDeg += 360;
    return angleDeg;
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (!isInteractive) return;
    setIsDragging(true);
    (e.target as Element).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    if (!isDragging || !isInteractive) return;

    const angle = getAngleFromCenter(e.clientX, e.clientY);
    
    // Snap to nearest 5 minutes for better UX for kids
    const rawMinutes = Math.round(angle / 6); 
    const snappedMinutes = Math.round(rawMinutes / 5) * 5;
    
    // Determine the new time based on drag
    // This is a simplified "set minute hand" interaction
    // We need to preserve the current hour mostly, but handle wrap around if we want full rotation.
    // For simplicity in this kid's UI: We calculate absolute minutes based on the *current* hour
    // but detecting crossing the 12 position is complex without prev state.
    
    // BETTER APPROACH FOR KIDS:
    // Just map the angle directly to 0-59 minutes. 
    // If the user drags past 12, we don't automatically increment hour in this simple mode
    // UNLESS we track delta. Let's try tracking delta.
    
    // To make it easiest: The clock simply sets the minute of the current hour.
    // To change hour, they click the hour button or drag the hour hand?
    // Let's implement: Dragging essentially "sets" the minute. 
    // Dragging near the hour hand "sets" the hour.
    
    // Actually, let's just make one "Time Setter" logic:
    // If they drag, we calculate the minute. 
    // To solve the "AM/PM/Hour" drift, let's use a smarter delta approach later if needed.
    // For now: Just set the minutes.
    
    const currentHour = Math.floor(totalMinutes / 60);
    let newTotal = (currentHour * 60) + snappedMinutes;

    // Basic wrap check: if we jumped from 55 to 5, likely crossed 12 forward
    const currentMinute = totalMinutes % 60;
    if (currentMinute > 45 && snappedMinutes < 15) {
       newTotal += 60; // Next hour
    } else if (currentMinute < 15 && snappedMinutes > 45) {
       newTotal -= 60; // Prev hour
    }
    
    // Normalize to 0-1439
    if (newTotal < 0) newTotal += 1440;
    if (newTotal >= 1440) newTotal -= 1440;

    onTimeChange(newTotal);

  }, [isDragging, isInteractive, onTimeChange, totalMinutes]);

  const handlePointerUp = (e: React.PointerEvent) => {
    setIsDragging(false);
    (e.target as Element).releasePointerCapture(e.pointerId);
  };

  // Helper to render clock numbers
  const renderNumbers = () => {
    const numbers = [];
    for (let i = 1; i <= 12; i++) {
      const angle = i * 30 - 90;
      const rad = angle * (Math.PI / 180);
      const radius = 115; // slightly inside the 150 radius circle
      const x = 150 + radius * Math.cos(rad);
      const y = 150 + radius * Math.sin(rad);
      numbers.push(
        <text
          key={i}
          x={x}
          y={y}
          textAnchor="middle"
          dominantBaseline="central"
          className="fill-slate-600 font-bold text-2xl select-none pointer-events-none"
        >
          {i}
        </text>
      );
    }
    return numbers;
  };

  return (
    <div className="relative w-72 h-72 sm:w-96 sm:h-96 touch-none select-none">
      {/* Visual Decoration: Ears/Bear shape? Let's keep it simple Sun/Flower shape */}
      <div className="absolute inset-0 bg-yellow-100 rounded-full border-8 border-yellow-300 shadow-xl" />
      
      <svg
        ref={svgRef}
        viewBox="0 0 300 300"
        className="absolute inset-0 w-full h-full"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
      >
        {/* Clock Face Background */}
        <circle cx="150" cy="150" r="140" fill="white" stroke="#e2e8f0" strokeWidth="4" />
        
        {/* Ticks */}
        {Array.from({ length: 60 }).map((_, i) => (
          <line
            key={i}
            x1="150"
            y1="10"
            x2="150"
            y2={i % 5 === 0 ? "25" : "15"}
            stroke={i % 5 === 0 ? "#cbd5e1" : "#e2e8f0"}
            strokeWidth={i % 5 === 0 ? "4" : "2"}
            transform={`rotate(${i * 6} 150 150)`}
          />
        ))}

        {/* Numbers */}
        {renderNumbers()}

        {/* Hour Hand */}
        <g transform={`rotate(${hourAngle} 150 150)`}>
          <path
            d="M150 150 L150 70"
            stroke="#ef4444" // Red
            strokeWidth="12"
            strokeLinecap="round"
          />
          {/* Hour Hand Pointer/Tip */}
           <path d="M150 60 L140 75 L160 75 Z" fill="#ef4444" />
        </g>

        {/* Minute Hand */}
        <g transform={`rotate(${minuteAngle} 150 150)`}>
           <path
            d="M150 150 L150 40"
            stroke="#3b82f6" // Blue
            strokeWidth="8"
            strokeLinecap="round"
          />
           {/* Interactive Knob at tip of minute hand */}
           <circle cx="150" cy="30" r="15" fill="#3b82f6" className="cursor-grab active:cursor-grabbing" />
        </g>

        {/* Center Pin */}
        <circle cx="150" cy="150" r="10" fill="#1e293b" />
      </svg>
      
      {!isInteractive && (
        <div className="absolute inset-0 bg-black/10 rounded-full flex items-center justify-center">
            {/* Overlay if disabled */}
        </div>
      )}
    </div>
  );
};

export default Clock;
