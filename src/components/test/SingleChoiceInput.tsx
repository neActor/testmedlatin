import React from 'react';
import { OptionItem } from '../../types/question';
import { Check, X } from 'lucide-react';

export interface SingleChoiceInputProps {
  options: OptionItem[];
  selectedAnswer: string | null;
  onSelect: (value: string) => void;
  disabled?: boolean;
  showFeedback?: boolean;
  correctAnswer?: string;
}

export const SingleChoiceInput: React.FC<SingleChoiceInputProps> = ({
  options,
  selectedAnswer,
  onSelect,
  disabled = false,
  showFeedback = false,
  correctAnswer
}) => {
  return (
    <div className="space-y-3">
      {options.map((option, index) => {
        const isSelected = selectedAnswer === option.text;
        const isCorrectOption = correctAnswer === option.text;

        let stateStyles = 'border-[#E4E1DB] dark:border-slate-700/80 bg-[#FCFBF8] dark:bg-slate-900/60 hover:border-[#D8D4CC] dark:hover:border-slate-600 hover:bg-[#F5F3EF] dark:hover:bg-slate-900';
        let badgeStyles = 'border-[#E4E1DB] dark:border-slate-700 text-[#77746E] dark:text-slate-400 bg-[#EEECE6] dark:bg-slate-800';

        if (showFeedback) {
          if (isCorrectOption) {
            stateStyles = 'border-emerald-500 bg-emerald-50/80 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-100 ring-1 ring-emerald-500';
            badgeStyles = 'border-emerald-500 bg-emerald-500 text-white';
          } else if (isSelected && !isCorrectOption) {
            stateStyles = 'border-rose-500 bg-rose-50/80 dark:bg-rose-950/40 text-rose-950 dark:text-rose-100 ring-1 ring-rose-500';
            badgeStyles = 'border-rose-500 bg-rose-500 text-white';
          }
        } else if (isSelected) {
          stateStyles = 'border-medic-600 bg-medic-50/80 dark:bg-medic-950/40 dark:border-medic-500 text-medic-950 dark:text-medic-100 ring-2 ring-medic-600 dark:ring-medic-500';
          badgeStyles = 'border-medic-600 bg-medic-600 text-white';
        }

        return (
          <button
            key={option.id || index}
            type="button"
            disabled={disabled}
            onClick={() => onSelect(option.text)}
            className={`w-full text-left p-4 rounded-xl border flex items-start gap-3.5 transition-all duration-150 cursor-pointer ${stateStyles} ${
              disabled ? 'cursor-default' : 'active:scale-[0.99]'
            }`}
          >
            {/* Option letter badge / icon */}
            <span
              className={`shrink-0 w-7 h-7 rounded-lg border flex items-center justify-center text-xs font-semibold ${badgeStyles}`}
            >
              {showFeedback && isCorrectOption ? (
                <Check className="w-4 h-4 stroke-[3]" />
              ) : showFeedback && isSelected && !isCorrectOption ? (
                <X className="w-4 h-4 stroke-[3]" />
              ) : (
                option.label?.replace(/[.)]/g, '') || String.fromCharCode(65 + index)
              )}
            </span>

            {/* Option text */}
            <span className="text-sm md:text-base font-normal leading-relaxed pt-0.5 whitespace-pre-line text-[#353535] dark:text-slate-200">
              {option.text}
            </span>
          </button>
        );
      })}
    </div>
  );
};
