import fs from 'fs';
import path from 'path';

console.log("============================================================");
console.log("   TESTING VALIDATION, SCORING & EXAM LOGIC");
console.log("============================================================");

const questions = JSON.parse(fs.readFileSync('src/data/questions.json', 'utf8'));

// Pure JS implementation of validator logic matching src/features/validation/answer-validator.ts
function normalizeString(str, settings) {
  let val = String(str);
  if (settings?.trimWhitespace !== false) {
    val = val.trim().replace(/\s+/g, ' ');
  }
  if (!settings?.caseSensitive) {
    val = val.toLowerCase();
  }
  if (settings?.ignorePunctuation) {
    val = val.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, '');
  }
  return val;
}

function validateAnswer(q, userAns) {
  const maxPoints = q.points;
  const settings = q.validationSettings;
  if (userAns === null || userAns === undefined) {
    return { isCorrect: false, earnedPoints: 0 };
  }
  switch (q.type) {
    case 'single_choice': {
      const normU = normalizeString(userAns, settings);
      const normC = normalizeString(q.correctAnswer, settings);
      const isCorrect = normU === normC;
      return { isCorrect, earnedPoints: isCorrect ? maxPoints : 0 };
    }
    case 'multiple_choice': {
      if (!Array.isArray(userAns)) return { isCorrect: false, earnedPoints: 0 };
      const normU = userAns.map(a => normalizeString(a, settings)).sort();
      const normC = q.correctAnswer.map(a => normalizeString(a, settings)).sort();
      const isCorrect = normU.length === normC.length && normU.every((v, i) => v === normC[i]);
      return { isCorrect, earnedPoints: isCorrect ? maxPoints : 0 };
    }
    case 'short_answer': {
      const normU = normalizeString(userAns, settings);
      const normC = normalizeString(q.correctAnswer, settings);
      let isCorrect = normU === normC;
      if (!isCorrect && q.acceptableAnswers) {
        isCorrect = q.acceptableAnswers.some((alt) => normalizeString(alt, settings) === normU);
      }
      return { isCorrect, earnedPoints: isCorrect ? maxPoints : 0 };
    }
    case 'word_order': {
      if (!Array.isArray(userAns)) return { isCorrect: false, earnedPoints: 0 };
      const normU = userAns.map(a => normalizeString(a, settings));
      const normC = q.correctAnswer.map(a => normalizeString(a, settings));
      const isCorrect = normU.length === normC.length && normU.every((v, i) => v === normC[i]);
      return { isCorrect, earnedPoints: isCorrect ? maxPoints : 0 };
    }
    case 'matching': {
      if (typeof userAns !== 'object' || Array.isArray(userAns) || userAns === null) return { isCorrect: false, earnedPoints: 0 };
      const keys = Object.keys(q.correctAnswer);
      let match = true;
      for (const k of keys) {
        if (String(userAns[k]).trim().toLowerCase() !== String(q.correctAnswer[k]).trim().toLowerCase()) {
          match = false;
          break;
        }
      }
      return { isCorrect: match, earnedPoints: match ? maxPoints : 0 };
    }
    default:
      return { isCorrect: false, earnedPoints: 0 };
  }
}

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    console.log(`✅ ${name}`);
    passed++;
  } catch (err) {
    console.error(`❌ ${name}: ${err.message}`);
    failed++;
  }
}

// 1. Test single choice
test("Single choice: correct answer gets full points", () => {
  const q = questions.find(x => x.type === 'single_choice');
  const res = validateAnswer(q, q.correctAnswer);
  if (!res.isCorrect || res.earnedPoints !== q.points) throw new Error("Validation failed");
});

test("Single choice: b1_q04 'leukaemia' exact answer passes", () => {
  const q4 = questions.find(x => x.id === 'b1_q04');
  if (!q4) throw new Error("b1_q04 not found");
  const res = validateAnswer(q4, 'leukaemia');
  if (!res.isCorrect || res.earnedPoints !== 1) throw new Error("b1_q04 exact answer failed");
});

