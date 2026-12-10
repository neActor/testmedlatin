import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Layers,
  FolderTree,
  ListFilter,
  GraduationCap,
  Flame,
  Award,
  ArrowRight,
  RotateCcw
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { storageService } from '../services/storage/storage-service';
import { questionRepository } from '../features/questions/question-repository';
import { OverallStatistics } from '../types/storage';
import { TestSession } from '../types/test';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState<OverallStatistics>(() => storageService.getStatistics());
  const [activeSession, setActiveSession] = useState<TestSession | null>(() => storageService.getActiveSession());

  useEffect(() => {
    setStats(storageService.getStatistics());
    setActiveSession(storageService.getActiveSession());
  }, []);

  const allQuestionsCount = questionRepository.getAllActiveQuestions().length;

  const modes = [
    {
      id: 'all',
      title: 'Все вопросы',
      desc: `Последовательное тренировочное прохождение всего банка из ${allQuestionsCount} вопросов без ограничения времени с мгновенной проверкой каждого ответа.`,
      badge: `${allQuestionsCount} вопросов • Тренировка`,
      icon: Layers,
      color: 'bg-teal-500/10 text-teal-700 dark:text-teal-400',
      action: () => navigate('/test?mode=all')
    },
    {
      id: 'by_block',
      title: 'По блокам',
      desc: 'Выбор одного из шести разделов: анатомия, клиника, рецептура, грамматика, фонетика или фармация.',
      badge: '6 блоков',
      icon: FolderTree,
      color: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
      action: () => navigate('/blocks')
    },
    {
      id: 'by_type',
      title: 'По типам заданий',
      desc: 'Тренировка конкретных форматов: одиночный выбор, поиск лишнего слова, множественный выбор, порядок слов, соответствия.',
      badge: '5 типов',
      icon: ListFilter,
      color: 'bg-purple-500/10 text-purple-700 dark:text-purple-400',
      action: () => navigate('/types')
    },
    {
      id: 'exam',
      title: 'Экзамен',
      desc: 'Экзаменационный билет из 30 заданий на 35 баллов с таймером на 30 минут без подсказок.',
      badge: '30 заданий • 30 мин',
      icon: GraduationCap,
      color: 'bg-amber-500/10 text-amber-700 dark:text-amber-400',
      action: () => navigate('/test?mode=exam')
    },
    {
      id: 'marathon',
      title: 'Марафон',
      desc: `Полноценное прохождение всех ${allQuestionsCount} вопросов на время. Лимит 90 минут, без подсказок до завершения.`,
      badge: `${allQuestionsCount} вопросов • 90 мин`,
      icon: Flame,
      color: 'bg-rose-500/10 text-rose-700 dark:text-rose-400',
      action: () => navigate('/test?mode=marathon')
    }
  ];

  const handleResumeSession = () => {
    if (activeSession) {
      navigate(`/test?resume=true`);
    }
  };

  const handleDiscardSession = () => {
    storageService.clearActiveSession();
    setActiveSession(null);
  };

  return (
    <div className="space-y-10 pb-12">
      {/* Hero Section */}
      <div className="text-center max-w-3xl mx-auto pt-6 space-y-3">
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-[#353535] dark:text-slate-100 font-serif sm:font-sans">
          Тренажёр медицинской латинской терминологии
        </h1>
        <p className="text-base md:text-lg text-[#77746E] dark:text-slate-400">
          Проверьте свои знания латинской терминологии, анатомических и фармацевтических выражений
        </p>
      </div>

      {/* 60-Second Session Restore Banner */}
      {activeSession && (
        <div className="max-w-4xl mx-auto p-4 rounded-2xl bg-[#EEECE6] dark:bg-amber-950/40 border border-[#E4E1DB] dark:border-amber-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <RotateCcw className="w-5 h-5 text-amber-700 dark:text-amber-400 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-[#353535] dark:text-amber-200">
                Обнаружен незавершённый тест
              </p>
              <p className="text-xs text-[#77746E] dark:text-amber-300">
                Режим: {activeSession.mode}. Пройдено: {activeSession.currentQuestionIndex + 1} из {activeSession.questions.length}.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Button size="sm" variant="ghost" onClick={handleDiscardSession} className="text-xs">
              Сбросить
            </Button>
            <Button size="sm" onClick={handleResumeSession} className="text-xs">
              Продолжить
            </Button>
          </div>
        </div>
      )}

      {/* 5 Mode Cards Grid */}
      <div className="max-w-5xl mx-auto">
        <h2 className="text-lg font-bold text-[#353535] dark:text-slate-100 mb-4 flex items-center gap-2">
          <span>Режимы прохождения</span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {modes.map((mode) => {
            const Icon = mode.icon;
            return (
              <Card
                key={mode.id}
                hoverEffect
                onClick={mode.action}
                className="flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${mode.color}`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <Badge variant="neutral" size="sm">
                      {mode.badge}
                    </Badge>
                  </div>
                  <h3 className="text-lg font-bold text-[#353535] dark:text-slate-100 mb-2 group-hover:text-medic-600 dark:group-hover:text-medic-400 transition-colors">
                    {mode.title}
                  </h3>
                  <p className="text-sm text-[#77746E] dark:text-slate-400 leading-relaxed mb-6">
                    {mode.desc}
                  </p>
                </div>
                <div className="pt-2 border-t border-[#E4E1DB] dark:border-slate-800/80 flex items-center justify-between text-sm font-semibold text-medic-600 dark:text-medic-400">
                  <span>Начать</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Compact Statistics Section */}
      <div className="max-w-5xl mx-auto">
        <h2 className="text-lg font-bold text-[#353535] dark:text-slate-100 mb-4 flex items-center gap-2">
          <span>Ваш прогресс</span>
        </h2>
        {stats.totalQuestionsAnswered === 0 ? (
          <Card className="text-center py-8">
            <Award className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
            <h3 className="text-base font-semibold text-slate-800 dark:text-slate-200 mb-1">
              Вы ещё не проходили тесты
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto mb-4">
              Выберите любой режим тренировки выше, чтобы проверить свои знания и сохранить первые результаты.
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <Card className="p-4 text-center">
              <span className="text-2xl font-black text-slate-900 dark:text-slate-100">
                {stats.totalQuestionsAnswered}
              </span>
              <span className="block text-xs font-medium text-slate-500 dark:text-slate-400 mt-1">
                Ответов дано
              </span>
            </Card>
            <Card className="p-4 text-center">
              <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
                {stats.totalCorrectAnswers}
              </span>
              <span className="block text-xs font-medium text-slate-500 dark:text-slate-400 mt-1">
                Правильных ответов
              </span>
            </Card>
            <Card className="p-4 text-center">
              <span className="text-2xl font-black text-slate-900 dark:text-slate-100">
                {stats.testsCompleted}
              </span>
              <span className="block text-xs font-medium text-slate-500 dark:text-slate-400 mt-1">
                Завершено тестов
              </span>
            </Card>
            <Card className="p-4 text-center">
              <span className="text-2xl font-black text-medic-600 dark:text-medic-400">
                {stats.overallPercentage}%
              </span>
              <span className="block text-xs font-medium text-slate-500 dark:text-slate-400 mt-1">
                Успешность
              </span>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
};
