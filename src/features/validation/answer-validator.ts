import { Question, ValidationSettings } from '../../types/question';

export interface ValidationResult {
  isCorrect: boolean;
  earnedPoints: number;
  maxPoints: number;
  normalizedUserAnswer: unknown;
  normalizedCorrectAnswer: unknown;
}

const INVISIBLE_CHARS_REGEX = /[\u200B-\u200D\uFEFF\u00AD]/g;
const SPECIAL_SPACES_REGEX = /[\u00A0\u1680\u2000-\u200A\u202F\u205F\u3000]/g;
const MULTI_SPACE_REGEX = /\s+/g;
const PUNCTUATION_REGEX = /[.,\/#!$%\^&\*;:{}=\-_`~()«»""'']/g;
const HOMOGLYPH_REGEX = /[асеорхуіАСЕОРХУІ]/g;

const HOMOGLYPH_MAP: Record<string, string> = {
  'а': 'a', 'с': 'c', 'е': 'e', 'о': 'o', 'р': 'p', 'х': 'x', 'у': 'y', 'і': 'i',
  'А': 'a', 'С': 'c', 'Е': 'e', 'О': 'o', 'Р': 'p', 'Х': 'x', 'У': 'y', 'І': 'i'
};

/**
 * Normalizes text based on validation settings.
 */
export function normalizeString(str: string, settings?: ValidationSettings): string {
  if (typeof str !== 'string') return '';

  let val = str;

  // 1. Strip invisible/zero-width characters and normalize special spaces
  val = val
    .replace(INVISIBLE_CHARS_REGEX, '')
    .replace(SPECIAL_SPACES_REGEX, ' ');

  // 2. Whitespace trimming & collapse
  if (settings?.trimWhitespace !== false) {
    val = val.trim().replace(MULTI_SPACE_REGEX, ' ');
  }

  // 3. Case normalization
  if (!settings?.caseSensitive) {
    val = val.toLowerCase();
  }

  // 4. Punctuation removal if requested
  if (settings?.ignorePunctuation) {
    val = val.replace(PUNCTUATION_REGEX, '');
  }

  return val;
}

/**
 * Normalizes Cyrillic lookalikes in Latin terms to prevent keyboard-layout mismatches.
 */
export function normalizeHomoglyphs(str: string): string {
  return str.replace(HOMOGLYPH_REGEX, (char) => HOMOGLYPH_MAP[char] || char);
}

/**
 * Validates a user answer against question specifications.
 */
export function validateAnswer(question: Question, userAnswer: unknown): ValidationResult {
  const maxPoints = question.points;
  const settings = question.validationSettings;

  if (userAnswer === null || userAnswer === undefined) {
    return {
      isCorrect: false,
      earnedPoints: 0,
      maxPoints,
      normalizedUserAnswer: null,
      normalizedCorrectAnswer: question.correctAnswer
    };
  }

  switch (question.type) {
    case 'single_choice': {
      if (typeof userAnswer !== 'string') {
        return { isCorrect: false, earnedPoints: 0, maxPoints, normalizedUserAnswer: userAnswer, normalizedCorrectAnswer: question.correctAnswer };
      }
      const rawUserTrim = userAnswer.trim();
      const rawCorrectTrim = String(question.correctAnswer).trim();

      // Check 1: Direct trimmed match
      if (rawUserTrim === rawCorrectTrim) {
        return {
          isCorrect: true,
          earnedPoints: maxPoints,
          maxPoints,
          normalizedUserAnswer: rawUserTrim,
          normalizedCorrectAnswer: rawCorrectTrim
        };
      }

      // Check 2: Normalized match
      const normUser = normalizeString(userAnswer, settings);
      const normCorrect = normalizeString(String(question.correctAnswer), settings);
      let isCorrect = normUser === normCorrect;

      // Check 3: Homoglyphs match (e.g. accidental Cyrillic letters in Latin term)
      if (!isCorrect) {
        isCorrect = normalizeHomoglyphs(normUser) === normalizeHomoglyphs(normCorrect);
      }

      return {
        isCorrect,
        earnedPoints: isCorrect ? maxPoints : 0,
        maxPoints,
        normalizedUserAnswer: normUser,
        normalizedCorrectAnswer: normCorrect
      };
    }

    case 'multiple_choice': {
      if (!Array.isArray(userAnswer)) {
        return { isCorrect: false, earnedPoints: 0, maxPoints, normalizedUserAnswer: userAnswer, normalizedCorrectAnswer: question.correctAnswer };
      }
      const correctArr = Array.isArray(question.correctAnswer) ? question.correctAnswer : [question.correctAnswer];
      const normUser = userAnswer.map((a) => normalizeString(String(a), settings)).sort();
      const normCorrect = correctArr.map((a) => normalizeString(String(a), settings)).sort();

      const isCorrect =
        normUser.length === normCorrect.length &&
        normUser.every((val, idx) => val === normCorrect[idx]);

      return {
        isCorrect,
        earnedPoints: isCorrect ? maxPoints : 0,
        maxPoints,
        normalizedUserAnswer: normUser,
        normalizedCorrectAnswer: normCorrect
      };
    }

    case 'short_answer': {
      if (typeof userAnswer !== 'string') {
        return { isCorrect: false, earnedPoints: 0, maxPoints, normalizedUserAnswer: userAnswer, normalizedCorrectAnswer: question.correctAnswer };
      }
      const rawUserTrim = userAnswer.trim();
      const rawCorrectTrim = String(question.correctAnswer).trim();

      // Case-insensitive direct comparison
      if (rawUserTrim.toLowerCase() === rawCorrectTrim.toLowerCase()) {
        return {
          isCorrect: true,
          earnedPoints: maxPoints,
          maxPoints,
          normalizedUserAnswer: rawUserTrim,
          normalizedCorrectAnswer: rawCorrectTrim
        };
      }

      const normUser = normalizeString(userAnswer, settings);
      const normCorrect = normalizeString(String(question.correctAnswer), settings);
      let isCorrect = normUser === normCorrect;

      if (!isCorrect) {
        isCorrect = normalizeHomoglyphs(normUser) === normalizeHomoglyphs(normCorrect);
      }

      // Check acceptable alternative answers if present (case-insensitive & homoglyph-normalized)
      if (!isCorrect && question.acceptableAnswers) {
        const lowerNormUser = normUser.toLowerCase();
        const homoNormUser = normalizeHomoglyphs(lowerNormUser);

        isCorrect = question.acceptableAnswers.some((alt) => {
          const normAlt = normalizeString(alt, settings).toLowerCase();
          return normAlt === lowerNormUser || normalizeHomoglyphs(normAlt) === homoNormUser;
        });
      }

      return {
        isCorrect,
        earnedPoints: isCorrect ? maxPoints : 0,
        maxPoints,
        normalizedUserAnswer: normUser,
        normalizedCorrectAnswer: normCorrect
      };
    }

    case 'word_order': {
      if (!Array.isArray(userAnswer)) {
        return { isCorrect: false, earnedPoints: 0, maxPoints, normalizedUserAnswer: userAnswer, normalizedCorrectAnswer: question.correctAnswer };
      }
      const normUser = userAnswer.map((w) => normalizeString(String(w), settings));
      const normCorrect = question.correctAnswer.map((w) => normalizeString(String(w), settings));

      const isCorrect =
        normUser.length === normCorrect.length &&
        normUser.every((word, idx) => word === normCorrect[idx]);

      return {
        isCorrect,
        earnedPoints: isCorrect ? maxPoints : 0,
        maxPoints,
        normalizedUserAnswer: normUser,
        normalizedCorrectAnswer: normCorrect
      };
    }

    case 'matching': {
      if (typeof userAnswer !== 'object' || userAnswer === null) {
        return { isCorrect: false, earnedPoints: 0, maxPoints, normalizedUserAnswer: userAnswer, normalizedCorrectAnswer: question.correctAnswer };
      }
      const userMap = userAnswer as Record<string, string>;
      const correctMap = question.correctAnswer;
      const keys = Object.keys(correctMap);

      if (keys.length === 0 || Object.keys(userMap).length === 0) {
        return { isCorrect: false, earnedPoints: 0, maxPoints, normalizedUserAnswer: userMap, normalizedCorrectAnswer: correctMap };
      }

      // Build lookup tables if matchingPairs are present
      const leftLookup: Record<string, string> = {};
      const rightLookup: Record<string, string> = {};
      if (question.matchingPairs) {
        question.matchingPairs.left.forEach((l) => {
          leftLookup[l.id] = l.text;
          leftLookup[l.text] = l.id;
        });
        question.matchingPairs.right.forEach((r) => {
          rightLookup[r.id] = r.text;
          rightLookup[r.text] = r.id;
        });
      }

      const isCorrect = keys.every((key) => {
        const altKey = leftLookup[key];
        const userVal = userMap[key] ?? (altKey ? userMap[altKey] : undefined);
        if (userVal === undefined) return false;

        const correctVal = correctMap[key];
        const altCorrectVal = rightLookup[correctVal];

        const nu = normalizeString(userVal, settings);
        const nc = normalizeString(correctVal, settings);
        const nAltC = altCorrectVal ? normalizeString(altCorrectVal, settings) : '';

        return nu === nc || (nAltC !== '' && nu === nAltC);
      });

      return {
        isCorrect,
        earnedPoints: isCorrect ? maxPoints : 0,
        maxPoints,
        normalizedUserAnswer: userMap,
        normalizedCorrectAnswer: correctMap
      };
    }

    case 'fill_blanks': {
      if (!Array.isArray(userAnswer)) {
        return { isCorrect: false, earnedPoints: 0, maxPoints, normalizedUserAnswer: userAnswer, normalizedCorrectAnswer: question.correctAnswer };
      }
      const normUser = userAnswer.map((b) => normalizeString(String(b), settings));
      const normCorrect = question.correctAnswer.map((b) => normalizeString(String(b), settings));

      const isCorrect =
        normUser.length === normCorrect.length &&
        normUser.every((val, idx) => val === normCorrect[idx]);

      return {
        isCorrect,
        earnedPoints: isCorrect ? maxPoints : 0,
        maxPoints,
        normalizedUserAnswer: normUser,
        normalizedCorrectAnswer: normCorrect
      };
    }

    case 'image_matching': {
      if (typeof question.correctAnswer === 'string') {
        const normUser = normalizeString(String(userAnswer), settings);
        const normCorrect = normalizeString(question.correctAnswer, settings);
        const isCorrect = normUser === normCorrect;
        return {
          isCorrect,
          earnedPoints: isCorrect ? maxPoints : 0,
          maxPoints,
          normalizedUserAnswer: normUser,
          normalizedCorrectAnswer: normCorrect
        };
      } else {
        const userMap = (userAnswer as Record<string, string>) || {};
        const correctMap = question.correctAnswer;
        const keys = Object.keys(correctMap);
        const isCorrect =
          keys.length > 0 &&
          keys.every(
            (k) =>
              normalizeString(userMap[k] || '', settings) ===
              normalizeString(correctMap[k] || '', settings)
          );
        return {
          isCorrect,
          earnedPoints: isCorrect ? maxPoints : 0,
          maxPoints,
          normalizedUserAnswer: userMap,
          normalizedCorrectAnswer: correctMap
        };
      }
    }

    default: {
      const qAny = question as { correctAnswer?: unknown };
      return {
        isCorrect: false,
        earnedPoints: 0,
        maxPoints,
        normalizedUserAnswer: userAnswer,
        normalizedCorrectAnswer: qAny.correctAnswer
      };
    }
  }
}