test("Single choice: b1_q04 ' leukaemia ' with whitespace and uppercase passes", () => {
  const q4 = questions.find(x => x.id === 'b1_q04');
  const res = validateAnswer(q4, '  LEUKAEMIA  ');
  if (!res.isCorrect || res.earnedPoints !== 1) throw new Error("b1_q04 whitespace/case check failed");
});

test("Single choice: b1_q04 wrong answer 'mesocardia' fails", () => {
  const q4 = questions.find(x => x.id === 'b1_q04');
  const res = validateAnswer(q4, 'mesocardia');
  if (res.isCorrect || res.earnedPoints !== 0) throw new Error("Wrong answer should fail");
});

test("Single choice: incorrect answer gets 0 points", () => {
  const q = questions.find(x => x.type === 'single_choice');
  const res = validateAnswer(q, "wrong_random_answer");
  if (res.isCorrect || res.earnedPoints !== 0) throw new Error("Should be 0 points");
});

// 2. Test multiple choice
test("Multiple choice: all correct items pass", () => {
  const q = questions.find(x => x.type === 'multiple_choice');
  const res = validateAnswer(q, q.correctAnswer);
  if (!res.isCorrect || res.earnedPoints !== q.points) throw new Error("Validation failed");
});

test("Multiple choice: subset of correct items fails without partial credit", () => {
  const q = questions.find(x => x.type === 'multiple_choice');
  const res = validateAnswer(q, [q.correctAnswer[0]]);
  if (res.isCorrect || res.earnedPoints !== 0) throw new Error("Partial answer should fail");
});

// 3. Test short answer
test("Short answer: case-insensitive with whitespace normalization passes", () => {
  const q = questions.find(x => x.type === 'short_answer');
  const res = validateAnswer(q, `  ${q.correctAnswer.toUpperCase()}   `);
  if (!res.isCorrect || res.earnedPoints !== q.points) throw new Error("Case insensitive check failed");
});

// 4. Test word order
test("Word order: exact sequence passes", () => {
  const q = questions.find(x => x.type === 'word_order');
  const res = validateAnswer(q, q.correctAnswer);
  if (!res.isCorrect || res.earnedPoints !== q.points) throw new Error("Word order sequence failed");
});

test("Word order: reversed sequence fails", () => {
  const q = questions.find(x => x.type === 'word_order');
  const res = validateAnswer(q, [...q.correctAnswer].reverse());
  if (res.isCorrect || res.earnedPoints !== 0) throw new Error("Reversed sequence should fail");
});

// 5. Test matching
test("Matching: b6_q05 exact match passes", () => {
  const q = questions.find(x => x.type === 'matching');
  if (!q) throw new Error("Matching question not found");
  const res = validateAnswer(q, q.correctAnswer);
  if (!res.isCorrect || res.earnedPoints !== q.points) throw new Error("Matching exact answer failed");
});

test("Matching: b6_q05 wrong pair fails", () => {
  const q = questions.find(x => x.type === 'matching');
  const res = validateAnswer(q, { ...q.correctAnswer, '1': 'e' });
  if (res.isCorrect || res.earnedPoints !== 0) throw new Error("Matching wrong pair should fail");
});

// 6. Test Exam Grade scale (35–40 отлично, 25–34 хорошо, 15–24 удовл., 0–14 неудовл.)
function calcGrade(pts) {
  if (pts >= 35) return 'Отлично';
  if (pts >= 25) return 'Хорошо';
  if (pts >= 15) return 'Удовлетворительно';
  return 'Ниже порога удовлетворительной оценки';
}

test("Exam grade scale: 35-40 is 'Отлично'", () => {
  if (calcGrade(35) !== 'Отлично' || calcGrade(40) !== 'Отлично') throw new Error("Grade mismatch");
});

test("Exam grade scale: 25-34 is 'Хорошо'", () => {
  if (calcGrade(25) !== 'Хорошо' || calcGrade(34) !== 'Хорошо') throw new Error("Grade mismatch");
});

test("Exam grade scale: 15-24 is 'Удовлетворительно'", () => {
  if (calcGrade(15) !== 'Удовлетворительно' || calcGrade(24) !== 'Удовлетворительно') throw new Error("Grade mismatch");
});

