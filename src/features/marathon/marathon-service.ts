import { Question } from '../../types/question';
import { questionRepository } from '../questions/question-repository';
import { validateAnswer } from '../validation/answer-validator';

export interface MarathonProgress {
  totalQuestions: number;
  currentIndex: number;
  currentBlockId: number;
  currentBlockName: string;
  answeredCount: number;
  correctCount: number;
  incorrectCount: number;
}

/**
 * MarathonService manages the sequential end-to-end traversal of the entire question bank.
 */
export class MarathonService {
  public getAllMarathonQuestions(): Question[] {
    return questionRepository.getAllActiveQuestions();
  }

  public getMarathonProgress(
    questions: Question[],
    currentIndex: number,
    answers: Record<string, { isAnswered: boolean; answer?: unknown; isCorrect?: boolean }>
  ): MarathonProgress {
    const currentQ = questions[currentIndex] || questions[0];
    const answeredKeys = Object.keys(answers).filter((k) => answers[k]?.isAnswered);
    const correctCount = answeredKeys.filter((k) => {
      const a = answers[k];
      if (typeof a?.isCorrect === 'boolean') return a.isCorrect;
      const q = questions.find((item) => item.id === k);
      if (q && a && a.answer !== null && a.answer !== undefined) {
        return validateAnswer(q, a.answer).isCorrect;
      }
      return false;
    }).length;
    const incorrectCount = answeredKeys.length - correctCount;

    return {
      totalQuestions: questions.length,
      currentIndex,
      currentBlockId: currentQ?.blockId || 1,
      currentBlockName: currentQ?.blockName || '',
      answeredCount: answeredKeys.length,
      correctCount,
      incorrectCount
    };
  }
}

export const marathonService = new MarathonService();
