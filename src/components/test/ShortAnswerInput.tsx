import React from 'react';
import { Check, X } from 'lucide-react';

export interface ShortAnswerInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit?: () => void;
  disabled?: boolean;
  showFeedback?: boolean;
  isCorrect?: boolean;
  correctAnswer?: string;
}

export const ShortAnswerInput: React.FC<ShortAnswerInputProps> = ({
  value,
  onChange,
  onSubmit,
  disabled = false,
  showFeedback = false,
  isCorrect = false,
  correctAnswer
}) => {
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && onSubmit && !disabled) {
      onSubmit();
    }
  };

  let borderStyles = 'border-[#E4E1DB] dark:border-slate-700 focus:border-medic-500 focus:ring-medic-500';
  if (showFeedback) {
    borderStyles = isCorrect
      ? 'border-emerald-500 ring-1 ring-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/30'
      : 'border-rose-500 ring-1 ring-rose-500 bg-rose-50/50 dark:bg-rose-950/30';
  }

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-xs font-medium text-[#77746E] dark:text-slate-400 mb-2">
          Введите латинское слово или термин:
        </label>
        <div className="relative">
          <input
            type="text"
            value={value}
            disabled={disabled}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Например: clavicula"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck="false"
            className={`w-full px-4 py-3 text-base md:text-lg font-medium rounded-xl border bg-[#FCFBF8] dark:bg-slate-900 text-[#353535] dark:text-slate-100 shadow-xs transition-all focus:outline-none focus:ring-2 ${borderStyles} disabled:opacity-70`}
          />
          {showFeedback && (
            <div className="absolute right-3.5 top-1/2 -translate-y-1/2">
              {isCorrect ? (
                <span className="flex items-center justify-center w-7 h-7 rounded-full bg-emerald-500 text-white">
                  <Check className="w-4 h-4 stroke-[3]" />
                </span>
              ) : (
                <span className="flex items-center justify-center w-7 h-7 rounded-full bg-rose-500 text-white">
                  <X className="w-4 h-4 stroke-[3]" />
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {showFeedback && !isCorrect && correctAnswer && (
        <div className="p-3.5 rounded-xl bg-[#EEECE6] dark:bg-slate-800/80 border border-[#E4E1DB] dark:border-slate-700 text-sm">
          <span className="text-[#77746E] dark:text-slate-400">Правильный ответ: </span>
          <span className="font-semibold text-emerald-600 dark:text-emerald-400 font-mono">
            {correctAnswer}
          </span>
        </div>
      )}
    </div>
  );
};
