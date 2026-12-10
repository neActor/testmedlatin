import { Question, QuestionType } from '../../types/question';
import { TestMode, TestSession } from '../../types/test';
import { questionRepository } from '../questions/question-repository';
import { generateExamVariant } from '../exam/exam-generator';

export interface TestBuilderOptions {
  mode: TestMode;
  blockId?: number;
  questionType?: QuestionType;
  customQuestions?: Question[];
}

/**
 * TestBuilder orchestrates the assembly of question sequences for each mode.
 */
export function buildTestSession(options: TestBuilderOptions): TestSession {
  const { mode, blockId, questionType, customQuestions } = options;
  const now = Date.now();
  const sessionId = `session_${mode}_${now}_${Math.random().toString(36).substring(2, 7)}`;

  let questions: Question[] = [];
  let timeLimitSeconds: number | undefined;

  switch (mode) {
    case 'all':
      // Sequential run through all 197 questions in canonical block order
      questions = questionRepository.getAllActiveQuestions();
      break;

    case 'by_block':
      if (!blockId) {
        throw new Error('Block ID must be specified for "by_block" mode');
      }
      questions = questionRepository.getQuestionsByBlock(blockId);
      break;

    case 'by_type':
      if (!questionType) {
        throw new Error('Question type must be specified for "by_type" mode');
      }
      questions = questionRepository.getQuestionsByType(questionType);
      break;

    case 'marathon':
      // Complete marathon of all 197 questions on time (90 minutes)
      questions = questionRepository.getAllActiveQuestions();
      timeLimitSeconds = 90 * 60; // 90 minutes = 5400 seconds
      break;

    case 'mistakes':
      // Targeted re-testing on questions answered incorrectly or skipped
      questions = customQuestions && customQuestions.length > 0
        ? customQuestions
        : questionRepository.getAllActiveQuestions();
      break;

    case 'exam': {
      const examData = generateExamVariant();
      questions = examData.questions;
      timeLimitSeconds = 30 * 60; // 30 minutes
      break;
    }

    default:
      questions = questionRepository.getAllActiveQuestions();
  }

  return {
    id: sessionId,
    mode,
    blockId,
    questionType,
    questions,
    currentQuestionIndex: 0,
    answers: {},
    startTime: now,
    lastActiveTime: now,
    timeLimitSeconds,
    isFinished: false
  };
}
