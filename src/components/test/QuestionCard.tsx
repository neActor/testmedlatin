import React, { useState } from 'react';
import { Question } from '../../types/question';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { ImageZoomModal } from '../ui/ImageZoomModal';
import { resolveAssetUrl } from '../../utils/assets';
import { SingleChoiceInput } from './SingleChoiceInput';
import { MultipleChoiceInput } from './MultipleChoiceInput';
import { ShortAnswerInput } from './ShortAnswerInput';
import { WordOrderInput } from './WordOrderInput';
import { MatchingInput } from './MatchingInput';
import { CheckCircle2, XCircle, ZoomIn } from 'lucide-react';

export interface QuestionCardProps {
  question: Question;
  userAnswer: unknown;
  onAnswerChange: (answer: unknown) => void;
  onSubmitAnswer?: () => void;
  isFeedbackShown?: boolean;
  isCorrect?: boolean;
  disabled?: boolean;
}

export const QuestionCard = React.memo<QuestionCardProps>(({
  question,
  userAnswer,
  onAnswerChange,
  onSubmitAnswer,
  isFeedbackShown = false,
  isCorrect = false,
  disabled = false
}) => {
  const [isZoomOpen, setIsZoomOpen] = useState(false);
  return (
    <Card className="max-w-3xl mx-auto shadow-xs">
      {/* Header with badges */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 pb-4 mb-4 border-b border-[#E4E1DB] dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="info">
            Блок {question.blockId}: {question.blockName}
          </Badge>
          <span className="text-xs font-semibold text-[#77746E] dark:text-slate-400">
            Вопрос {question.sourceNumber}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="neutral">
            {question.points} {question.points === 1 ? 'балл' : 'балла'}
          </Badge>
        </div>
      </div>

      {/* Question prompt text */}
      <div className="mb-6">
        <h2 className="text-lg md:text-xl font-medium leading-relaxed text-[#353535] dark:text-slate-100 whitespace-pre-line font-serif sm:font-sans">
          {question.questionText}
        </h2>
      </div>

      {/* Image if provided */}
      {question.image && (() => {
        const resolvedImageUrl = resolveAssetUrl(question.image);
        return (
          <div className="mb-6 p-3 rounded-xl bg-[#EEECE6] dark:bg-slate-800/40 border border-[#E4E1DB] dark:border-slate-700 flex flex-col items-center">
            <img
              src={resolvedImageUrl}
              alt={`Иллюстрация к вопросу ${question.sourceNumber}`}
              className="max-w-full max-h-72 md:max-h-80 w-auto object-contain rounded-lg shadow-xs cursor-pointer hover:opacity-95 transition-opacity"
              onClick={() => setIsZoomOpen(true)}
              loading="lazy"
            />
            <button
              type="button"
              onClick={() => setIsZoomOpen(true)}
              className="mt-2 text-xs text-medic-600 dark:text-medic-400 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <ZoomIn className="w-3.5 h-3.5" />
              <span>Нажмите для увеличения изображения</span>
            </button>

            {/* Fullsize image zoom modal */}
            <ImageZoomModal
              isOpen={isZoomOpen}
              onClose={() => setIsZoomOpen(false)}
              imageSrc={resolvedImageUrl}
              imageAlt={`Иллюстрация к вопросу ${question.sourceNumber}`}
              title={`Иллюстрация: Задание ${question.sourceNumber}`}
            />
          </div>
        );
      })()}

      {/* Question Input depending on type */}
      <div className="mb-4">
        {question.type === 'single_choice' && (
          <SingleChoiceInput
            options={question.options}
            selectedAnswer={(userAnswer as string) || null}
            onSelect={onAnswerChange}
            disabled={disabled}
            showFeedback={isFeedbackShown}
            correctAnswer={question.correctAnswer}
          />
        )}

        {question.type === 'multiple_choice' && (
          <MultipleChoiceInput
            options={question.options}
            selectedAnswers={(userAnswer as string[]) || []}
            onChange={onAnswerChange}
            disabled={disabled}
            showFeedback={isFeedbackShown}
            correctAnswers={question.correctAnswer}
          />
        )}

        {question.type === 'short_answer' && (
          <ShortAnswerInput
            value={(userAnswer as string) || ''}
            onChange={onAnswerChange}
            onSubmit={onSubmitAnswer}
            disabled={disabled}
            showFeedback={isFeedbackShown}
            isCorrect={isCorrect}
            correctAnswer={question.correctAnswer}
          />
        )}

        {question.type === 'word_order' && (
          <WordOrderInput
            key={question.id}
            options={question.options}
            currentSequence={(userAnswer as string[]) || []}
            onChange={onAnswerChange}
            disabled={disabled}
            showFeedback={isFeedbackShown}
            isCorrect={isCorrect}
            correctAnswer={question.correctAnswer}
          />
        )}

        {question.type === 'matching' && (
          <MatchingInput
            matchingPairs={question.matchingPairs}
            selectedAnswer={(userAnswer as Record<string, string>) || {}}
            onChange={onAnswerChange}
            disabled={disabled}
            showFeedback={isFeedbackShown}
            correctAnswer={question.correctAnswer}
          />
        )}
      </div>

      {/* Immediate feedback banner in regular training modes */}
      {isFeedbackShown && (
        <div
          className={`p-3.5 rounded-xl border flex items-center gap-2.5 text-sm font-medium animate-in fade-in duration-150 ${
            isCorrect
              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
              : 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-800 text-rose-800 dark:text-rose-200'
          }`}
        >
          {isCorrect ? (
            <>
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>Верно! Получено баллов: {question.points}</span>
            </>
          ) : (
            <>
              <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
              <span>Неверно. Правильный ответ показан выше.</span>
            </>
          )}
        </div>
      )}
    </Card>
  );
});

QuestionCard.displayName = 'QuestionCard';
