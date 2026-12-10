import { OverallStatistics, BlockStats } from '../../types/storage';
import { TestResult } from '../../types/test';

/**
 * Initializes empty statistics state.
 */
export function createEmptyStatistics(): OverallStatistics {
  const blockStats: Record<number, BlockStats> = {
    1: { blockId: 1, blockName: 'Клиническая терминология', totalAttempts: 0, totalQuestionsAnswered: 0, correctAnswers: 0, percentage: 0 },
    2: { blockId: 2, blockName: 'Анатомические термины', totalAttempts: 0, totalQuestionsAnswered: 0, correctAnswers: 0, percentage: 0 },
    3: { blockId: 3, blockName: 'Фармацевтическая лексика', totalAttempts: 0, totalQuestionsAnswered: 0, correctAnswers: 0, percentage: 0 },
    4: { blockId: 4, blockName: 'Структура рецепта и требования к оформлению записи', totalAttempts: 0, totalQuestionsAnswered: 0, correctAnswers: 0, percentage: 0 },
    5: { blockId: 5, blockName: 'Грамматика', totalAttempts: 0, totalQuestionsAnswered: 0, correctAnswers: 0, percentage: 0 },
    6: { blockId: 6, blockName: 'Фонетика. Правила чтения. Ударение.', totalAttempts: 0, totalQuestionsAnswered: 0, correctAnswers: 0, percentage: 0 }
  };

  return {
    testsCompleted: 0,
    totalQuestionsAnswered: 0,
    totalCorrectAnswers: 0,
    overallPercentage: 0,
    blockStats,
    recentResults: [],
    lastUpdated: Date.now()
  };
}

/**
 * Aggregates a new TestResult into overall statistics.
 */
export function recordTestResult(currentStats: OverallStatistics, result: TestResult): OverallStatistics {
  const next: OverallStatistics = {
    ...currentStats,
    testsCompleted: currentStats.testsCompleted + 1,
    totalQuestionsAnswered: currentStats.totalQuestionsAnswered + result.answeredQuestions,
    totalCorrectAnswers: currentStats.totalCorrectAnswers + result.correctAnswers,
    recentResults: [result, ...currentStats.recentResults.slice(0, 19)], // Keep up to 20 recent results
    lastUpdated: Date.now()
  };

  next.overallPercentage =
    next.totalQuestionsAnswered > 0
      ? Math.round((next.totalCorrectAnswers / next.totalQuestionsAnswered) * 100)
      : 0;

  // Update block stats
  for (const bRes of result.blockResults) {
    const existing = next.blockStats[bRes.blockId] || {
      blockId: bRes.blockId,
      blockName: bRes.blockName,
      totalAttempts: 0,
      totalQuestionsAnswered: 0,
      correctAnswers: 0,
      percentage: 0
    };

    const totalAnswered = existing.totalQuestionsAnswered + bRes.answeredQuestions;
    const correct = existing.correctAnswers + bRes.correctAnswers;

    next.blockStats[bRes.blockId] = {
      ...existing,
      totalAttempts: existing.totalAttempts + 1,
      totalQuestionsAnswered: totalAnswered,
      correctAnswers: correct,
      percentage: totalAnswered > 0 ? Math.round((correct / totalAnswered) * 100) : 0
    };
  }

  return next;
}
