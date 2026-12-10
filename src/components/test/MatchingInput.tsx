import React, { useState } from 'react';
import { MatchingPairStructure } from '../../types/question';
import { ArrowRight, Check, X, ZoomIn } from 'lucide-react';
import { ImageZoomModal } from '../ui/ImageZoomModal';
import { resolveAssetUrl } from '../../utils/assets';

export interface MatchingInputProps {
  matchingPairs?: MatchingPairStructure;
  selectedAnswer: Record<string, string> | null;
  onChange: (value: Record<string, string>) => void;
  disabled?: boolean;
  showFeedback?: boolean;
  correctAnswer?: Record<string, string>;
}

export const MatchingInput: React.FC<MatchingInputProps> = ({
  matchingPairs,
  selectedAnswer = {},
  onChange,
  disabled = false,
  showFeedback = false,
  correctAnswer = {}
}) => {
  const [zoomImage, setZoomImage] = useState<{ url: string; title: string } | null>(null);

  if (!matchingPairs || !matchingPairs.left || matchingPairs.left.length === 0) {
    return null;
  }

  const currentMap = selectedAnswer || {};

  const handleSelect = (leftId: string, rightVal: string) => {
    if (disabled) return;
    const updated = { ...currentMap, [leftId]: rightVal };
    // If empty choice selected, delete key
    if (!rightVal) {
      delete updated[leftId];
    }
    onChange(updated);
  };

  return (
    <div className="space-y-3.5">
      <div className="text-xs text-[#77746E] dark:text-slate-400 font-medium">
        Для каждого элемента слева выберите соответствующий вариант справа:
      </div>

      <div className="space-y-2.5">
        {matchingPairs.left.map((leftItem) => {
          const selectedRightId = currentMap[leftItem.id] || '';
          const correctRightId = correctAnswer[leftItem.id] || '';
          const isSelected = Boolean(selectedRightId);
          const isPairCorrect = isSelected && selectedRightId === correctRightId;

          let cardBorder = 'border-[#E4E1DB] dark:border-slate-700/80 bg-[#FCFBF8] dark:bg-slate-900/60';
          if (showFeedback) {
            if (isPairCorrect) {
              cardBorder = 'border-emerald-500 bg-emerald-50/40 dark:bg-emerald-950/20';
            } else {
              cardBorder = 'border-rose-500 bg-rose-50/40 dark:bg-rose-950/20';
            }
          }

          const correctRightItem = matchingPairs.right.find(
            (r) => r.id === correctRightId || r.text === correctRightId
          );

          return (
            <div
              key={leftItem.id}
              className={`p-3 sm:p-4 rounded-xl border transition-all ${cardBorder}`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                {/* Left side: Term or image to match */}
                <div className="flex items-center gap-2.5 min-w-[140px]">
                  <span className="w-7 h-7 rounded-lg bg-[#EEECE6] dark:bg-slate-800 text-[#77746E] dark:text-slate-300 font-bold text-xs flex items-center justify-center shrink-0">
                    {leftItem.id}
                  </span>
                  {leftItem.image ? (() => {
                    const resolvedImageUrl = resolveAssetUrl(leftItem.image);
                    return (
                      <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                        <div className="relative group">
                          <img
                            src={resolvedImageUrl}
                            alt={leftItem.text}
                            className="h-16 sm:h-20 w-auto max-w-[130px] sm:max-w-[160px] object-contain rounded-lg border border-[#E4E1DB] dark:border-slate-700 bg-white dark:bg-slate-800 p-1 shrink-0 cursor-pointer hover:opacity-90 transition-opacity"
                            loading="lazy"
                            onClick={() => setZoomImage({ url: resolvedImageUrl, title: leftItem.text })}
                            title="Нажмите для увеличения"
                          />
                          <button
                            type="button"
                            onClick={() => setZoomImage({ url: resolvedImageUrl, title: leftItem.text })}
                            className="absolute bottom-1 right-1 p-0.5 rounded bg-black/60 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                            title="Увеличить"
                          >
                            <ZoomIn className="w-3 h-3" />
                          </button>
                        </div>
                        <span className="text-sm sm:text-base font-bold text-[#353535] dark:text-slate-100">
                          {leftItem.text}
                        </span>
                      </div>
                    );
                  })() : (
                    <span className="text-base sm:text-lg font-bold text-[#353535] dark:text-slate-100 font-mono">
                      {leftItem.text}
                    </span>
                  )}
                </div>

                {/* Arrow indicator */}
                <div className="hidden sm:flex items-center text-[#77746E] dark:text-slate-500">
                  <ArrowRight className="w-4 h-4" />
                </div>

                {/* Right side: Select dropdown */}
                <div className="flex-1 max-w-md">
                  <select
                    value={selectedRightId}
                    onChange={(e) => handleSelect(leftItem.id, e.target.value)}
                    disabled={disabled}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-[#E4E1DB] dark:border-slate-700 bg-[#FCFBF8] dark:bg-slate-900 text-[#353535] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-medic-500 cursor-pointer disabled:cursor-default"
                  >
                    <option value="">-- Выберите вариант --</option>
                    {matchingPairs.right.map((rightItem) => (
                      <option key={rightItem.id} value={rightItem.id}>
                        {rightItem.id}) {rightItem.text}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Feedback icon */}
                {showFeedback && (
                  <div className="shrink-0 flex items-center">
                    {isPairCorrect ? (
                      <div className="w-7 h-7 rounded-lg bg-emerald-500 text-white flex items-center justify-center">
                        <Check className="w-4 h-4 stroke-[3]" />
                      </div>
                    ) : (
                      <div className="w-7 h-7 rounded-lg bg-rose-500 text-white flex items-center justify-center">
                        <X className="w-4 h-4 stroke-[3]" />
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Show correct answer if feedback shown and incorrect */}
              {showFeedback && !isPairCorrect && correctRightItem && (
                <div className="mt-2 pt-2 border-t border-rose-200 dark:border-rose-900/60 text-xs text-rose-700 dark:text-rose-400 font-medium">
                  Правильное соответствие: {leftItem.id}) {leftItem.text} → {correctRightItem.id}) {correctRightItem.text}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Modal for viewing matching image in full size with zoom */}
      {zoomImage && (
        <ImageZoomModal
          isOpen={Boolean(zoomImage)}
          onClose={() => setZoomImage(null)}
          imageSrc={zoomImage.url}
          imageAlt={zoomImage.title}
          title={zoomImage.title}
        />
      )}
    </div>
  );
};
