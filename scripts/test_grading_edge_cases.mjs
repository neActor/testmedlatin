import fs from 'fs';

console.log("============================================================");
console.log("   DETAILED EDGE-CASE TESTING FOR ALL QUESTION TYPES");
console.log("============================================================");

const questions = JSON.parse(fs.readFileSync('src/data/questions.json', 'utf8'));

// Pure JS validator logic mirroring src/features/validation/answer-validator.ts
function normalizeString(str, settings) {
  if (typeof str !== 'string') return '';
  let val = str
    .replace(/[\u200B-\u200D\uFEFF\u00AD]/g, '')
    .replace(/[\u00A0\u1680\u2000-\u200A\u202F\u205F\u3000]/g, ' ');

  if (settings?.trimWhitespace !== false) {
    val = val.trim().replace(/\s+/g, ' ');
  }
  if (!settings?.caseSensitive) {
    val = val.toLowerCase();
  }
  if (settings?.ignorePunctuation) {
    val = val.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()«»""'']/g, '');
  }
  return val;
}

function normalizeHomoglyphs(str) {
  const map = {
    'а': 'a', 'с': 'c', 'е': 'e', 'о': 'o', 'р': 'p', 'х': 'x', 'у': 'y', 'і': 'i',
    'А': 'a', 'С': 'c', 'Е': 'e', 'О': 'o', 'Р': 'p', 'Х': 'x', 'У': 'y', 'І': 'i'
  };
  return str.replace(/[асеорхуіАСЕОРХУІ]/g, (char) => map[char] || char);
}

function validateAnswer(question, userAnswer) {
  const maxPoints = question.points;
  const settings = question.validationSettings;

  if (userAnswer === null || userAnswer === undefined) {
    return { isCorrect: false, earnedPoints: 0 };
  }

  switch (question.type) {
    case 'single_choice': {
      if (typeof userAnswer !== 'string') return { isCorrect: false, earnedPoints: 0 };
      const rawUserTrim = userAnswer.trim();
      const rawCorrectTrim = String(question.correctAnswer).trim();
      if (rawUserTrim === rawCorrectTrim) return { isCorrect: true, earnedPoints: maxPoints };

      const normUser = normalizeString(userAnswer, settings);
      const normCorrect = normalizeString(String(question.correctAnswer), settings);
      let isCorrect = normUser === normCorrect;
      if (!isCorrect) {
        isCorrect = normalizeHomoglyphs(normUser) === normalizeHomoglyphs(normCorrect);
      }
      return { isCorrect, earnedPoints: isCorrect ? maxPoints : 0 };
    }

    case 'multiple_choice': {
      if (!Array.isArray(userAnswer)) return { isCorrect: false, earnedPoints: 0 };
      const correctArr = Array.isArray(question.correctAnswer) ? question.correctAnswer : [question.correctAnswer];
      const normUser = userAnswer.map((a) => normalizeString(String(a), settings)).sort();
      const normCorrect = correctArr.map((a) => normalizeString(String(a), settings)).sort();

      const isCorrect =
        normUser.length === normCorrect.length &&
        normUser.every((val, idx) => val === normCorrect[idx]);

      return { isCorrect, earnedPoints: isCorrect ? maxPoints : 0 };
    }

    case 'short_answer': {
      if (typeof userAnswer !== 'string') return { isCorrect: false, earnedPoints: 0 };
      const rawUserTrim = userAnswer.trim();
      const rawCorrectTrim = String(question.correctAnswer).trim();
      if (rawUserTrim === rawCorrectTrim) return { isCorrect: true, earnedPoints: maxPoints };

      const normUser = normalizeString(userAnswer, settings);
      const normCorrect = normalizeString(String(question.correctAnswer), settings);
      let isCorrect = normUser === normCorrect;
      if (!isCorrect) {
        isCorrect = normalizeHomoglyphs(normUser) === normalizeHomoglyphs(normCorrect);
      }
      if (!isCorrect && question.acceptableAnswers) {
        isCorrect = question.acceptableAnswers.some((alt) => {
          const normAlt = normalizeString(alt, settings);
          return normAlt === normUser || normalizeHomoglyphs(normAlt) === normalizeHomoglyphs(normUser);
        });
      }
      return { isCorrect, earnedPoints: isCorrect ? maxPoints : 0 };
    }

    case 'word_order': {
      if (!Array.isArray(userAnswer)) return { isCorrect: false, earnedPoints: 0 };
      const normUser = userAnswer.map((w) => normalizeString(String(w), settings));
      const normCorrect = question.correctAnswer.map((w) => normalizeString(String(w), settings));
      const isCorrect =
        normUser.length === normCorrect.length &&
        normUser.every((word, idx) => word === normCorrect[idx]);
      return { isCorrect, earnedPoints: isCorrect ? maxPoints : 0 };
    }

    case 'matching': {
      if (typeof userAnswer !== 'object' || Array.isArray(userAnswer) || userAnswer === null) {
        return { isCorrect: false, earnedPoints: 0 };
      }
      const keys = Object.keys(question.correctAnswer);
      if (keys.length === 0 || Object.keys(userAnswer).length === 0) {
        return { isCorrect: false, earnedPoints: 0 };
      }
      const isCorrect = keys.every((key) => {
        const userVal = userAnswer[key];
        if (userVal === undefined) return false;
        const correctVal = question.correctAnswer[key];
        return normalizeString(userVal, settings) === normalizeString(correctVal, settings);
      });
      return { isCorrect, earnedPoints: isCorrect ? maxPoints : 0 };
    }

    default:
      return { isCorrect: false, earnedPoints: 0 };
  }
}

