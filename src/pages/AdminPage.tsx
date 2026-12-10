import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Database,
  Search,
  ArrowLeft,
  CheckCircle2,
  Download,
  AlertTriangle
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { questionRepository } from '../features/questions/question-repository';
import { QuestionType } from '../types/question';
import { resolveAssetUrl } from '../utils/assets';

export const AdminPage: React.FC = () => {
  const navigate = useNavigate();
  const allActive = questionRepository.getAllActiveQuestions();
  const allExcluded = questionRepository.getExcludedQuestions();

  const [activeTab, setActiveTab] = useState<'active' | 'excluded'>('active');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBlock, setSelectedBlock] = useState<number | 'all'>('all');
  const [selectedType, setSelectedType] = useState<QuestionType | 'all'>('all');

  // Filter active questions
  const filteredActive = allActive.filter((q) => {
    const matchesSearch =
      q.questionText.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.sourceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      String(q.correctAnswer).toLowerCase().includes(searchQuery.toLowerCase());

    const matchesBlock = selectedBlock === 'all' || q.blockId === selectedBlock;
    const matchesType = selectedType === 'all' || q.type === selectedType;

    return matchesSearch && matchesBlock && matchesType;
  });

  // CSV Export
  const handleExportCSV = () => {
    const headers = ['ID', 'BlockID', 'BlockName', 'SourceNumber', 'Type', 'Points', 'QuestionText', 'CorrectAnswer'];
    const rows = allActive.map((q) => [
      q.id,
      q.blockId,
      `"${q.blockName.replace(/"/g, '""')}"`,
      q.sourceNumber,
      q.type,
      q.points,
      `"${q.questionText.replace(/"/g, '""')}"`,
      `"${(Array.isArray(q.correctAnswer) ? q.correctAnswer.join('; ') : typeof q.correctAnswer === 'object' && q.correctAnswer !== null ? Object.entries(q.correctAnswer).map(([k, v]) => `${k}->${v}`).join('; ') : String(q.correctAnswer)).replace(/"/g, '""')}"`
    ]);

    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `medlatin_bank_${allActive.length}_questions.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-16">
      {/* Header & Back */}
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

        <Button variant="outline" size="sm" onClick={handleExportCSV} className="text-xs">
          <Download className="w-3.5 h-3.5 mr-1" />
          <span>Экспорт в CSV</span>
        </Button>
      </div>

      <div className="space-y-1">
        <h1 className="text-2xl md:text-3xl font-extrabold text-[#353535] dark:text-slate-100 flex items-center gap-2.5">
          <Database className="w-7 h-7 text-medic-600 dark:text-medic-400" />
          <span>Банк заданий (Административная панель)</span>
        </h1>
        <p className="text-sm md:text-base text-[#77746E] dark:text-slate-400">
          Инспекция активных и исключённых заданий, проверка эталонов ответов и фильтрация по блокам.
        </p>
      </div>

      {/* Security Disclaimer per prompt requirements */}
      <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 flex items-start gap-3 text-xs text-amber-900 dark:text-amber-200">
        <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
        <div>
          <span className="font-bold block mb-0.5">Внимание: Режим локальной разработки</span>
          Данная панель предназначена исключительно для аудита банка заданий. В текущей версии отсутствует серверная авторизация. Для публичного размещения в интернете доступ к эталонным ответам должен быть закрыт серверной защитой.
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-[#E4E1DB] dark:border-slate-800">
        <button
          onClick={() => setActiveTab('active')}
          className={`px-5 py-3 text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
            activeTab === 'active'
              ? 'border-medic-600 text-medic-600 dark:border-medic-400 dark:text-medic-400'
              : 'border-transparent text-[#77746E] hover:text-[#353535] dark:hover:text-slate-300'
          }`}
        >
          Активный банк ({allActive.length})
        </button>
        <button
          onClick={() => setActiveTab('excluded')}
          className={`px-5 py-3 text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
            activeTab === 'excluded'
              ? 'border-medic-600 text-medic-600 dark:border-medic-400 dark:text-medic-400'
              : 'border-transparent text-[#77746E] hover:text-[#353535] dark:hover:text-slate-300'
          }`}
        >
          Исключённые задания ({allExcluded.length})
        </button>
      </div>

      {activeTab === 'active' ? (
        <div className="space-y-4">
          {/* Filters Bar */}
          <Card className="p-4 space-y-3">
            <div className="flex flex-col sm:flex-row gap-3">
              {/* Search input */}
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9E9B94] dark:text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Поиск по формулировке, номеру или ответу..."
                  className="w-full pl-9 pr-4 py-2 text-sm rounded-xl border border-[#E4E1DB] dark:border-slate-700 bg-[#FCFBF8] dark:bg-slate-900 text-[#353535] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-medic-500"
                />
              </div>

              {/* Block filter */}
              <select
                value={selectedBlock}
                onChange={(e) => setSelectedBlock(e.target.value === 'all' ? 'all' : Number(e.target.value))}
                className="px-3 py-2 text-sm rounded-xl border border-[#E4E1DB] dark:border-slate-700 bg-[#FCFBF8] dark:bg-slate-900 text-[#353535] dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-medic-500"
              >
                <option value="all">Все блоки (1-6)</option>
                <option value="1">Блок 1: Клиническая</option>
                <option value="2">Блок 2: Анатомические</option>
                <option value="3">Блок 3: Фармацевтическая</option>
                <option value="4">Блок 4: Рецептура</option>
                <option value="5">Блок 5: Грамматика</option>
                <option value="6">Блок 6: Фонетика</option>
              </select>

              {/* Type filter */}
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value as QuestionType | 'all')}
                className="px-3 py-2 text-sm rounded-xl border border-[#E4E1DB] dark:border-slate-700 bg-[#FCFBF8] dark:bg-slate-900 text-[#353535] dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-medic-500"
              >
                <option value="all">Все типы</option>
                <option value="single_choice">Выбор одного</option>
                <option value="multiple_choice">Выбор нескольких</option>
                <option value="short_answer">Короткий ответ</option>
                <option value="word_order">Порядок слов</option>
                <option value="matching">Соответствия</option>
              </select>
            </div>

            <div className="text-xs text-[#77746E] dark:text-slate-400">
              Найдено вопросов: {filteredActive.length} из {allActive.length}
            </div>
          </Card>

          {/* Questions List */}
          <div className="space-y-3">
            {filteredActive.map((q) => (
              <div
                key={q.id}
                className="p-4 rounded-2xl border border-[#E4E1DB] dark:border-slate-800 bg-[#FCFBF8] dark:bg-slate-900 space-y-2 shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-medic-600 dark:text-medic-400">
                      {q.id}
                    </span>
                    <Badge variant="info" size="sm">
                      Блок {q.blockId}: {q.blockName}
                    </Badge>
                    <span className="text-[#9E9B94] dark:text-slate-400">Вопрос № {q.sourceNumber}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Badge variant="neutral" size="sm">
                      {q.type}
                    </Badge>
                    <Badge variant="neutral" size="sm">
                      {q.points} {q.points === 1 ? 'балл' : 'балла'}
                    </Badge>
                  </div>
                </div>

                <p className="text-sm font-medium text-[#353535] dark:text-slate-100 whitespace-pre-line">
                  {q.questionText}
                </p>

                {/* Display options if any */}
                {q.options && q.options.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1 text-xs">
                    {q.options.map((opt, i) => {
                      const isCorrect =
                        q.type === 'single_choice'
                          ? q.correctAnswer === opt.text
                          : q.type === 'multiple_choice'
                          ? (q.correctAnswer as string[]).includes(opt.text)
                          : false;

                      return (
                        <div
                          key={opt.id || i}
                          className={`p-2 rounded-lg border ${
                            isCorrect
                              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 font-semibold'
                              : 'bg-[#EEECE6]/40 dark:bg-slate-800/40 border-[#E4E1DB] dark:border-slate-800 text-[#4D4943] dark:text-slate-300'
                          }`}
                        >
                          <span className="mr-1.5 opacity-60">{opt.label || `${i + 1}.`}</span>
                          <span>{opt.text}</span>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Correct answer display */}
                <div className="text-xs p-2.5 rounded-xl bg-[#EEECE6]/50 dark:bg-slate-800/60 border border-[#E4E1DB] dark:border-slate-800 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span className="text-[#77746E] dark:text-slate-400">Подтверждённый эталон: </span>
                  <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                    {Array.isArray(q.correctAnswer)
                      ? q.correctAnswer.join(', ')
                      : typeof q.correctAnswer === 'object' && q.correctAnswer !== null
                      ? Object.entries(q.correctAnswer as Record<string, string>).map(([k, v]) => `${k} → ${v}`).join('; ')
                      : String(q.correctAnswer)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* Excluded Questions Tab */
        <div className="space-y-4">
          <div className="text-sm text-[#77746E] dark:text-slate-400 p-4 rounded-2xl bg-[#EEECE6]/60 dark:bg-slate-800/60 border border-[#E4E1DB] dark:border-slate-700">
            В данный список включены задания из исходных документов, которые не могут быть добавлены в рабочий банк тестирования ввиду отсутствия подтверждённого эталона ответа по жёлтой подсветке во втором документе либо повреждения исходного форматирования (п. 3, 4, 6, 7 ТЗ).
          </div>

          {/* Excluded Questions from Doc 1/2 */}
          <div className="space-y-3">
            <h2 className="text-base font-bold text-[#353535] dark:text-slate-100">
              Исключённые тестовые задания ({allExcluded.length})
            </h2>

            {allExcluded.length === 0 ? (
              <div className="p-4 rounded-xl bg-[#FCFBF8] dark:bg-slate-900 border border-[#E4E1DB] dark:border-slate-800 text-sm text-[#77746E] dark:text-slate-400">
                Все тестовые задания успешно подтверждены эталонами из документов и активны в банке. Исключённых тестовых заданий нет.
              </div>
            ) : (
              allExcluded.map((eq) => (
                <div
                  key={eq.id}
                  className="p-5 rounded-2xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/20 dark:bg-rose-950/10 space-y-2"
                >
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-rose-600 dark:text-rose-400">
                        {eq.id}
                      </span>
                      <Badge variant="danger" size="sm">
                        Блок {eq.blockId}: {eq.blockName}
                      </Badge>
                      <span className="text-[#9E9B94] dark:text-slate-500">Вопрос № {eq.sourceNumber}</span>
                    </div>
                    <Badge variant="neutral" size="sm">
                      Статус: Исключён
                    </Badge>
                  </div>

                  <p className="text-sm font-semibold text-[#353535] dark:text-slate-100">
                    {eq.questionText}
                  </p>

                  <div className="text-xs p-3 rounded-xl bg-[#FCFBF8] dark:bg-slate-900 border border-rose-200 dark:border-rose-800/60 text-[#4D4943] dark:text-slate-300">
                    <span className="font-semibold text-rose-600 dark:text-rose-400 block mb-0.5">
                      Причина исключения:
                    </span>
                    <span>{eq.excludeReason}</span>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Section: 62 Oral Recipes */}
          <div className="p-5 rounded-2xl border border-[#E4E1DB] dark:border-slate-800 bg-[#FCFBF8] dark:bg-slate-900 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#353535] dark:text-slate-100 flex items-center gap-2">
                <span>Устные рецептурные задания (Блок 4)</span>
                <Badge variant="neutral" size="sm">62 задания</Badge>
              </h2>
              <Badge variant="warning" size="sm">Не входят в тест</Badge>
            </div>
            <p className="text-xs md:text-sm text-[#77746E] dark:text-slate-400 leading-relaxed">
              В исходном документе 1 (стр. 20–22, абзацы #0770–#0895) содержатся 62 задания на выписывание рецептов на латинском языке (напр., «Выписать 20,0 1% ихтиоловой мази», «Выписать 10 порошков анальгина по 0,5» и др.). Во втором документе с эталонами ответов данные задания не имеют эталонной жёлтой подсветки и предназначены для устного/письменного ответа преподавателю. В соответствии с п. 3 и 4 ТЗ, они задокументированы, но не включены в банк автоматизированного тестирования.
            </p>
          </div>

          {/* Section: 2 Graphic Tasks with Images */}
          <div className="p-5 rounded-2xl border border-[#E4E1DB] dark:border-slate-800 bg-[#FCFBF8] dark:bg-slate-900 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#353535] dark:text-slate-100 flex items-center gap-2">
                <span>Графические задания (Блок 2)</span>
                <Badge variant="neutral" size="sm">2 задания • 10 иллюстраций</Badge>
              </h2>
              <Badge variant="warning" size="sm">Не входят в тест</Badge>
            </div>
            <p className="text-xs md:text-sm text-[#77746E] dark:text-slate-400 leading-relaxed">
              В документе 1 (стр. 17, абзацы #0653–#0657) представлены анатомические схемы строения черепа и органов человека. В документе 2 ключи с жёлтой подсветкой для сопоставления этих изображений отсутствуют. Все исходные иллюстрации бережно извлечены, сохранены в структуре проекта (`/public/images/anatomy/`) и подготовлены для подключения в будущем при предоставлении ключей.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 pt-2">
              {[
                { file: 'image1.png', label: 'Череп (нижняя челюсть)' },
                { file: 'image2.jpg', label: 'Селезёнка' },
                { file: 'image3.jpeg', label: 'Кости и суставы' },
                { file: 'image4.jpg', label: 'Мышцы' },
                { file: 'image5.jpg', label: 'Органы' },
                { file: 'image6.jpg', label: 'Позвоночник' },
                { file: 'image7.jpeg', label: 'Анатомия' },
                { file: 'image8.jpg', label: 'Скелет' },
                { file: 'image9.jpg', label: 'Череп (профиль)' },
                { file: 'image10.jpg', label: 'Череп (фас)' }
              ].map((img, i) => (
                <div key={i} className="p-2 rounded-xl bg-[#EEECE6]/50 dark:bg-slate-800/50 border border-[#E4E1DB] dark:border-slate-700/60 text-center space-y-1.5">
                  <div className="h-24 flex items-center justify-center overflow-hidden rounded-lg bg-[#FCFBF8] dark:bg-slate-900">
                    <img
                      src={resolveAssetUrl(`/images/anatomy/${img.file}`)}
                      alt={img.label}
                      className="max-h-24 w-auto object-contain"
                      loading="lazy"
                    />
                  </div>
                  <div className="text-[11px] font-medium text-[#4D4943] dark:text-slate-300 truncate" title={img.label}>
                    {img.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
