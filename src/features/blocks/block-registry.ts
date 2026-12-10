import blocksData from '../../data/blocks.json';
import { BlockInfo } from '../../types/block';
import { questionRepository } from '../questions/question-repository';

/**
 * BlockRegistry manages the 6 thematic blocks of medical Latin.
 * Pre-computes block question counts and points for instant O(1) reads.
 */
class BlockRegistry {
  private readonly blocks: BlockInfo[];
  private readonly blockMap: Map<number, BlockInfo>;
  private readonly countMap: Map<number, number>;
  private readonly pointsMap: Map<number, number>;

  constructor() {
    this.blocks = blocksData as unknown as BlockInfo[];
    this.blockMap = new Map<number, BlockInfo>();
    this.countMap = new Map<number, number>();
    this.pointsMap = new Map<number, number>();

    for (const b of this.blocks) {
      this.blockMap.set(b.id, b);
      const questions = questionRepository.getQuestionsByBlock(b.id);
      this.countMap.set(b.id, questions.length);
      this.pointsMap.set(b.id, questions.reduce((sum, q) => sum + q.points, 0));
    }
  }

  public getAllBlocks(): BlockInfo[] {
    return this.blocks;
  }

  public getBlockById(id: number): BlockInfo | undefined {
    return this.blockMap.get(id);
  }

  public getQuestionCountForBlock(id: number): number {
    return this.countMap.get(id) ?? 0;
  }

  public getTotalPointsForBlock(id: number): number {
    return this.pointsMap.get(id) ?? 0;
  }
}

export const blockRegistry = new BlockRegistry();
