import questionsData from '../../data/questions.json';
import excludedQuestionsData from '../../data/excluded_questions.json';
import { Question, QuestionType } from '../../types/question';

/**
 * QuestionRepository provides an abstraction layer over question data with O(1) indexed lookups.
 * Pre-indexes questions by ID, Block, and Type on initialization for optimal runtime performance.
 */
class QuestionRepository {
  private readonly activeQuestions: Question[];
  private readonly excludedQuestions: Question[];
  private readonly idMap: Map<string, Question>;
  private readonly blockMap: Map<number, Question[]>;
  private readonly typeMap: Map<QuestionType, Question[]>;
  private readonly availableTypes: QuestionType[];
  private readonly activeCount: number;

  constructor() {
    this.activeQuestions = questionsData as unknown as Question[];
    this.excludedQuestions = excludedQuestionsData as unknown as Question[];
    this.activeCount = this.activeQuestions.length;

    this.idMap = new Map<string, Question>();
    this.blockMap = new Map<number, Question[]>();
    this.typeMap = new Map<QuestionType, Question[]>();
    const typesSet = new Set<QuestionType>();

    for (const q of this.activeQuestions) {
      this.idMap.set(q.id, q);

      let bList = this.blockMap.get(q.blockId);
      if (!bList) {
        bList = [];
        this.blockMap.set(q.blockId, bList);
      }
      bList.push(q);

      let tList = this.typeMap.get(q.type);
      if (!tList) {
        tList = [];
        this.typeMap.set(q.type, tList);
      }
      tList.push(q);

      typesSet.add(q.type);
    }

    this.availableTypes = Array.from(typesSet);
  }

  /**
   * Get all active questions verified with confirmed answers.
   */
  public getAllActiveQuestions(): Question[] {
    return [...this.activeQuestions];
  }

  /**
   * Get total count of active questions (O(1)).
   */
  public getActiveCount(): number {
    return this.activeCount;
  }

  /**
   * Get question by unique ID (O(1) lookup).
   */
  public getQuestionById(id: string): Question | undefined {
    return this.idMap.get(id);
  }

  /**
   * Get questions for a specific block (O(1) lookup).
   */
  public getQuestionsByBlock(blockId: number): Question[] {
    const list = this.blockMap.get(blockId);
    return list ? [...list] : [];
  }

  /**
   * Get questions by task type (O(1) lookup).
   */
  public getQuestionsByType(type: QuestionType): Question[] {
    const list = this.typeMap.get(type);
    return list ? [...list] : [];
  }

  /**
   * Get all available question types in the active bank (pre-computed).
   */
  public getAvailableTypes(): QuestionType[] {
    return this.availableTypes;
  }

  /**
   * Get excluded questions for audit or admin panel.
   */
  public getExcludedQuestions(): Question[] {
    return this.excludedQuestions;
  }
}

export const questionRepository = new QuestionRepository();
