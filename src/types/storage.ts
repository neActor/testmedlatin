import { TestSession, TestResult } from './test';

export interface BlockStats {
  blockId: number;
  blockName: string;
  totalAttempts: number;
  totalQuestionsAnswered: number;
  correctAnswers: number;
  percentage: number;
}

export interface OverallStatistics {
  testsCompleted: number;
  totalQuestionsAnswered: number;
  totalCorrectAnswers: number;
  overallPercentage: number;
  blockStats: Record<number, BlockStats>;
  recentResults: TestResult[];
  lastUpdated: number;
}

export interface StoredAppState {
  activeSession: TestSession | null;
  statistics: OverallStatistics;
  theme: 'light' | 'dark';
}
