import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { ProgressBar } from '../components/ui/ProgressBar';
import { blockRegistry } from '../features/blocks/block-registry';
import { storageService } from '../services/storage/storage-service';

export const BlockSelectionPage: React.FC = () => {
  const navigate = useNavigate();
  const blocks = blockRegistry.getAllBlocks();
  const stats = storageService.getStatistics();

  const handleStartBlock = (blockId: number) => {
    navigate(`/test?mode=by_block&blockId=${blockId}`);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Header & Back button */}
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate('/')}
          className="text-slate-600 dark:text-slate-400"
        >
          <ArrowLeft className="w-4 h-4 mr-1.5" />
          <span>На главную</span>
        </Button>
        <span className="text-xs font-semibold text-slate-400 dark:text-slate-500">
          Тематические разделы
        </span>
      </div>

      <div className="space-y-1">
        <h1 className="text-2xl md:text-3xl font-extrabold text-[#353535] dark:text-slate-100">
          Выбор тематического блока
        </h1>
        <p className="text-sm md:text-base text-[#77746E] dark:text-slate-400">
          Выберите нужный раздел для целенаправленной тренировки. Тест включает все доступные вопросы выбранного блока.
        </p>
      </div>

      {/* Grid of 6 blocks */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {blocks.map((block) => {
          const blockStats = stats.blockStats[block.id];
          const hasStats = blockStats && blockStats.totalQuestionsAnswered > 0;

          return (
            <Card
              key={block.id}
              hoverEffect
              onClick={() => handleStartBlock(block.id)}
              className="flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <Badge variant="info">
                    Блок {block.id}
                  </Badge>
                  <span className="text-xs font-semibold text-[#77746E] dark:text-slate-400">
                    {block.questionCount} {block.questionCount === 1 ? 'вопрос' : block.questionCount < 5 ? 'вопроса' : 'вопросов'}
                  </span>
                </div>

                <h3 className="text-base md:text-lg font-bold text-[#353535] dark:text-slate-100 mb-1.5 group-hover:text-medic-600 dark:group-hover:text-medic-400 transition-colors">
                  {block.title}
                </h3>
                <p className="text-xs md:text-sm text-[#77746E] dark:text-slate-400 leading-relaxed mb-4">
                  {block.description}
                </p>
              </div>

              <div className="space-y-3 pt-3 border-t border-[#E4E1DB] dark:border-slate-800">
                {hasStats && (
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs text-[#77746E] dark:text-slate-400">
                      <span>Изучено: {blockStats.correctAnswers} из {blockStats.totalQuestionsAnswered} верных</span>
                      <span className="font-semibold text-[#353535] dark:text-slate-300">{blockStats.percentage}%</span>
                    </div>
                    <ProgressBar value={blockStats.percentage} height="sm" color="medic" />
                  </div>
                )}

                <div className="flex items-center justify-between text-sm font-semibold text-medic-600 dark:text-medic-400">
                  <span>Начать тест</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};
