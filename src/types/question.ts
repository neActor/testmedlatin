/**
 * All supported question types across the Latin Medical Exam platform.
 */
export type QuestionType =
  | 'single_choice'
  | 'multiple_choice'
  | 'matching'
  | 'short_answer'
  | 'word_order'
  | 'fill_blanks'
  | 'image_matching';

/**
 * Validation settings for grading user inputs.
 */
export interface ValidationSettings {
  trimWhitespace?: boolean;
  caseSensitive?: boolean;
  ignorePunctuation?: boolean;
  allowPartialCredit?: boolean;
}

/**
 * Base option structure for choice-based questions.
 */
export interface OptionItem {
  id: string;
  label?: string; // e.g. "a)", "b)", "1)"
  text: string;
}

/**
 * Matching pair item for column matching questions.
 */
export interface MatchingItem {
  id: string;
  text: string;
  image?: string;
}

/**
 * Matching pair definition.
 */
export interface MatchingPairStructure {
  left: MatchingItem[];
  right: MatchingItem[];
}

/**
 * Blank segment for fill_blanks questions.
 */
export interface BlankSegment {
  id: string;
  prefixText?: string;
  suffixText?: string;
  correctValue: string;
  acceptableValues?: string[];
}

/**
 * Base Question Interface.
 */
export interface BaseQuestion {
  id: string;
  sourceNumber: string;
  blockId: number; // 1 | 2 | 3 | 4 | 5 | 6
  blockName: string;
  type: QuestionType;
  questionText: string;
  points: number;
  image: string | null;
  validationSettings: ValidationSettings;
  isActive: boolean;
  excludeReason?: string | null;
  notes?: string;
}

/**
 * Single Choice Question (1 correct option).
 */
export interface SingleChoiceQuestion extends BaseQuestion {
  type: 'single_choice';
  options: OptionItem[];
  correctAnswer: string; // The exact text or option ID of the correct choice
}

/**
 * Multiple Choice Question (1 or more correct options).
 */
export interface MultipleChoiceQuestion extends BaseQuestion {
  type: 'multiple_choice';
  options: OptionItem[];
  correctAnswer: string[]; // Array of correct option texts or IDs
}

/**
 * Matching Question (pairs left items with right items).
 */
export interface MatchingQuestion extends BaseQuestion {
  type: 'matching';
  options: OptionItem[];
  matchingPairs?: MatchingPairStructure;
  correctAnswer: Record<string, string>; // leftId -> rightId mapping
}

/**
 * Short Answer Question (user types a word or phrase).
 */
export interface ShortAnswerQuestion extends BaseQuestion {
  type: 'short_answer';
  options: OptionItem[];
  correctAnswer: string;
  acceptableAnswers?: string[];
}

/**
 * Word Order Question (user arranges word chips in sequence).
 */
export interface WordOrderQuestion extends BaseQuestion {
  type: 'word_order';
  options: OptionItem[]; // Word chips to drag or click
  correctAnswer: string[]; // Words in target correct order
}

/**
 * Fill Blanks Question (user fills text in slots inside sentences).
 */
export interface FillBlanksQuestion extends BaseQuestion {
  type: 'fill_blanks';
  options: OptionItem[];
  segments?: BlankSegment[];
  correctAnswer: string[];
}

/**
 * Image Matching Question (match terms or choose answer based on anatomical image).
 */
export interface ImageMatchingQuestion extends BaseQuestion {
  type: 'image_matching';
  options: OptionItem[];
  image: string; // Path to image file in public directory
  correctAnswer: string | Record<string, string>;
}

/**
 * Discriminated union of all supported question types.
 */
export type Question =
  | SingleChoiceQuestion
  | MultipleChoiceQuestion
  | MatchingQuestion
  | ShortAnswerQuestion
  | WordOrderQuestion
  | FillBlanksQuestion
  | ImageMatchingQuestion;
