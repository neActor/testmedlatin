import React from 'react';
import { Question } from '../../types/question';
import { UserAnswer } from '../../types/test';
import { X, CheckCircle, Circle, HelpCircle } from 'lucide-react';

export interface QuestionListDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  questions: Question[];
  currentIndex: number;
  answers: Record<string, UserAnswer>;
  onSelectQuestion: (index: number) => void;
}

export const QuestionListDrawer: React.FC<QuestionListDrawerProps> = ({
  isOpen,
  onClose,
  questions,
  currentIndex,
  answers,
  onSelectQuestion
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      {/* Drawer Panel */}
      <div className="relative w-full max-w-md bg-[#FCFBF8] dark:bg-slate-900 h-full shadow-2xl border-l border-[#E4E1DB] dark:border-slate-800 flex flex-col z-10 animate-in slide-in-from-right duration-200">
        {/* Drawer Header */}
        <div className="p-4 border-b border-[#E4E1DB] dark:border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-[#353535] dark:text-slate-100">
              Список заданий
            </h3>
            <span className="text-xs text-[#77746E] dark:text-slate-400">
              Всего {questions.length} вопросов
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#77746E] hover:text-[#353535] dark:hover:text-slate-200 hover:bg-[#EEECE6] dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {questions.map((q, idx) => {
            const isCurrent = idx === currentIndex;
            const answerState = answers[q.id];
            const isAnswered = Boolean(answerState?.isAnswered);
            const isCorrect = answerState?.isCorrect;

            let statusIcon = <Circle className="w-4 h-4 text-[#D8D4CC] dark:text-slate-600" />;
            if (isAnswered) {
              if (isCorrect === true) {
                statusIcon = <CheckCircle className="w-4 h-4 text-emerald-500" />;
              } else if (isCorrect === false) {
                statusIcon = <HelpCircle className="w-4 h-4 text-rose-500" />;
              } else {
                statusIcon = <CheckCircle className="w-4 h-4 text-medic-500" />;
              }
            }

            return (
              <button
                key={q.id}
                type="button"
                onClick={() => {
                  onSelectQuestion(idx);
                  onClose();
                }}
                className={`w-full text-left p-3 rounded-xl border flex items-center gap-3 transition-colors cursor-pointer ${
                  isCurrent
                    ? 'border-medic-500 bg-medic-50/80 dark:bg-medic-950/40 text-medic-950 dark:text-medic-100 font-medium'
                    : 'border-[#E4E1DB] dark:border-slate-800 bg-[#FCFBF8] dark:bg-slate-900/40 hover:bg-[#EEECE6] dark:hover:bg-slate-800/60 text-[#353535] dark:text-slate-300'
                }`}
              >
                <span className="text-xs font-mono font-semibold w-7 text-[#77746E] shrink-0">
                  #{idx + 1}
                </span>
                <span className="shrink-0">{statusIcon}</span>
                <span className="text-sm truncate flex-1">
                  {q.questionText}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
