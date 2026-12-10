import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Award,
  Trash2,
  ArrowLeft,
  Calendar
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { ProgressBar } from '../components/ui/ProgressBar';
import { Modal } from '../components/ui/Modal';
import { storageService } from '../services/storage/storage-service';
import { OverallStatistics } from '../types/storage';

export const StatisticsPage: React.FC = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState<OverallStatistics>(() => storageService.getStatistics());
  const [showClearModal, setShowClearModal] = useState(false);

  const handleClear = () => {
    storageService.clearStatistics();
    setStats(storageService.getStatistics());
  };

  const hasData = stats.totalQuestionsAnswered > 0;

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-16">
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate('/')}
          className="text-[#77746E] dark:text-slate-400"
        >
          <ArrowLeft className="w-4 h-4 mr-1.5" />
          <span>На главную</span>
        </Button>

        {hasData && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowClearModal(true)}
            className="text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-xs"
          >
            <Trash2 className="w-3.5 h-3.5 mr-1" />
            <span>Очистить статистику</span>
          </Button>
        )}
      </div>

      <div className="space-y-1">
        <h1 className="text-2xl md:text-3xl font-extrabold text-[#353535] dark:text-slate-100 flex items-center gap-2.5">
          <BarChart3 className="w-7 h-7 text-medic-600 dark:text-medic-400" />
          <span>Статистика успеваемости</span>
        </h1>
        <p className="text-sm md:text-base text-[#77746E] dark:text-slate-400">
          Сводные показатели по всем пройденным тестам и разделам латинской терминологии.
        </p>
      </div>

      {!hasData ? (
        <Card className="text-center py-16">
          <Award className="w-12 h-12 text-[#C4C0B6] dark:text-slate-600 mx-auto mb-3" />
          <h2 className="text-lg font-bold text-[#353535] dark:text-slate-200 mb-1">
            История прохождений пока пуста
          </h2>
          <p className="text-sm text-[#77746E] dark:text-slate-400 max-w-sm mx-auto mb-6">
            Пройдите любой из пяти режимов тестирования, чтобы сформировать личную статистику знаний.
          </p>
          <Button onClick={() => navigate('/')}>Перейти к тренировке</Button>
        </Card>
      ) : (
        <div className="space-y-6">
          {/* Main Key Figures Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <Card className="p-4 text-center">
              <span className="text-3xl font-black text-[#353535] dark:text-slate-100">
                {stats.testsCompleted}
              </span>
              <span className="block text-xs font-medium text-[#77746E] dark:text-slate-400 mt-1">
                Завершено тестов
              </span>
            </Card>

            <Card className="p-4 text-center">
              <span className="text-3xl font-black text-[#353535] dark:text-slate-100">
                {stats.totalQuestionsAnswered}
              </span>
              <span className="block text-xs font-medium text-[#77746E] dark:text-slate-400 mt-1">
                Ответов дано
              </span>
            </Card>

            <Card className="p-4 text-center">
              <span className="text-3xl font-black text-emerald-600 dark:text-emerald-400">
                {stats.totalCorrectAnswers}
              </span>
              <span className="block text-xs font-medium text-[#77746E] dark:text-slate-400 mt-1">
                Правильных ответов
              </span>
            </Card>

            <Card className="p-4 text-center">
              <span className="text-3xl font-black text-medic-600 dark:text-medic-400">
                {stats.overallPercentage}%
              </span>
              <span className="block text-xs font-medium text-[#77746E] dark:text-slate-400 mt-1">
                Средняя точность
              </span>
            </Card>
          </div>

          {/* Block-by-Block Analytics */}
          <Card className="space-y-4">
            <h2 className="text-base font-bold text-[#353535] dark:text-slate-100">
              Успеваемость по 6 блокам
            </h2>

            <div className="space-y-3">
              {Object.values(stats.blockStats).map((b) => (
                <div
                  key={b.blockId}
                  className="p-3.5 rounded-xl bg-[#EEECE6]/60 dark:bg-slate-800/40 border border-[#E4E1DB] dark:border-slate-700/60 space-y-2"
                >
                  <div className="flex items-center justify-between text-xs md:text-sm">
                    <span className="font-semibold text-[#353535] dark:text-slate-200">
                      Блок {b.blockId}: {b.blockName}
                    </span>
                    <div className="flex items-center gap-3">
                      <span className="text-[#77746E] dark:text-slate-400 text-xs">
                        {b.correctAnswers} из {b.totalQuestionsAnswered} верных ({b.totalAttempts} тестов)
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

          {/* Recent Results History */}
          {stats.recentResults.length > 0 && (
            <Card className="space-y-4">
              <h2 className="text-base font-bold text-[#353535] dark:text-slate-100">
                История последних прохождений
              </h2>

              <div className="space-y-2.5">
                {stats.recentResults.slice(0, 10).map((r, i) => (
                  <div
                    key={r.sessionId || i}
                    className="p-3 rounded-xl border border-[#E4E1DB] dark:border-slate-800 flex items-center justify-between gap-3 text-xs md:text-sm bg-[#FCFBF8] dark:bg-slate-900"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-[#EEECE6] dark:bg-slate-800 flex items-center justify-center font-bold text-xs text-[#77746E] dark:text-slate-400">
                        #{i + 1}
                      </div>
                      <div>
                        <span className="font-semibold text-[#353535] dark:text-slate-200 block">
                          Режим: {r.mode === 'exam' ? 'Экзамен' : r.mode === 'marathon' ? 'Марафон' : r.mode}
                        </span>
                        <span className="text-[11px] text-[#9E9B94] dark:text-slate-400 flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {new Date(r.completedAt).toLocaleString('ru-RU')}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <Badge variant={r.percentage >= 70 ? 'success' : r.percentage >= 50 ? 'warning' : 'danger'}>
                        {r.percentage}% ({r.earnedPoints}/{r.maxPoints} б.)
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      )}

      {/* Confirmation Modal for Clearing Stats */}
      <Modal
        isOpen={showClearModal}
        onClose={() => setShowClearModal(false)}
        title="Очистить всю статистику?"
        description="Все накопленные данные о пройденных тестах, количестве ответов и процентах успешности будут удалены без возможности восстановления."
        confirmText="Да, очистить"
        variant="danger"
        onConfirm={handleClear}
      />
    </div>
  );
};
