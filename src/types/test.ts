import { Question, QuestionType } from './question';

export type TestMode = 'all' | 'by_block' | 'by_type' | 'exam' | 'marathon' | 'mistakes';

export interface UserAnswer {
  questionId: string;
  answer: string | string[] | Record<string, string> | null;
  isAnswered: boolean;
  isCorrect?: boolean;
  earnedPoints?: number;
  answeredAt?: number;
}

export interface TestSession {
  id: string;
  mode: TestMode;
  blockId?: number;
  questionType?: QuestionType;
  questions: Question[];
  currentQuestionIndex: number;
  answers: Record<string, UserAnswer>;
  startTime: number;
  lastActiveTime: number;
  timeLimitSeconds?: number;
  isFinished: boolean;
  finishTime?: number;
}

export interface BlockResult {
  blockId: number;
  blockName: string;
  totalQuestions: number;
  answeredQuestions: number;
  correctAnswers: number;
  incorrectAnswers: number;
  skippedQuestions: number;
  earnedPoints: number;
  maxPoints: number;
  percentage: number;
}

export type ExamGrade = 'excellent' | 'good' | 'satisfactory' | 'unsatisfactory';

export interface TestResult {
  sessionId: string;
  mode: TestMode;
  totalQuestions: number;
  answeredQuestions: number;
  correctAnswers: number;
  incorrectAnswers: number;
  skippedQuestions: number;
  earnedPoints: number;
  maxPoints: number;
  percentage: number;
  blockResults: BlockResult[];
  timeSpentSeconds: number;
  examGrade?: ExamGrade;
  examGradeLabel?: string;
  completedAt: number;
}
