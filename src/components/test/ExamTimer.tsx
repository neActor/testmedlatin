import React, { useEffect, useState } from 'react';
import { Timer, AlertCircle } from 'lucide-react';

export interface ExamTimerProps {
  totalSeconds: number; // e.g. 1800 (30 mins)
  onTimeExpire: () => void;
  startTime: number;
}

export const ExamTimer: React.FC<ExamTimerProps> = ({
  totalSeconds,
  onTimeExpire,
  startTime
}) => {
  const [secondsLeft, setSecondsLeft] = useState<number>(() => {
    const elapsed = Math.floor((Date.now() - startTime) / 1000);
    return Math.max(0, totalSeconds - elapsed);
  });

  useEffect(() => {
    const interval = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startTime) / 1000);
      const remaining = Math.max(0, totalSeconds - elapsed);
      setSecondsLeft(remaining);

      if (remaining <= 0) {
        clearInterval(interval);
        onTimeExpire();
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [startTime, totalSeconds, onTimeExpire]);

  const hours = Math.floor(secondsLeft / 3600);
  const minutes = Math.floor((secondsLeft % 3600) / 60);
  const seconds = secondsLeft % 60;
  const formatted = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  const isLowTime = secondsLeft <= 300 && secondsLeft > 60; // <= 5 min
  const isCriticalTime = secondsLeft <= 60; // <= 1 min

  let colorClasses = 'bg-[#FCFBF8] dark:bg-slate-800 text-[#353535] dark:text-slate-200 border-[#E4E1DB] dark:border-slate-700';
  if (isCriticalTime) {
    colorClasses = 'bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 border-rose-300 dark:border-rose-800 animate-pulse';
  } else if (isLowTime) {
    colorClasses = 'bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 border-amber-300 dark:border-amber-800';
  }

  return (
    <div
      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border font-mono font-bold text-sm tracking-wide shadow-xs ${colorClasses}`}
      title={totalSeconds > 3600 ? "Оставшееся время марафона" : "Оставшееся время тестирования"}
    >
      {isCriticalTime ? (
        <AlertCircle className="w-4 h-4 text-rose-500 animate-spin" />
      ) : (
        <Timer className="w-4 h-4 text-[#77746E] dark:text-slate-400" />
      )}
      <span>{formatted}</span>
    </div>
  );
};
