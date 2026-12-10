import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Award,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Clock,
  RotateCcw,
  Home,
  ChevronDown,
  ChevronUp,
  BookOpen
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { ProgressBar } from '../components/ui/ProgressBar';
import { TestResult, TestSession } from '../types/test';
import { MatchingQuestion } from '../types/question';
import { validateAnswer } from '../features/validation/answer-validator';

export const ResultsPage: React.FC = () => {
  const navigate = useNavigate();
  const [showBreakdown, setShowBreakdown] = useState(false);
  const [filter, setFilter] = useState<'all' | 'errors' | 'correct'>('all');

  const rawResult = sessionStorage.getItem('last_test_result');
  const rawSession = sessionStorage.getItem('last_test_session');

  const { result, session } = useMemo(() => {
    try {
      const r = rawResult ? (JSON.parse(rawResult) as TestResult) : null;
      const s = rawSession ? (JSON.parse(rawSession) as TestSession) : null;
      return { result: r, session: s };
    } catch {
      return { result: null, session: null };
    }
  }, [rawResult, rawSession]);

  // Pre-compute and memoize question answer status and correctness
  const statusMap = useMemo(() => {
    const map = new Map<string, { isAnswered: boolean; isCorrect: boolean }>();
    if (!session) return map;

    for (const q of session.questions) {
      const userAns = session.answers[q.id];
      const isAnswered = Boolean(
        userAns &&
        userAns.isAnswered &&
        userAns.answer !== null &&
        userAns.answer !== undefined &&
        (Array.isArray(userAns.answer) ? userAns.answer.length > 0 : String(userAns.answer).trim() !== '')
      );

      if (!isAnswered || !userAns) {
        map.set(q.id, { isAnswered: false, isCorrect: false });
        continue;
      }

      if (typeof userAns.isCorrect === 'boolean') {
        map.set(q.id, { isAnswered: true, isCorrect: userAns.isCorrect });
        continue;
      }

      const validation = validateAnswer(q, userAns.answer);
      map.set(q.id, { isAnswered: true, isCorrect: validation.isCorrect });
    }
    return map;
  }, [session]);

  const getQuestionStatus = (q: NonNullable<typeof session>['questions'][0]) => {
    return statusMap.get(q.id) || { isAnswered: false, isCorrect: false };
  };

  // Extract mistakes & correct questions efficiently from memoized statusMap
  const mistakeQuestions = useMemo(() => {
    return session ? session.questions.filter((q) => !getQuestionStatus(q).isCorrect) : [];
  }, [session, statusMap]);

  const correctQuestions = useMemo(() => {
    return session ? session.questions.filter((q) => getQuestionStatus(q).isCorrect) : [];
  }, [session, statusMap]);

  // Filtered list for detailed breakdown
  const displayedQuestions = useMemo(() => {
    if (!session) return [];
    return session.questions.filter((q) => {
      const { isAnswered, isCorrect } = getQuestionStatus(q);
      if (filter === 'errors') return !isAnswered || !isCorrect;
      if (filter === 'correct') return isAnswered && isCorrect;
      return true;
    });
  }, [session, statusMap, filter]);

  if (!result) {
    return (
      <div className="max-w-md mx-auto text-center py-20 space-y-4">
        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-200">
          Результаты не найдены
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Пройдите тест, чтобы увидеть свои результаты.
        </p>
        <Button onClick={() => navigate('/')}>На главную</Button>
      </div>
    );
  }

  const isExam = result.mode === 'exam';
  const isMarathon = result.mode === 'marathon';

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    if (hours > 0) {
      return `${hours} ч ${mins} мин ${secs} сек`;
    }
    return `${mins} мин ${secs} сек`;
  };

  const handleRetake = () => {
    if (session) {
      if (session.mode === 'by_block' && session.blockId) {
        navigate(`/test?mode=by_block&blockId=${session.blockId}`);
      } else if (session.mode === 'by_type' && session.questionType) {
        navigate(`/test?mode=by_type&type=${session.questionType}`);
      } else if (session.mode === 'mistakes') {
        navigate('/test?mode=mistakes');
      } else {
        navigate(`/test?mode=${session.mode}`);
      }
    } else {
      navigate('/');
    }
  };

  const handleStartMistakes = () => {
    if (mistakeQuestions.length > 0) {
      sessionStorage.setItem('mistakes_questions', JSON.stringify(mistakeQuestions));
      navigate('/test?mode=mistakes');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-16 pt-2">
      {/* Top Banner / Summary */}
      <div className="text-center space-y-3">
        <div className="w-16 h-16 rounded-2xl bg-medic-100 dark:bg-medic-950 text-medic-600 dark:text-medic-400 flex items-center justify-center mx-auto shadow-xs">
          <Award className="w-8 h-8" />
        </div>
        {isMarathon && (
          <div>
            <Badge variant="info" size="md">
              Режим «Марафон» ({session?.questions.length || 197} вопросов • 90 минут)
            </Badge>
          </div>
        )}
        <h1 className="text-2xl md:text-3xl font-extrabold text-[#353535] dark:text-slate-100">
          Тестирование завершено
        </h1>
        <p className="text-sm text-[#77746E] dark:text-slate-400">
          Ознакомьтесь с подробными результатами прохождения
        </p>
      </div>

      {/* Main Score Card */}
      <Card className="text-center p-6 md:p-8 bg-[#FCFBF8] dark:bg-slate-900">
        <div className="text-5xl md:text-6xl font-black text-[#353535] dark:text-slate-100 mb-2">
          {result.percentage}%
        </div>
        <div className="text-sm font-semibold text-medic-600 dark:text-medic-400 mb-6">
          Набрано {result.earnedPoints} из {result.maxPoints} баллов
        </div>

        {/* Exam Grade Badge and Official Scale Notice */}
        {isExam && (
          <div className="max-w-lg mx-auto mb-6 p-4 rounded-2xl bg-[#FCFBF8] dark:bg-slate-900 border border-[#E4E1DB] dark:border-slate-800 shadow-xs space-y-2">
            <div className="flex items-center justify-center gap-2">
              <span className="text-xs text-[#77746E] dark:text-slate-400">
                Оценка по официальной шкале сборника:
              </span>
              <Badge
                variant={
                  result.earnedPoints >= 35
                    ? 'success'
                    : result.earnedPoints >= 25
                    ? 'info'
                    : result.earnedPoints >= 15
                    ? 'warning'
                    : 'danger'
                }
                size="md"
              >
                {result.examGradeLabel}
              </Badge>
            </div>
            <p className="text-[11px] text-[#77746E] dark:text-slate-400 leading-normal">
              Официальная шкала сборника: 35–40 баллов — «отлично», 25–34 балла — «хорошо», 15–24 балла — «удовлетворительно». Текущий проверенный вариант содержит 35 баллов (часть заданий без эталонных ответов не включена в банк).
            </p>
          </div>
        )}

        {/* Quick Stats Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl mx-auto pt-2">
          <div className="p-3 rounded-xl bg-[#EEECE6] dark:bg-slate-800/60 border border-[#E4E1DB] dark:border-slate-700/60">
            <span className="flex items-center justify-center gap-1.5 text-xs text-emerald-700 dark:text-emerald-400 font-medium mb-1">
              <CheckCircle2 className="w-4 h-4" />
              Верно
            </span>
            <span className="text-xl font-bold text-[#353535] dark:text-slate-100">
              {result.correctAnswers}
            </span>
          </div>

          <div className="p-3 rounded-xl bg-[#EEECE6] dark:bg-slate-800/60 border border-[#E4E1DB] dark:border-slate-700/60">
            <span className="flex items-center justify-center gap-1.5 text-xs text-rose-700 dark:text-rose-400 font-medium mb-1">
              <XCircle className="w-4 h-4" />
              Ошибки
            </span>
            <span className="text-xl font-bold text-[#353535] dark:text-slate-100">
              {result.incorrectAnswers}
            </span>
          </div>

          <div className="p-3 rounded-xl bg-[#EEECE6] dark:bg-slate-800/60 border border-[#E4E1DB] dark:border-slate-700/60">
            <span className="flex items-center justify-center gap-1.5 text-xs text-[#77746E] dark:text-slate-400 font-medium mb-1">
              <HelpCircle className="w-4 h-4" />
              Пропущено
            </span>
            <span className="text-xl font-bold text-[#353535] dark:text-slate-100">
              {result.skippedQuestions}
            </span>
          </div>

          <div className="p-3 rounded-xl bg-[#EEECE6] dark:bg-slate-800/60 border border-[#E4E1DB] dark:border-slate-700/60">
            <span className="flex items-center justify-center gap-1.5 text-xs text-[#77746E] dark:text-slate-400 font-medium mb-1">
              <Clock className="w-4 h-4" />
              Время
            </span>
            <span className="text-sm font-bold text-[#353535] dark:text-slate-100 pt-1">
              {formatTime(result.timeSpentSeconds)}
            </span>
          </div>
        </div>
      </Card>

      {/* Block-by-Block Breakdown */}
      {result.blockResults.length > 0 && (
        <Card className="space-y-4">
          <h2 className="text-base font-bold text-[#353535] dark:text-slate-100">
            Результаты по тематическим разделам
          </h2>
          <div className="space-y-3">
            {result.blockResults.map((b) => (
              <div key={b.blockId} className="space-y-1.5 p-3 rounded-xl bg-[#EEECE6] dark:bg-slate-800/40 border border-[#E4E1DB] dark:border-slate-700/60">
                <div className="flex items-center justify-between text-xs md:text-sm">
                  <span className="font-semibold text-[#353535] dark:text-slate-200">
                    Блок {b.blockId}: {b.blockName}
                  </span>
                  <div className="flex items-center gap-3">
                    <span className="text-[#77746E] dark:text-slate-400">
                      {b.correctAnswers} из {b.totalQuestions} верных ({b.earnedPoints}/{b.maxPoints} б.)
                    </span>
                    <span className="font-bold text-[#353535] dark:text-slate-100 w-10 text-right">
                      {b.percentage}%
                    </span>
                  </div>
                </div>
                <ProgressBar value={b.percentage} height="sm" color="medic" />
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button variant="primary" onClick={handleRetake} className="min-w-[160px]">
          <RotateCcw className="w-4 h-4 mr-2" />
          <span>Пройти ещё раз</span>
        </Button>

        {mistakeQuestions.length > 0 && (
          <Button
            variant="outline"
            onClick={handleStartMistakes}
            className="min-w-[160px] text-rose-700 dark:text-rose-400 border-rose-300 dark:border-rose-900/60 hover:bg-rose-50 dark:hover:bg-rose-950/20"
          >
            <BookOpen className="w-4 h-4 mr-2" />
            <span>Работа над ошибками ({mistakeQuestions.length})</span>
          </Button>
        )}

        <Button variant="outline" onClick={() => setShowBreakdown(!showBreakdown)} className="min-w-[160px]">
          <span>{showBreakdown ? 'Скрыть разбор ответов' : 'Посмотреть разбор ответов'}</span>
          {showBreakdown ? <ChevronUp className="w-4 h-4 ml-2" /> : <ChevronDown className="w-4 h-4 ml-2" />}
        </Button>

        <Button variant="ghost" onClick={() => navigate('/')}>
          <Home className="w-4 h-4 mr-2" />
          <span>На главную</span>
        </Button>
      </div>

      {/* Detailed Answers Breakdown */}
      {showBreakdown && session && (
        <div className="space-y-4 pt-4 border-t border-[#E4E1DB] dark:border-slate-800">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-[#353535] dark:text-slate-100">
              Подробный разбор заданий
            </h2>

            {/* Filter buttons */}
            <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[#EEECE6] dark:bg-slate-800/80 border border-[#E4E1DB] dark:border-slate-700/60 text-xs">
              <button
                type="button"
                onClick={() => setFilter('all')}
                className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer ${
                  filter === 'all'
                    ? 'bg-[#FCFBF8] dark:bg-slate-700 text-[#353535] dark:text-slate-100 shadow-xs'
                    : 'text-[#77746E] dark:text-slate-400 hover:text-[#353535] dark:hover:text-slate-200'
                }`}
              >
                Все ({session.questions.length})
              </button>
              <button
                type="button"
                onClick={() => setFilter('errors')}
                className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer ${
                  filter === 'errors'
                    ? 'bg-[#FCFBF8] dark:bg-slate-700 text-rose-700 dark:text-rose-400 shadow-xs'
                    : 'text-[#77746E] dark:text-slate-400 hover:text-[#353535] dark:hover:text-slate-200'
                }`}
              >
                Ошибки ({mistakeQuestions.length})
              </button>
              <button
                type="button"
                onClick={() => setFilter('correct')}
                className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer ${
                  filter === 'correct'
                    ? 'bg-[#FCFBF8] dark:bg-slate-700 text-emerald-700 dark:text-emerald-400 shadow-xs'
                    : 'text-[#77746E] dark:text-slate-400 hover:text-[#353535] dark:hover:text-slate-200'
                }`}
              >
                Верные ({correctQuestions.length})
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {displayedQuestions.map((q) => {
              const idx = session.questions.findIndex((item) => item.id === q.id);
              const userAns = session.answers[q.id];
              const { isAnswered, isCorrect } = getQuestionStatus(q);

              return (
                <div
                  key={q.id}
                  className={`p-4 rounded-2xl border ${
                    !isAnswered
                      ? 'border-[#E4E1DB] dark:border-slate-800 bg-[#FCFBF8] dark:bg-slate-900'
                      : isCorrect
                      ? 'border-emerald-300 dark:border-emerald-800/80 bg-emerald-50/40 dark:bg-emerald-950/20'
                      : 'border-rose-300 dark:border-rose-800/80 bg-rose-50/40 dark:bg-rose-950/20'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="font-semibold text-[#77746E] dark:text-slate-400">
                      Вопрос {idx + 1} ({q.sourceNumber}) • Блок {q.blockId}
                    </span>
                    <Badge variant={!isAnswered ? 'neutral' : isCorrect ? 'success' : 'danger'} size="sm">
                      {!isAnswered ? 'Пропущен' : isCorrect ? 'Верно' : 'Ошибка'}
                    </Badge>
                  </div>

                  <p className="text-sm font-medium text-[#353535] dark:text-slate-100 mb-3 whitespace-pre-line">
                    {q.questionText}
                  </p>

                  {(() => {
                    const matchingPairs = q.type === 'matching' ? (q as MatchingQuestion).matchingPairs : undefined;
                    const formatMatching = (map: Record<string, string>) => {
                      return Object.entries(map)
                        .map(([k, v]) => {
                          const lItem = matchingPairs?.left.find((l: { id: string; text: string }) => l.id === k || l.text === k);
                          const rItem = matchingPairs?.right.find((r: { id: string; text: string }) => r.id === v || r.text === v);
                          const lText = lItem ? `${lItem.id}) ${lItem.text}` : k;
                          const rText = rItem ? `${rItem.id}) ${rItem.text}` : v;
                          return `${lText} → ${rText}`;
                        })
                        .join('; ');
                    };

                    return (
                      <div className="text-xs space-y-1.5 p-3 rounded-xl bg-[#FCFBF8] dark:bg-slate-900/80 border border-[#E4E1DB] dark:border-slate-800">
                        <div>
                          <span className="text-[#77746E] dark:text-slate-400">Ваш ответ: </span>
                          <span className={`font-semibold ${!isAnswered ? 'text-[#77746E]/60 italic' : isCorrect ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}`}>
                            {!isAnswered
                              ? 'Не дан'
                              : Array.isArray(userAns?.answer)
                              ? (userAns.answer as string[]).join(', ')
                              : typeof userAns?.answer === 'object' && userAns?.answer !== null
                              ? formatMatching(userAns.answer as Record<string, string>)
                              : String(userAns?.answer)}
                          </span>
                        </div>

                        {(!isCorrect || !isAnswered) && (
                          <div>
                            <span className="text-[#77746E] dark:text-slate-400">Правильный ответ: </span>
                            <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                              {Array.isArray(q.correctAnswer)
                                ? q.correctAnswer.join(', ')
                                : typeof q.correctAnswer === 'object' && q.correctAnswer !== null
                                ? formatMatching(q.correctAnswer as Record<string, string>)
                                : String(q.correctAnswer)}
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })()}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
