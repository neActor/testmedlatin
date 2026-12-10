import React, { useMemo } from 'react';
import { OptionItem } from '../../types/question';
import { RotateCcw, ArrowRight } from 'lucide-react';

export interface WordOrderInputProps {
  options: OptionItem[]; // available word chips
  currentSequence: string[]; // words chosen by user
  onChange: (sequence: string[]) => void;
  disabled?: boolean;
  showFeedback?: boolean;
  isCorrect?: boolean;
  correctAnswer?: string[];
}

export const WordOrderInput: React.FC<WordOrderInputProps> = ({
  options,
  currentSequence = [],
  onChange,
  disabled = false,
  showFeedback = false,
  isCorrect = false,
  correctAnswer = []
}) => {
  // Shuffle options in random order on mount / question load so they are never presented in the solved sequence
  const shuffledWordTokens = useMemo(() => {
    const tokens = options.map((opt, i) => ({ id: `${opt.text}_${i}`, text: opt.text }));
    // Fisher-Yates shuffle
    for (let i = tokens.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [tokens[i], tokens[j]] = [tokens[j], tokens[i]];
    }
    // Guarantee that if the shuffled tokens happen to match correctAnswer, swap first two items
    if (correctAnswer && correctAnswer.length > 1) {
      const isExactMatch =
        tokens.length === correctAnswer.length &&
        tokens.every((t, idx) => t.text === correctAnswer[idx]);
      if (isExactMatch && tokens.length >= 2) {
        [tokens[0], tokens[1]] = [tokens[1], tokens[0]];
      }
    }
    return tokens;
  }, [options, correctAnswer]);

  // Track which tokens are placed
  const placedTokenIds: string[] = [];
  const placedTokens = currentSequence.map((word) => {
    // find first matching token not yet placed
    const found = shuffledWordTokens.find((t) => t.text === word && !placedTokenIds.includes(t.id));
    if (found) {
      placedTokenIds.push(found.id);
      return found;
    }
    return { id: Math.random().toString(), text: word };
  });

  const availableTokens = shuffledWordTokens.filter((t) => !placedTokenIds.includes(t.id));

  const handleAddWord = (word: string) => {
    if (disabled) return;
    onChange([...currentSequence, word]);
  };

  const handleRemoveWord = (index: number) => {
    if (disabled) return;
    const next = [...currentSequence];
    next.splice(index, 1);
    onChange(next);
  };

  const handleReset = () => {
    if (disabled) return;
    onChange([]);
  };

  let sequenceContainerStyle = 'border-[#E4E1DB] dark:border-slate-700 bg-[#EEECE6] dark:bg-slate-900/40';
  if (showFeedback) {
    sequenceContainerStyle = isCorrect
      ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/30'
      : 'border-rose-500 bg-rose-50/50 dark:bg-rose-950/30';
  }

  return (
    <div className="space-y-5">
      {/* Target construction area */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-[#77746E] dark:text-slate-400">
            Составьте последовательность (нажмите на элемент для добавления):
          </span>
          {currentSequence.length > 0 && !disabled && (
            <button
              onClick={handleReset}
              className="text-xs flex items-center gap-1 text-[#77746E] hover:text-[#353535] dark:text-slate-400 dark:hover:text-slate-200 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Сбросить</span>
            </button>
          )}
        </div>

        <div
          className={`min-h-[72px] p-4 rounded-xl border-2 border-dashed flex flex-wrap items-center gap-2.5 transition-all ${sequenceContainerStyle}`}
        >
          {placedTokens.length === 0 ? (
            <span className="text-sm text-[#77746E]/70 dark:text-slate-500 italic">
              Нажимайте на элементы ниже в правильном порядке
            </span>
          ) : (
            placedTokens.map((token, index) => (
              <button
                key={token.id || index}
                type="button"
                disabled={disabled}
                onClick={() => handleRemoveWord(index)}
                className={`inline-flex items-center text-left max-w-full break-words gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold shadow-xs transition-all select-none ${
                  disabled
                    ? 'bg-[#E4E1DB] dark:bg-slate-800 text-[#353535] dark:text-slate-200'
                    : 'bg-medic-600 dark:bg-medic-500 text-white hover:bg-medic-700 active:scale-95 cursor-pointer'
                }`}
                title="Нажмите, чтобы убрать элемент"
              >
                <span className="whitespace-normal leading-snug">{token.text}</span>
                {!disabled && <span className="text-xs opacity-70 shrink-0">×</span>}
              </button>
            ))
          )}
        </div>
      </div>

      {/* Available words pool */}
      {availableTokens.length > 0 && !disabled && (
        <div>
          <span className="block text-xs font-medium text-[#77746E] dark:text-slate-400 mb-2">
            Доступные элементы:
          </span>
          <div className="flex flex-wrap gap-2.5 p-3 rounded-xl bg-[#EEECE6] dark:bg-slate-800/60 border border-[#E4E1DB] dark:border-slate-700/60">
            {availableTokens.map((token) => (
              <button
                key={token.id}
                type="button"
                onClick={() => handleAddWord(token.text)}
                className="px-3.5 py-2 rounded-xl text-sm font-medium bg-[#FCFBF8] dark:bg-slate-900 border border-[#E4E1DB] dark:border-slate-700 text-[#353535] dark:text-slate-200 hover:border-medic-500 dark:hover:border-medic-500 hover:shadow-xs active:scale-95 transition-all cursor-pointer text-left max-w-full break-words whitespace-normal leading-snug"
              >
                {token.text}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Correct answer feedback */}
      {showFeedback && !isCorrect && correctAnswer.length > 0 && (
        <div className="p-4 rounded-xl bg-[#EEECE6] dark:bg-slate-800/80 border border-[#E4E1DB] dark:border-slate-700 text-sm">
          <div className="text-xs font-medium text-[#77746E] dark:text-slate-400 mb-1">
            Правильная последовательность:
          </div>
          <div className="flex flex-wrap items-center gap-1.5 font-medium text-emerald-600 dark:text-emerald-400 font-mono">
            {correctAnswer.map((w, idx) => (
              <React.Fragment key={idx}>
                <span className="px-2 py-1 bg-emerald-50 dark:bg-emerald-950/60 rounded-md border border-emerald-200 dark:border-emerald-800">
                  {w}
                </span>
                {idx < correctAnswer.length - 1 && (
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
