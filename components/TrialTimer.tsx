import React, { useEffect, useState } from 'react';
import { getTrialTimeLeft } from '../services/subscriptionService';

interface TrialTimerProps {
  onExpired: () => void;
  onClick: () => void;
}

export const TrialTimer: React.FC<TrialTimerProps> = ({ onExpired, onClick }) => {
  const [timeLeft, setTimeLeft] = useState<string | null>(getTrialTimeLeft());

  useEffect(() => {
    const interval = setInterval(() => {
      const remaining = getTrialTimeLeft();
      if (remaining === "00:00:00" || remaining === null) {
        setTimeLeft(null);
        onExpired(); // Notify parent that trial is done
        clearInterval(interval);
      } else {
        setTimeLeft(remaining);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [onExpired]);

  if (!timeLeft) return null;

  return (
    <button 
        onClick={onClick}
        className="fixed bottom-20 left-1/2 -translate-x-1/2 lg:bottom-6 lg:left-6 lg:translate-x-0 z-40 bg-zinc-900/90 backdrop-blur text-white px-4 py-2 rounded-full shadow-xl flex items-center space-x-2 animate-fade-in-up border border-white/10"
    >
      <span className="relative flex h-2 w-2">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75"></span>
        <span className="relative inline-flex rounded-full h-2 w-2 bg-accent"></span>
      </span>
      <span className="text-xs font-medium tracking-wide font-mono">{timeLeft}</span>
      <span className="text-[10px] uppercase text-zinc-400 font-bold ml-1">Пробный период</span>
    </button>
  );
};
