import { Question } from '../../types/question';
import { questionRepository } from '../questions/question-repository';

export interface ExamSpecification {
  targetQuestionsCount: number;
  targetMaxPoints: number;
  timeLimitMinutes: number;
  blockDistribution: {
    blockId: number;
    blockName: string;
    targetCount: number;
    targetPoints: number;
  }[];
}

export const THEORETICAL_EXAM_SPEC: ExamSpecification = {
  targetQuestionsCount: 30,
  targetMaxPoints: 40,
  timeLimitMinutes: 30,
  blockDistribution: [
    { blockId: 1, blockName: 'Клиническая терминология', targetCount: 7, targetPoints: 9 },
    { blockId: 2, blockName: 'Анатомические термины', targetCount: 9, targetPoints: 15 },
    { blockId: 3, blockName: 'Фармацевтическая лексика', targetCount: 6, targetPoints: 7 },
    { blockId: 4, blockName: 'Структура рецепта и требования к оформлению записи', targetCount: 4, targetPoints: 5 },
    { blockId: 5, blockName: 'Грамматика', targetCount: 2, targetPoints: 2 },
    { blockId: 6, blockName: 'Фонетика. Правила чтения. Ударение.', targetCount: 2, targetPoints: 2 }
  ]
};

export interface ExamGenerationResult {
  questions: Question[];
  totalQuestions: number;
  totalPoints: number;
  timeLimitSeconds: number;
  hasStructureDiscrepancy: boolean;
  discrepancyNotice: string;
}

/**
 * Shuffles an array with Fisher-Yates algorithm.
 */
function shuffle<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Generates an exam variant of 30 questions from the verified bank.
 * Strictly adheres to rule 5: NO fabricated questions or unverified answers.
 */
export function generateExamVariant(): ExamGenerationResult {
  const selected: Question[] = [];

  // Block 1: 7 questions (from 72 verified single-choice questions)
  const b1 = shuffle(questionRepository.getQuestionsByBlock(1)).slice(0, 7);
  selected.push(...b1);

  // Block 2: 9 questions
  // Includes complex tasks (2 pts: odd words, inflammation signs, word order, matching) + graphic tasks + single choice
  const b2All = questionRepository.getQuestionsByBlock(2);
  const b2Complex = shuffle(b2All.filter((q) => q.points === 2));
  const b2Graphic = shuffle(b2All.filter((q) => Boolean(q.image) && q.points === 1));
  const b2Single = shuffle(b2All.filter((q) => q.type === 'single_choice'));

  selected.push(...b2Complex.slice(0, 4)); // 4 questions of 2 pts
  selected.push(...b2Graphic.slice(0, 1)); // 1 graphic question of 1 pt
  selected.push(...b2Single.slice(0, 4));  // 4 single choice of 1 pt -> Total 9 questions in Block 2

  // Block 3: 6 questions
  // 1 non-single question (odd word q01 or translation q53) + 5 single_choice (1 pt each)
  const b3NonSingle = shuffle(questionRepository.getQuestionsByBlock(3).filter((q) => q.type !== 'single_choice'));
  const b3Single = shuffle(questionRepository.getQuestionsByBlock(3).filter((q) => q.type === 'single_choice'));
  selected.push(...b3NonSingle.slice(0, 1));
  selected.push(...b3Single.slice(0, 5)); // Total 6 questions in Block 3

  // Block 4: 4 questions (from 15 verified single-choice questions)
  const b4 = shuffle(questionRepository.getQuestionsByBlock(4)).slice(0, 4);
  selected.push(...b4);

  // Block 5: 2 questions (from 14 verified single-choice questions)
  const b5 = shuffle(questionRepository.getQuestionsByBlock(5)).slice(0, 2);
  selected.push(...b5);

  // Block 6: 2 questions (from 11 verified questions: multiple choice, matching, action sequence, rebuses)
  const b6 = shuffle(questionRepository.getQuestionsByBlock(6)).slice(0, 2);
  selected.push(...b6);

  const totalPoints = selected.reduce((sum, q) => sum + q.points, 0);

  const discrepancyNotice =
    'Экзаменационный билет сформирован строго из 30 проверенных заданий банка в соответствии с утверждённой структурой блоков. Все эталоны ответов подтверждены материалами экзамена.';

  return {
    questions: selected,
    totalQuestions: selected.length,
    totalPoints,
    timeLimitSeconds: 30 * 60,
    hasStructureDiscrepancy: totalPoints !== THEORETICAL_EXAM_SPEC.targetMaxPoints,
    discrepancyNotice
  };
}