let passed = 0;
let failed = 0;

function check(title, condition) {
  if (condition) {
    console.log(`✅ ${title}`);
    passed++;
  } else {
    console.error(`❌ FAILED: ${title}`);
    failed++;
  }
}

// 1. short_answer: exact match & case insensitivity for Question 99 (b2_q27)
const qMandibula = questions.find(q => q.id === 'b2_q27');
check("short_answer (b2_q27): exact answer 'mandibula' passes", 
  validateAnswer(qMandibula, 'mandibula').isCorrect === true
);
check("short_answer (b2_q27): capitalized 'Mandibula' passes", 
  validateAnswer(qMandibula, 'Mandibula').isCorrect === true
);
check("short_answer (b2_q27): UPPERCASE 'MANDIBULA' passes", 
  validateAnswer(qMandibula, 'MANDIBULA').isCorrect === true
);
check("short_answer (b2_q27): Russian 'нижняя челюсть' fails as answers are strictly in Latin", 
  validateAnswer(qMandibula, 'нижняя челюсть').isCorrect === false
);
check("short_answer (b2_q27): answer with leading/trailing spaces '  mandibula   ' passes", 
  validateAnswer(qMandibula, '  mandibula   ').isCorrect === true
);

// 2. short_answer: Question 100 (b2_q28 Humerus) case insensitivity & strict Latin
const qHumerus = questions.find(q => q.id === 'b2_q28');
check("short_answer (b2_q28): lowercase 'humerus' passes", 
  validateAnswer(qHumerus, 'humerus').isCorrect === true
);
check("short_answer (b2_q28): capitalized 'Humerus' passes", 
  validateAnswer(qHumerus, 'Humerus').isCorrect === true
);
check("short_answer (b2_q28): UPPERCASE 'HUMERUS' passes", 
  validateAnswer(qHumerus, 'HUMERUS').isCorrect === true
);
check("short_answer (b2_q28): Russian 'плечевая кость' fails as answers are strictly in Latin", 
  validateAnswer(qHumerus, 'плечевая кость').isCorrect === false
);

// 3. short_answer: Question 101 (b2_q29 Orbita) case insensitivity & strict Latin
const qOrbita = questions.find(q => q.id === 'b2_q29');
check("short_answer (b2_q29): lowercase 'orbita' passes", 
  validateAnswer(qOrbita, 'orbita').isCorrect === true
);
check("short_answer (b2_q29): capitalized 'Orbita' passes", 
  validateAnswer(qOrbita, 'Orbita').isCorrect === true
);
check("short_answer (b2_q29): UPPERCASE 'ORBITA' passes", 
  validateAnswer(qOrbita, 'ORBITA').isCorrect === true
);
check("short_answer (b2_q29): Russian 'глазница' fails as answers are strictly in Latin", 
  validateAnswer(qOrbita, 'глазница').isCorrect === false
);
const qGutta = questions.find(q => q.id === 'b3_q53');
check("short_answer (b3_q53): '  gutta   aquae   amygdalae  ' with extra internal spaces passes", 
  validateAnswer(qGutta, '  gutta   aquae   amygdalae  ').isCorrect === true
);

