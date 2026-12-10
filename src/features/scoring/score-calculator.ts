import { TestSession, TestResult, BlockResult, ExamGrade } from '../../types/test';
import { validateAnswer } from '../validation/answer-validator';

/**
 * Maps point total to the official exam grade scale:
 * 35–40: «отлично»
 * 25–34: «хорошо»
 * 15–24: «удовлетворительно»
 * 0–14: «ниже порога удовлетворительной оценки»
 */
export function calculateExamGrade(earnedPoints: number): {
  grade: ExamGrade;
  label: string;
} {
  if (earnedPoints >= 35) {
    return { grade: 'excellent', label: 'Отлично' };
  } else if (earnedPoints >= 25) {
    return { grade: 'good', label: 'Хорошо' };
  } else if (earnedPoints >= 15) {
    return { grade: 'satisfactory', label: 'Удовлетворительно' };
  } else {
    return { grade: 'unsatisfactory', label: 'Ниже порога удовлетворительной оценки' };
  }
}

/**
 * Calculates complete test results from a completed session.
 */
export function calculateTestResult(session: TestSession): TestResult {
  const questions = session.questions;
  const answers = session.answers;
  const totalQuestions = questions.length;

  let answeredQuestions = 0;
  let correctAnswers = 0;
  let incorrectAnswers = 0;
  let skippedQuestions = 0;
  let earnedPoints = 0;
  let maxPoints = 0;

  // Track per block
  const blockMap = new Map<number, {
    name: string;
    total: number;
    answered: number;
    correct: number;
    incorrect: number;
    skipped: number;
    earned: number;
    max: number;
  }>();

  for (const q of questions) {
    maxPoints += q.points;
    const bId = q.blockId;
    if (!blockMap.has(bId)) {
      blockMap.set(bId, {
        name: q.blockName,
        total: 0,
        answered: 0,
        correct: 0,
        incorrect: 0,
        skipped: 0,
        earned: 0,
        max: 0
      });
    }
    const bData = blockMap.get(bId)!;
    bData.total += 1;
    bData.max += q.points;

    const userAns = answers[q.id];
    if (userAns && userAns.isAnswered && userAns.answer !== null && userAns.answer !== undefined) {
      answeredQuestions += 1;
      bData.answered += 1;

      const validation = validateAnswer(q, userAns.answer);
      userAns.isCorrect = validation.isCorrect;
      userAns.earnedPoints = validation.earnedPoints;

      if (validation.isCorrect) {
        correctAnswers += 1;
        bData.correct += 1;
        earnedPoints += validation.earnedPoints;
        bData.earned += validation.earnedPoints;
      } else {
        incorrectAnswers += 1;
        bData.incorrect += 1;
      }
    } else {
      skippedQuestions += 1;
      bData.skipped += 1;
      if (userAns) {
        userAns.isCorrect = false;
        userAns.earnedPoints = 0;
      }
    }
  }

  const percentage = maxPoints > 0 ? Math.round((earnedPoints / maxPoints) * 100) : 0;

  const blockResults: BlockResult[] = Array.from(blockMap.entries()).map(([blockId, b]) => ({
    blockId,
    blockName: b.name,
    totalQuestions: b.total,
    answeredQuestions: b.answered,
    correctAnswers: b.correct,
    incorrectAnswers: b.incorrect,
    skippedQuestions: b.skipped,
    earnedPoints: b.earned,
    maxPoints: b.max,
    percentage: b.max > 0 ? Math.round((b.earned / b.max) * 100) : 0
  }));

  const timeSpentSeconds = Math.max(
    0,
    Math.round(((session.finishTime || Date.now()) - session.startTime) / 1000)
  );

  let examGradeInfo: { grade: ExamGrade; label: string } | undefined;
  if (session.mode === 'exam') {
    examGradeInfo = calculateExamGrade(earnedPoints);
  }

  return {
    sessionId: session.id,
    mode: session.mode,
    totalQuestions,
    answeredQuestions,
    correctAnswers,
    incorrectAnswers,
    skippedQuestions,
    earnedPoints,
    maxPoints,
    percentage,
    blockResults,
    timeSpentSeconds,
    examGrade: examGradeInfo?.grade,
    examGradeLabel: examGradeInfo?.label,
    completedAt: session.finishTime || Date.now()
  };
}
