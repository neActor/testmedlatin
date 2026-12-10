import React from 'react';
import { OptionItem } from '../../types/question';
import { Check, X } from 'lucide-react';

export interface MultipleChoiceInputProps {
  options: OptionItem[];
  selectedAnswers: string[];
  onChange: (values: string[]) => void;
  disabled?: boolean;
  showFeedback?: boolean;
  correctAnswers?: string[];
}

export const MultipleChoiceInput: React.FC<MultipleChoiceInputProps> = ({
  options,
  selectedAnswers = [],
  onChange,
  disabled = false,
  showFeedback = false,
  correctAnswers = []
}) => {
  const handleToggle = (value: string) => {
    if (disabled) return;
    if (selectedAnswers.includes(value)) {
      onChange(selectedAnswers.filter((v) => v !== value));
    } else {
      onChange([...selectedAnswers, value]);
    }
  };

  return (
    <div className="space-y-3">
      <div className="text-xs text-[#77746E] dark:text-slate-400 mb-1">
        Выберите один или несколько правильных вариантов:
      </div>
      {options.map((option, index) => {
        const isSelected = selectedAnswers.includes(option.text);
        const isCorrectOption = correctAnswers.includes(option.text);

        let stateStyles = 'border-[#E4E1DB] dark:border-slate-700/80 bg-[#FCFBF8] dark:bg-slate-900/60 hover:border-[#D8D4CC] dark:hover:border-slate-600 hover:bg-[#F5F3EF] dark:hover:bg-slate-900';
        let boxStyles = 'border-[#E4E1DB] dark:border-slate-600 bg-[#FCFBF8] dark:bg-slate-800';

        if (showFeedback) {
          if (isCorrectOption) {
            stateStyles = 'border-emerald-500 bg-emerald-50/80 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-100 ring-1 ring-emerald-500';
            boxStyles = 'border-emerald-500 bg-emerald-500 text-white';
          } else if (isSelected && !isCorrectOption) {
            stateStyles = 'border-rose-500 bg-rose-50/80 dark:bg-rose-950/40 text-rose-950 dark:text-rose-100 ring-1 ring-rose-500';
            boxStyles = 'border-rose-500 bg-rose-500 text-white';
          }
        } else if (isSelected) {
          stateStyles = 'border-medic-600 bg-medic-50/80 dark:bg-medic-950/40 dark:border-medic-500 text-medic-950 dark:text-medic-100 ring-2 ring-medic-600 dark:ring-medic-500';
          boxStyles = 'border-medic-600 bg-medic-600 text-white';
        }

        return (
          <button
            key={option.id || index}
            type="button"
            disabled={disabled}
            onClick={() => handleToggle(option.text)}
            className={`w-full text-left p-4 rounded-xl border flex items-start gap-3.5 transition-all duration-150 cursor-pointer ${stateStyles} ${
              disabled ? 'cursor-default' : 'active:scale-[0.99]'
            }`}
          >
            {/* Checkbox square */}
            <span
              className={`shrink-0 w-6 h-6 rounded-md border flex items-center justify-center transition-colors ${boxStyles}`}
            >
              {showFeedback && isCorrectOption ? (
                <Check className="w-4 h-4 stroke-[3]" />
              ) : showFeedback && isSelected && !isCorrectOption ? (
                <X className="w-4 h-4 stroke-[3]" />
              ) : isSelected ? (
                <Check className="w-4 h-4 stroke-[3]" />
              ) : null}
            </span>

            {/* Option text */}
            <span className="text-sm md:text-base font-normal leading-relaxed pt-0.5 text-[#353535] dark:text-slate-200">
              {option.text}
            </span>
          </button>
        );
      })}
    </div>
  );
};