// 4. word_order: correct sequence
const qCaput = questions.find(q => q.id === 'b2_q31');
check("word_order (b2_q31): exact sequence ['Caput', 'longum', 'musculi', 'bicipitis', 'brachii'] passes with 2 pts", 
  validateAnswer(qCaput, ['Caput', 'longum', 'musculi', 'bicipitis', 'brachii']).isCorrect === true &&
  validateAnswer(qCaput, ['Caput', 'longum', 'musculi', 'bicipitis', 'brachii']).earnedPoints === 2
);

// 5. word_order: incorrect sequence
check("word_order (b2_q31): incorrect word sequence fails with 0 pts", 
  validateAnswer(qCaput, ['longum', 'Caput', 'musculi', 'bicipitis', 'brachii']).isCorrect === false &&
  validateAnswer(qCaput, ['longum', 'Caput', 'musculi', 'bicipitis', 'brachii']).earnedPoints === 0
);
check("word_order (b2_q31): missing word fails", 
  validateAnswer(qCaput, ['Caput', 'longum', 'musculi', 'bicipitis']).isCorrect === false
);

// 6. matching (b2_q30: Patella, Sternum, Lien): correct matching
const qMatching = questions.find(q => q.id === 'b2_q30');
check("matching (b2_q30): correct pairs {'1':'a', '2':'b', '3':'c'} passes with 2 pts", 
  validateAnswer(qMatching, { '1': 'a', '2': 'b', '3': 'c' }).isCorrect === true &&
  validateAnswer(qMatching, { '1': 'a', '2': 'b', '3': 'c' }).earnedPoints === 2
);

// 7. matching (b2_q30): incorrect matching
check("matching (b2_q30): wrong matching {'1':'b', '2':'a', '3':'c'} fails with 0 pts", 
  validateAnswer(qMatching, { '1': 'b', '2': 'a', '3': 'c' }).isCorrect === false &&
  validateAnswer(qMatching, { '1': 'b', '2': 'a', '3': 'c' }).earnedPoints === 0
);
check("matching (b2_q30): incomplete matching {'1':'a', '2':'b'} fails", 
  validateAnswer(qMatching, { '1': 'a', '2': 'b' }).isCorrect === false
);

// 8. multiple_choice (b2_q24): all 5 correct options chosen
const qInflamm = questions.find(q => q.id === 'b2_q24');
const fiveCorrect = [
  'Tumor — отёк',
  'Rubor — краснота',
  'Calor — повышение температуры',
  'Dolor — боль',
  'Functio laesa — нарушение функции'
];
check("multiple_choice (b2_q24): all 5 correct options passes with 2 pts", 
  validateAnswer(qInflamm, fiveCorrect).isCorrect === true &&
  validateAnswer(qInflamm, fiveCorrect).earnedPoints === 2
);

// 9. multiple_choice (b2_q24): 5 correct options PLUS 1 distractor (Tremor)
const fivePlusExtra = [...fiveCorrect, 'Tremor — дрожание'];
check("multiple_choice (b2_q24): 5 correct plus distractor 'Tremor' fails with 0 pts", 
  validateAnswer(qInflamm, fivePlusExtra).isCorrect === false &&
  validateAnswer(qInflamm, fivePlusExtra).earnedPoints === 0
);

// 10. multiple_choice (b2_q24): only 4 correct options chosen
const fourCorrect = fiveCorrect.slice(0, 4);
check("multiple_choice (b2_q24): 4 correct options (missing 1) fails with 0 pts", 
  validateAnswer(qInflamm, fourCorrect).isCorrect === false &&
  validateAnswer(qInflamm, fourCorrect).earnedPoints === 0
);

