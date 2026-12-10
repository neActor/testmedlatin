import React from 'react';
import { UserAnswer } from '../../types/test';

export interface ExamNavigatorProps {
  totalQuestions: number;
  currentIndex: number;
  answers: Record<string, UserAnswer>;
  questionIds: string[];
  onSelectIndex: (index: number) => void;
}

export const ExamNavigator: React.FC<ExamNavigatorProps> = ({
  totalQuestions,
  currentIndex,
  answers,
  questionIds,
  onSelectIndex
}) => {
  return (
    <div className="bg-[#FCFBF8] dark:bg-slate-900 border border-[#E4E1DB] dark:border-slate-800 rounded-2xl p-4 shadow-xs">
      <div className="flex items-center justify-between mb-3 text-xs font-medium text-[#77746E] dark:text-slate-400">
        <span>Навигация по вопросам ({totalQuestions})</span>
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-medic-500 inline-block" />
            Отвечен
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#D8D4CC] dark:bg-slate-700 inline-block" />
            Не отвечен
          </span>
        </div>
      </div>

      <div className="grid grid-cols-6 sm:grid-cols-10 md:grid-cols-15 gap-1.5">
        {Array.from({ length: totalQuestions }).map((_, idx) => {
          const qId = questionIds[idx];
          const isAnswered = Boolean(answers[qId]?.isAnswered);
          const isCurrent = idx === currentIndex;

          let btnClass = 'bg-[#EEECE6] dark:bg-slate-800 text-[#353535] dark:text-slate-300 border-[#E4E1DB] dark:border-slate-700 hover:bg-[#E4E1DB]';

          if (isCurrent) {
            btnClass = 'bg-medic-600 dark:bg-medic-500 text-white border-medic-600 font-bold ring-2 ring-medic-400 dark:ring-medic-600 ring-offset-2 dark:ring-offset-slate-900';
          } else if (isAnswered) {
            btnClass = 'bg-medic-100 dark:bg-medic-950/80 text-medic-800 dark:text-medic-300 border-medic-300 dark:border-medic-800 font-medium hover:bg-medic-200';
          }

          return (
            <button
              key={idx}
              type="button"
              onClick={() => onSelectIndex(idx)}
              className={`h-9 rounded-lg border text-xs flex items-center justify-center transition-all cursor-pointer ${btnClass}`}
              title={`Перейти к вопросу ${idx + 1}${isAnswered ? ' (отвечен)' : ''}`}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>
    </div>
  );
};