test("Exam grade scale: 0-14 is 'Ниже порога удовлетворительной оценки'", () => {
  if (calcGrade(0) !== 'Ниже порога удовлетворительной оценки' || calcGrade(14) !== 'Ниже порога удовлетворительной оценки') throw new Error("Grade mismatch");
});

// 7. Tests for newly added questions from exam.docx
test("New b2_q24: 5 signs of inflammation passes all 5 with 2 points", () => {
  const q = questions.find(x => x.id === 'b2_q24');
  if (!q) throw new Error("b2_q24 not found");
  const res = validateAnswer(q, q.correctAnswer);
  if (!res.isCorrect || res.earnedPoints !== 2) throw new Error("b2_q24 failed on full answer");
});

test("New b2_q24: 5 signs of inflammation fails on 4 items", () => {
  const q = questions.find(x => x.id === 'b2_q24');
  const res = validateAnswer(q, q.correctAnswer.slice(0, 4));
  if (res.isCorrect || res.earnedPoints !== 0) throw new Error("b2_q24 partial answer should fail");
});

test("New b2_q27: skeleton mandibula passes in Latin (any case) and rejects Russian", () => {
  const q = questions.find(x => x.id === 'b2_q27');
  if (!q) throw new Error("b2_q27 not found");
  const res1 = validateAnswer(q, 'mandibula');
  const res2 = validateAnswer(q, 'Mandibula');
  const res3 = validateAnswer(q, 'Нижняя челюсть');
  if (!res1.isCorrect || !res2.isCorrect || res3.isCorrect) throw new Error("b2_q27 Latin only check failed");
});

test("New b2_q30: graphic matching (Patella, Sternum, Lien) passes with 2 points", () => {
  const q = questions.find(x => x.id === 'b2_q30');
  if (!q) throw new Error("b2_q30 not found");
  const res = validateAnswer(q, { '1': 'a', '2': 'b', '3': 'c' });
  if (!res.isCorrect || res.earnedPoints !== 2) throw new Error("b2_q30 matching failed");
});

test("New b2_q31: word order 'Caput longum musculi bicipitis brachii' passes with 2 points", () => {
  const q = questions.find(x => x.id === 'b2_q31');
  if (!q) throw new Error("b2_q31 not found");
  const res = validateAnswer(q, ['Caput', 'longum', 'musculi', 'bicipitis', 'brachii']);
  if (!res.isCorrect || res.earnedPoints !== 2) throw new Error("b2_q31 word order failed");
});

test("New b3_q53: translation 'Gutta aquae amygdalae' passes", () => {
  const q = questions.find(x => x.id === 'b3_q53');
  if (!q) throw new Error("b3_q53 not found");
  const res = validateAnswer(q, 'gutta aquae amygdalae');
  if (!res.isCorrect || res.earnedPoints !== 1) throw new Error("b3_q53 translation failed");
});

test("New b6_q09: 6-step action sequence on agreement passes with 2 points", () => {
  const q = questions.find(x => x.id === 'b6_q09');
  if (!q) throw new Error("b6_q09 not found");
  const res = validateAnswer(q, q.correctAnswer);
  if (!res.isCorrect || res.earnedPoints !== 2) throw new Error("b6_q09 action sequence failed");
});

test("New b6_q10: rebus 1 'cavitas' / 'полость' passes", () => {
  const q = questions.find(x => x.id === 'b6_q10');
  if (!q) throw new Error("b6_q10 not found");
  const res1 = validateAnswer(q, 'cavitas');
  const res2 = validateAnswer(q, 'полость');
  if (!res1.isCorrect || !res2.isCorrect) throw new Error("b6_q10 rebus cavitas failed");
});

test("New b6_q11: rebus 2 'duodenum' / 'двенадцатиперстная кишка' passes", () => {
  const q = questions.find(x => x.id === 'b6_q11');
  if (!q) throw new Error("b6_q11 not found");
  const res1 = validateAnswer(q, 'duodenum');
  const res2 = validateAnswer(q, 'двенадцатиперстная кишка');
  if (!res1.isCorrect || !res2.isCorrect) throw new Error("b6_q11 rebus duodenum failed");
});

console.log("\n============================================================");
console.log(`Results: ${passed} passed, ${failed} failed.`);
if (failed > 0) process.exit(1);