// 11. short_answer (b2_q32): Lien (spleen) dedicated question
const qLien = questions.find(q => q.id === 'b2_q32');
check("short_answer (b2_q32): 'Lien' passes with 1 pt", 
  validateAnswer(qLien, 'Lien').isCorrect === true &&
  validateAnswer(qLien, 'Lien').earnedPoints === 1
);
check("short_answer (b2_q32): 'lien' lowercase passes with 1 pt", 
  validateAnswer(qLien, 'lien').isCorrect === true &&
  validateAnswer(qLien, 'lien').earnedPoints === 1
);
check("short_answer (b2_q32): 'селезёнка' russian passes with 1 pt", 
  validateAnswer(qLien, 'селезёнка').isCorrect === true &&
  validateAnswer(qLien, 'селезёнка').earnedPoints === 1
);

// 12. short_answer (b6_q10): cavitas rebus 1
const qCavitas = questions.find(q => q.id === 'b6_q10');
check("short_answer (b6_q10): 'cavitas' passes with 1 pt", 
  validateAnswer(qCavitas, 'cavitas').isCorrect === true &&
  validateAnswer(qCavitas, 'cavitas').earnedPoints === 1
);
check("short_answer (b6_q10): 'полость' russian passes with 1 pt", 
  validateAnswer(qCavitas, 'полость').isCorrect === true &&
  validateAnswer(qCavitas, 'полость').earnedPoints === 1
);

// 13. short_answer (b6_q11): duodenum rebus 2
const qDuodenum = questions.find(q => q.id === 'b6_q11');
check("short_answer (b6_q11): 'duodenum' passes with 1 pt", 
  validateAnswer(qDuodenum, 'duodenum').isCorrect === true &&
  validateAnswer(qDuodenum, 'duodenum').earnedPoints === 1
);
check("short_answer (b6_q11): 'двенадцатиперстная кишка' passes with 1 pt", 
  validateAnswer(qDuodenum, 'двенадцатиперстная кишка').isCorrect === true &&
  validateAnswer(qDuodenum, 'двенадцатиперстная кишка').earnedPoints === 1
);

// 15. Breakdown simulation: verify that correct answers NEVER display as mistakes
console.log("\n--- SIMULATION OF RESULTS BREAKDOWN ---");
const testSession = {
  questions: [qMandibula, qHumerus, qOrbita, qCaput, qMatching, qInflamm, qLien, qCavitas, qDuodenum],
  answers: {
    'b2_q27': { questionId: 'b2_q27', answer: '  mandibula  ', isAnswered: true },
    'b2_q28': { questionId: 'b2_q28', answer: 'Humerus', isAnswered: true },
    'b2_q29': { questionId: 'b2_q29', answer: 'ORBITA', isAnswered: true },
    'b2_q31': { questionId: 'b2_q31', answer: ['Caput', 'longum', 'musculi', 'bicipitis', 'brachii'], isAnswered: true },
    'b2_q30': { questionId: 'b2_q30', answer: { '1': 'a', '2': 'b', '3': 'c' }, isAnswered: true },
    'b2_q24': { questionId: 'b2_q24', answer: fiveCorrect, isAnswered: true },
    'b2_q32': { questionId: 'b2_q32', answer: 'Lien', isAnswered: true },
    'b6_q10': { questionId: 'b6_q10', answer: 'cavitas', isAnswered: true },
    'b6_q11': { questionId: 'b6_q11', answer: 'duodenum', isAnswered: true }
  }
};

let allEvaluatedCorrect = true;
for (const q of testSession.questions) {
  const ans = testSession.answers[q.id];
  const val = validateAnswer(q, ans.answer);
  ans.isCorrect = val.isCorrect;
  ans.earnedPoints = val.earnedPoints;
  if (!val.isCorrect) {
    allEvaluatedCorrect = false;
    console.error(`Question ${q.id} was incorrectly marked as false!`);
  }
}
check("Results breakdown: all correctly answered questions evaluate to isCorrect: true", allEvaluatedCorrect);

// Verify mistake filter logic
const mistakes = testSession.questions.filter(q => !testSession.answers[q.id].isCorrect);
check("Results breakdown: mistake count is exactly 0 for correctly answered questions", mistakes.length === 0);

console.log("\n============================================================");
console.log(`Results: ${passed} passed, ${failed} failed.`);
if (failed > 0) process.exit(1);
