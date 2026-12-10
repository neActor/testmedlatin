import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckSquare, ListChecks, Type, ArrowDownUp, Layers } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { questionRepository } from '../features/questions/question-repository';
import { QuestionType } from '../types/question';

export const TypeSelectionPage: React.FC = () => {
  const navigate = useNavigate();

  // Actual available types in the active bank
  const availableTypesMeta: {
    type: QuestionType;
    title: string;
    description: string;
    icon: React.ElementType;
    badgeColor: string;
  }[] = [
    {
      type: 'single_choice',
      title: 'Выбор одного ответа',
      description: 'Классические тестовые задания с четырьмя вариантами ответов и одним правильным ключом.',
      icon: CheckSquare,
      badgeColor: 'info'
    },
    {
      type: 'multiple_choice',
      title: 'Выбор нескольких ответов',
      description: 'Задания по фонетике и правилам чтения, где верными могут быть несколько вариантов.',
      icon: ListChecks,
      badgeColor: 'warning'
    },
    {
      type: 'short_answer',
      title: 'Выбор лишнего слова (короткий ответ)',
      description: 'Анализ группы терминов, нахождение лишнего по значению слова и ввод его на латинском языке.',
      icon: Type,
      badgeColor: 'success'
    },
    {
      type: 'word_order',
      title: 'Упорядочивание слов',
      description: 'Составление анатомических клинических терминов и диагнозов из предложенного набора слов.',
      icon: ArrowDownUp,
      badgeColor: 'neutral'
    },
    {
      type: 'matching',
      title: 'Установление соответствий',
      description: 'Сопоставление буквосочетаний, терминов и обозначаемых ими звуков.',
      icon: Layers,
      badgeColor: 'primary'
    }
  ];

  // Filter only those that actually exist in the active repository
  const activeAvailableTypes = availableTypesMeta.map((meta) => {
    const count = questionRepository.getQuestionsByType(meta.type).length;
    return { ...meta, count };
  }).filter((item) => item.count > 0);

  const handleStartType = (type: QuestionType) => {
    navigate(`/test?mode=by_type&type=${type}`);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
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
        <span className="text-xs font-semibold text-[#9E9B94] dark:text-slate-500">
          Форматы заданий
        </span>
      </div>

      <div className="space-y-1">
        <h1 className="text-2xl md:text-3xl font-extrabold text-[#353535] dark:text-slate-100">
          Выбор типа задания
        </h1>
        <p className="text-sm md:text-base text-[#77746E] dark:text-slate-400">
          Тренируйте конкретные виды заданий, присутствующие в экзаменационном банке.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {activeAvailableTypes.map((item) => {
          const Icon = item.icon;
          return (
            <Card
              key={item.type}
              hoverEffect
              onClick={() => handleStartType(item.type)}
              className="flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="w-10 h-10 rounded-xl bg-[#EEECE6] dark:bg-slate-800 text-medic-600 dark:text-medic-400 flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <Badge variant="neutral">
                    {item.count} {item.count === 1 ? 'вопрос' : item.count < 5 ? 'вопроса' : 'вопросов'}
                  </Badge>
                </div>

                <h3 className="text-lg font-bold text-[#353535] dark:text-slate-100 mb-2 group-hover:text-medic-600 dark:group-hover:text-medic-400 transition-colors">
                  {item.title}
                </h3>
                <p className="text-sm text-[#77746E] dark:text-slate-400 leading-relaxed mb-6">
                  {item.description}
                </p>
              </div>

              <div className="pt-3 border-t border-[#EEECE6] dark:border-slate-800 flex items-center justify-between text-sm font-semibold text-medic-600 dark:text-medic-400">
                <span>Начать тренировку</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};
