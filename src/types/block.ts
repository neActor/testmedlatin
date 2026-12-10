import { QuestionType } from './question';

export interface BlockInfo {
  id: number;
  title: string;
  description: string;
  questionCount: number;
  totalPoints: number;
  supportedTypes: QuestionType[];
}

export type BlockId = 1 | 2 | 3 | 4 | 5 | 6;
