import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  CheckCircle,
  LogOut,
  List,
  AlertTriangle,
  Flag
} from 'lucide-react';
import { QuestionCard } from '../components/test/QuestionCard';
import { ExamTimer } from '../components/test/ExamTimer';
import { ExamNavigator } from '../components/test/ExamNavigator';
import { QuestionListDrawer } from '../components/test/QuestionListDrawer';
import { ProgressBar } from '../components/ui/ProgressBar';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { buildTestSession } from '../features/test-generator/test-builder';
import { validateAnswer } from '../features/validation/answer-validator';
import { calculateTestResult } from '../features/scoring/score-calculator';
import { recordTestResult } from '../features/statistics/stats-service';
import { storageService } from '../services/storage/storage-service';
import { TestSession, TestMode, UserAnswer } from '../types/test';
import { QuestionType } from '../types/question';

export const TestPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const mode = (searchParams.get('mode') as TestMode) || 'all';
  const blockIdParam = searchParams.get('blockId');
  const typeParam = searchParams.get('type') as QuestionType | null;
  const resumeParam = searchParams.get('resume') === 'true';

  const [session, setSession] = useState<TestSession | null>(null);
  const [showExitModal, setShowExitModal] = useState(false);
  const [showFinishModal, setShowFinishModal] = useState(false);
  const [showDrawer, setShowDrawer] = useState(false);

  // Initialize or resume session
  useEffect(() => {
    if (resumeParam) {
      const saved = storageService.getActiveSession();
      if (saved && !saved.isFinished) {
        if (saved.timeLimitSeconds) {
          const elapsed = (Date.now() - saved.startTime) / 1000;
          if (elapsed >= saved.timeLimitSeconds) {
            // Auto finish expired session
            const finishedSession: TestSession = {
              ...saved,
              isFinished: true,
              finishTime: saved.startTime + saved.timeLimitSeconds * 1000
            };
            const result = calculateTestResult(finishedSession);
            const currentStats = storageService.getStatistics();
            const updatedStats = recordTestResult(currentStats, result);
            storageService.saveStatistics(updatedStats);
            storageService.clearActiveSession();
            sessionStorage.setItem('last_test_result', JSON.stringify(result));
            sessionStorage.setItem('last_test_session', JSON.stringify(finishedSession));
            navigate('/results');
            return;
          }
        }
        setSession(saved);
        return;
      }
    }

    // Build new session
    let customQuestions;
    if (mode === 'mistakes') {
      try {
        const stored = sessionStorage.getItem('mistakes_questions');
        if (stored) {
          customQuestions = JSON.parse(stored);
        }
      } catch (err) {
        console.error('Failed to parse mistakes_questions:', err);
      }
    }

    const blockId = blockIdParam ? parseInt(blockIdParam, 10) : undefined;
    const newSession = buildTestSession({
      mode,
      blockId,
      questionType: typeParam || undefined,
      customQuestions
    });

    setSession(newSession);
    storageService.saveActiveSession(newSession);
  }, [mode, blockIdParam, typeParam, resumeParam]);

  // Persist session changes
  const updateSession = useCallback((updated: TestSession, immediate: boolean = false) => {
    setSession(updated);
    storageService.saveActiveSession(updated, immediate);
  }, []);

  if (!session || session.questions.length === 0) {
    return (
      <div className="max-w-md mx-auto text-center py-20">
        <p className="text-slate-500 dark:text-slate-400">Загрузка вопросов...</p>
      </div>
    );
  }

  const currentIndex = session.currentQuestionIndex;
  const currentQuestion = session.questions[currentIndex];
  const currentAnswerRecord: UserAnswer = session.answers[currentQuestion.id] || {
    questionId: currentQuestion.id,
    answer: null,
    isAnswered: false
  };

  const isExam = session.mode === 'exam';
  const isMarathon = session.mode === 'marathon';
  const isWithoutFeedback = isExam || isMarathon;
  const isLastQuestion = currentIndex === session.questions.length - 1;

  // Handle user changing answer
  const handleAnswerChange = (newAnswer: unknown) => {
    const updatedAnswers = {
      ...session.answers,
      [currentQuestion.id]: {
        questionId: currentQuestion.id,
        answer: newAnswer as string | string[] | Record<string, string>,
        isAnswered: true,
        answeredAt: Date.now()
      }
    };

    updateSession({
      ...session,
      answers: updatedAnswers
    });
  };

  // Handle immediate check answer in regular training modes
  const handleCheckAnswer = () => {
    if (isWithoutFeedback || !currentAnswerRecord.isAnswered) return;

    const validation = validateAnswer(currentQuestion, currentAnswerRecord.answer);
    const updatedAnswers = {
      ...session.answers,
      [currentQuestion.id]: {
        ...currentAnswerRecord,
        isCorrect: validation.isCorrect,
        earnedPoints: validation.earnedPoints
      }
    };

    updateSession({
      ...session,
      answers: updatedAnswers
    });
  };

  // Navigation
  const handlePrev = () => {
    if (currentIndex > 0) {
      updateSession({
        ...session,
        currentQuestionIndex: currentIndex - 1
      }, true);
    }
  };

  const handleNext = () => {
    if (currentIndex < session.questions.length - 1) {
      updateSession({
        ...session,
        currentQuestionIndex: currentIndex + 1
      }, true);
    }
  };

  const handleJumpToIndex = (index: number) => {
    if (index >= 0 && index < session.questions.length) {
      updateSession({
        ...session,
        currentQuestionIndex: index
      }, true);
    }
  };

  // Complete and submit test
  const handleCompleteTest = () => {
    // 1. Ensure all answers have isCorrect & earnedPoints evaluated
    const updatedAnswers = { ...session.answers };
    for (const q of session.questions) {
      const userAns = updatedAnswers[q.id];
      if (userAns && userAns.isAnswered && userAns.answer !== null && userAns.answer !== undefined) {
        const validation = validateAnswer(q, userAns.answer);
        updatedAnswers[q.id] = {
          ...userAns,
          isCorrect: validation.isCorrect,
          earnedPoints: validation.earnedPoints
        };
      }
    }

    const finishedSession: TestSession = {
      ...session,
      answers: updatedAnswers,
      isFinished: true,
      finishTime: Date.now()
    };

    // Calculate final results
    const result = calculateTestResult(finishedSession);

    // Record stats
    const currentStats = storageService.getStatistics();
    const updatedStats = recordTestResult(currentStats, result);
    storageService.saveStatistics(updatedStats);

    // Clear active session
    storageService.clearActiveSession();

    // Store completed result temporarily for results page
    sessionStorage.setItem('last_test_result', JSON.stringify(result));
    sessionStorage.setItem('last_test_session', JSON.stringify(finishedSession));

    navigate('/results');
  };

  const handleExitToHome = () => {
    storageService.clearActiveSession();
    navigate('/');
  };

  // Mode title label
  const getModeTitle = () => {
    switch (session.mode) {
      case 'exam':
        return 'Экзамен (30 мин)';
      case 'marathon':
        return 'Марафон (90 мин)';
      case 'by_block':
        return currentQuestion.blockName;
      case 'by_type':
        return 'Тренировка по типу задания';
      case 'mistakes':
        return 'Работа над ошибками';
      default:
        return 'Все вопросы (тренировка)';
    }
  };

  const progressPercent = Math.round(
    ((currentIndex + 1) / session.questions.length) * 100
  );

  const answeredCount = Object.values(session.answers).filter(
    (a) => a.isAnswered
  ).length;

  return (
    <div className="max-w-4xl mx-auto space-y-5 pb-16">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 pt-1 sm:pt-2">
        <div className="flex items-center justify-between sm:justify-start gap-2 w-full sm:w-auto">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowExitModal(true)}
            className="text-[#77746E] hover:text-[#353535] dark:text-slate-400 dark:hover:text-slate-200 shrink-0 px-2.5 sm:px-3"
            title="Выйти из теста"
          >
            <LogOut className="w-4 h-4 mr-1 shrink-0" />
            <span>Выйти</span>
          </Button>

          <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-[#EEECE6] dark:bg-slate-800 text-[#353535] dark:text-slate-300 truncate max-w-[190px] sm:max-w-none">
            {getModeTitle()}
          </span>
        </div>

        {/* Right side: Timer for timed modes (Exam and Marathon), or Drawer button for non-exam */}
        <div className="flex items-center justify-end gap-1.5 sm:gap-2 w-full sm:w-auto flex-wrap sm:flex-nowrap">
          {session.timeLimitSeconds && (
            <div className="shrink-0">
              <ExamTimer
                startTime={session.startTime}
                totalSeconds={session.timeLimitSeconds}
                onTimeExpire={handleCompleteTest}
              />
            </div>
          )}

          {!isExam && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowDrawer(true)}
              className="text-xs px-2.5 sm:px-3 py-1.5 shrink-0"
            >
              <List className="w-3.5 h-3.5 mr-1 shrink-0" />
              <span>Список ({session.questions.length})</span>
            </Button>
          )}

          <Button
            variant="danger"
            size="sm"
            onClick={() => setShowFinishModal(true)}
            className="text-xs px-2.5 sm:px-3 py-1.5 shrink-0 font-semibold"
          >
            <Flag className="w-3.5 h-3.5 mr-1 shrink-0" />
            <span>Завершить</span>
          </Button>
        </div>
      </div>

      {/* Exam Warning Callout */}
      {isExam && (
        <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200">
          <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <span>
            Экзаменационный вариант сформирован из доступных заданий с подтверждёнными ответами. В текущей версии он содержит 30 вопросов на 35 баллов, поскольку часть заданий исходного экзамена не имеет подтверждённых эталонных ответов и не включена в банк.
          </span>
        </div>
      )}

      {/* Marathon Notice Callout */}
      {isMarathon && (
        <div className="p-3.5 rounded-xl bg-medic-50/70 dark:bg-medic-950/40 border border-medic-200 dark:border-medic-800 flex items-start gap-2.5 text-xs text-medic-950 dark:text-medic-200">
          <AlertTriangle className="w-4 h-4 text-medic-600 dark:text-medic-400 shrink-0 mt-0.5" />
          <span>
            Режим марафона: {session.questions.length} вопросов за 90 минут. Подсказки и правильные ответы будут показаны только после завершения всего марафона. Вы можете возвращаться к любым вопросам и менять свои ответы.
          </span>
        </div>
      )}

      {/* Progress Bar & Question Counter */}
      <div className="space-y-1.5">
        <div className="flex justify-between items-center text-xs text-[#77746E] dark:text-slate-400">
          <span className="font-semibold text-[#353535] dark:text-slate-300">
            Вопрос {currentIndex + 1} из {session.questions.length}
          </span>
          <span>
            Отвечено: {answeredCount} из {session.questions.length}
          </span>
        </div>
        <ProgressBar value={progressPercent} height="sm" color="medic" />
      </div>

      {/* Quick Jump Navigator for Exam mode */}
      {isExam && (
        <ExamNavigator
          totalQuestions={session.questions.length}
          currentIndex={currentIndex}
          answers={session.answers}
          questionIds={session.questions.map((q) => q.id)}
          onSelectIndex={handleJumpToIndex}
        />
      )}

      {/* Active Question Card */}
      <QuestionCard
        question={currentQuestion}
        userAnswer={currentAnswerRecord.answer}
        onAnswerChange={handleAnswerChange}
        onSubmitAnswer={!isWithoutFeedback ? handleCheckAnswer : undefined}
        isFeedbackShown={!isWithoutFeedback && currentAnswerRecord.isCorrect !== undefined}
        isCorrect={currentAnswerRecord.isCorrect}
        disabled={false}
      />

      {/* Bottom Navigation Buttons */}
      <div className="pt-2">
        {/* On mobile if feedback is enabled, place "Проверить ответ" in a separate full-width row for easy tapping */}
        {!isWithoutFeedback && (
          <div className="mb-2.5 sm:hidden">
            <Button
              variant="secondary"
              onClick={handleCheckAnswer}
              disabled={!currentAnswerRecord.isAnswered || currentAnswerRecord.isCorrect !== undefined}
              className="w-full py-2.5 text-sm font-semibold shadow-xs"
            >
              <CheckCircle className="w-4 h-4 mr-1.5 text-medic-600 dark:text-medic-400 shrink-0" />
              <span>Проверить ответ</span>
            </Button>
          </div>
        )}

        <div className="flex items-center justify-between gap-2 sm:gap-3">
          <Button
            variant="outline"
            onClick={handlePrev}
            disabled={currentIndex === 0}
            className="flex-1 sm:flex-initial sm:min-w-[110px] px-3 py-2 sm:py-2.5 text-xs sm:text-sm"
          >
            <ChevronLeft className="w-4 h-4 mr-1 shrink-0" />
            <span>Назад</span>
          </Button>

          {/* Desktop "Проверить ответ" button in the center */}
          {!isWithoutFeedback && (
            <Button
              variant="secondary"
              onClick={handleCheckAnswer}
              disabled={!currentAnswerRecord.isAnswered || currentAnswerRecord.isCorrect !== undefined}
              className="hidden sm:inline-flex flex-1 max-w-[200px] px-4 py-2.5 text-sm font-semibold"
            >
              <CheckCircle className="w-4 h-4 mr-1.5 text-medic-600 dark:text-medic-400 shrink-0" />
              <span>Проверить</span>
            </Button>
          )}

          {isLastQuestion ? (
            <Button
              variant="primary"
              onClick={() => setShowFinishModal(true)}
              className="flex-1 sm:flex-initial sm:min-w-[130px] px-3 py-2 sm:py-2.5 text-xs sm:text-sm font-semibold"
            >
              <span>Завершить</span>
              <Flag className="w-4 h-4 ml-1.5 shrink-0" />
            </Button>
          ) : (
            <Button
              variant="primary"
              onClick={handleNext}
              className="flex-1 sm:flex-initial sm:min-w-[110px] px-3 py-2 sm:py-2.5 text-xs sm:text-sm font-semibold"
            >
              <span>Далее</span>
              <ChevronRight className="w-4 h-4 ml-1 shrink-0" />
            </Button>
          )}
        </div>
      </div>

      {/* Exit Confirmation Modal */}
      <Modal
        isOpen={showExitModal}
        onClose={() => setShowExitModal(false)}
        title="Выйти из тестирования?"
        description="Текущий прогресс будет сохранён. Вы сможете продолжить прохождение в течение 60 секунд."
        confirmText="Выйти в меню"
        variant="danger"
        onConfirm={handleExitToHome}
      />

      {/* Finish Confirmation Modal */}
      <Modal
        isOpen={showFinishModal}
        onClose={() => setShowFinishModal(false)}
        title={isMarathon ? "Завершить марафон?" : isExam ? "Завершить экзамен?" : "Завершить тестирование?"}
        description={
          isMarathon
            ? `Вы ответили на ${answeredCount} из ${session.questions.length} вопросов марафона. Неотвеченные задания будут засчитаны как пропущенные. Завершить прохождение?`
            : isExam
            ? `Вы ответили на ${answeredCount} из ${session.questions.length} заданий экзамена. Завершить досрочно?`
            : `Вы ответили на ${answeredCount} из ${session.questions.length} вопросов. Показать итоговые результаты?`
        }
        confirmText={isMarathon || isExam ? "Завершить и сдать" : "Завершить тест"}
        variant="primary"
        onConfirm={handleCompleteTest}
      />

      {/* Question List Drawer for non-exam mode */}
      <QuestionListDrawer
        isOpen={showDrawer}
        onClose={() => setShowDrawer(false)}
        questions={session.questions}
        currentIndex={currentIndex}
        answers={session.answers}
        onSelectQuestion={handleJumpToIndex}
      />
    </div>
  );
};
