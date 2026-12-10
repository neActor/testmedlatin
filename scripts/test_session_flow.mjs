import fs from 'fs';

console.log("============================================================");
console.log("   SIMULATING TEST SESSION FLOW & ANSWER VERIFICATION");
console.log("============================================================");

const questions = JSON.parse(fs.readFileSync('src/data/questions.json', 'utf8'));

// Simulated Answer Validator logic
function normalizeString(str) {
  if (typeof str !== 'string') return '';
  return str
    .replace(/[\u200B-\u200D\uFEFF\u00AD]/g, '')
    .replace(/[\u00A0\u1680\u2000-\u200A\u202F\u205F\u3000]/g, ' ')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

function normalizeHomoglyphs(str) {
  const map = {
    'а': 'a', 'с': 'c', 'е': 'e', 'о': 'o', 'р': 'p', 'х': 'x', 'у': 'y', 'і': 'i',
    'А': 'a', 'С': 'c', 'Е': 'e', 'О': 'o', 'Р': 'p', 'Х': 'x', 'У': 'y', 'І': 'i'
  };
  return str.replace(/[асеорхуіАСЕОРХУІ]/g, (c) => map[c] || c);
}

function validateAnswer(q, userAns) {
  if (userAns === null || userAns === undefined) return { isCorrect: false, earnedPoints: 0 };
  if (q.type === 'single_choice') {
    if (typeof userAns !== 'string') return { isCorrect: false, earnedPoints: 0 };
    if (userAns.trim() === String(q.correctAnswer).trim()) {
      return { isCorrect: true, earnedPoints: q.points };
    }
    const nu = normalizeString(userAns);
    const nc = normalizeString(String(q.correctAnswer));
    let isCorrect = nu === nc || normalizeHomoglyphs(nu) === normalizeHomoglyphs(nc);
    return { isCorrect, earnedPoints: isCorrect ? q.points : 0 };
  }
  if (q.type === 'short_answer') {
    if (typeof userAns !== 'string') return { isCorrect: false, earnedPoints: 0 };
    if (userAns.trim() === String(q.correctAnswer).trim()) {
      return { isCorrect: true, earnedPoints: q.points };
    }
    const nu = normalizeString(userAns);
    const nc = normalizeString(String(q.correctAnswer));
    let isCorrect = nu === nc || normalizeHomoglyphs(nu) === normalizeHomoglyphs(nc);
    if (!isCorrect && q.acceptableAnswers) {
      isCorrect = q.acceptableAnswers.some((alt) => {
        const na = normalizeString(alt);
        return na === nu || normalizeHomoglyphs(na) === normalizeHomoglyphs(nu);
      });
    }
    return { isCorrect, earnedPoints: isCorrect ? q.points : 0 };
  }
  if (q.type === 'word_order') {
    if (!Array.isArray(userAns)) return { isCorrect: false, earnedPoints: 0 };
    const nu = userAns.map(a => normalizeString(String(a)));
    const nc = q.correctAnswer.map(a => normalizeString(String(a)));
    const isCorrect = nu.length === nc.length && nu.every((v, i) => v === nc[i]);
    return { isCorrect, earnedPoints: isCorrect ? q.points : 0 };
  }
  if (q.type === 'multiple_choice') {
    if (!Array.isArray(userAns)) return { isCorrect: false, earnedPoints: 0 };
    const correctArr = Array.isArray(q.correctAnswer) ? q.correctAnswer : [q.correctAnswer];
    const nu = userAns.map(a => normalizeString(String(a))).sort();
    const nc = correctArr.map(a => normalizeString(String(a))).sort();
    const isCorrect = nu.length === nc.length && nu.every((v, i) => v === nc[i]);
    return { isCorrect, earnedPoints: isCorrect ? q.points : 0 };
  }
  if (q.type === 'matching') {
    if (typeof userAns !== 'object' || Array.isArray(userAns) || userAns === null) return { isCorrect: false, earnedPoints: 0 };
    const keys = Object.keys(q.correctAnswer);
    let match = true;
    for (const k of keys) {
      if (String(userAns[k]).trim().toLowerCase() !== String(q.correctAnswer[k]).trim().toLowerCase()) {
        match = false;
        break;
      }
    }
    return { isCorrect: match, earnedPoints: match ? q.points : 0 };
  }
  return { isCorrect: true, earnedPoints: q.points };
}

function calculateTestResult(session) {
  let earnedPoints = 0;
  let correctAnswers = 0;
  let incorrectAnswers = 0;
  let skippedQuestions = 0;

  for (const q of session.questions) {
    const userAns = session.answers[q.id];
    if (userAns && userAns.isAnswered && userAns.answer !== null && userAns.answer !== undefined) {
      const v = validateAnswer(q, userAns.answer);
      userAns.isCorrect = v.isCorrect;
      userAns.earnedPoints = v.earnedPoints;
      if (v.isCorrect) {
        correctAnswers++;
        earnedPoints += v.earnedPoints;
      } else {
        incorrectAnswers++;
      }
    } else {
      skippedQuestions++;
      if (userAns) {
        userAns.isCorrect = false;
        userAns.earnedPoints = 0;
      }
    }
  }

  return {
    correctAnswers,
    incorrectAnswers,
    skippedQuestions,
    earnedPoints
  };
}

// TEST CASE 1: b1_q04 with leukaemia in Marathon mode
console.log("\n--- TEST CASE 1: b1_q04 with leukaemia in Marathon ---");
const q4 = questions.find(q => q.id === 'b1_q04');
const marathonSession = {
  id: 'test_marathon',
  mode: 'marathon',
  questions: [q4],
  answers: {
    'b1_q04': {
      questionId: 'b1_q04',
      answer: 'leukaemia',
      isAnswered: true
      // Notice: isCorrect is initially undefined (no feedback in marathon)
    }
  }
};

const res1 = calculateTestResult(marathonSession);
console.log('Result 1:', res1);
if (res1.correctAnswers !== 1 || res1.earnedPoints !== 1) {
  throw new Error("Failed: b1_q04 with leukaemia should be correct!");
}
if (marathonSession.answers['b1_q04'].isCorrect !== true) {
  throw new Error("Failed: session.answers['b1_q04'].isCorrect should be true!");
}
console.log("✅ PASSED: b1_q04 leukaemia correctly recognized as true and answers updated!");

// TEST CASE 2: Results page breakdown logic
console.log("\n--- TEST CASE 2: Results page status evaluation ---");
const userAns = marathonSession.answers['b1_q04'];
const isAnswered = Boolean(userAns && userAns.isAnswered && userAns.answer !== null);
const isCorrect = isAnswered
  ? (userAns.isCorrect !== undefined ? userAns.isCorrect : validateAnswer(q4, userAns.answer).isCorrect)
  : false;

console.log("Breakdown check:", { isAnswered, isCorrect });
if (!isCorrect) {
  throw new Error("Failed: breakdown marked leukaemia as error!");
}
console.log("✅ PASSED: Breakdown correctly evaluates leukaemia as isCorrect: true!");

// TEST CASE 3: All 197 questions when answered correctly
console.log("\n--- TEST CASE 3: Complete bank 197 questions simulation ---");
const fullSession = {
  id: 'full_bank',
  mode: 'all',
  questions: questions,
  answers: {}
};

for (const q of questions) {
  fullSession.answers[q.id] = {
    questionId: q.id,
    answer: q.correctAnswer,
    isAnswered: true
  };
}

const fullRes = calculateTestResult(fullSession);
console.log(`Full Bank result: ${fullRes.correctAnswers}/${questions.length} correct, ${fullRes.earnedPoints} points.`);
if (fullRes.correctAnswers !== 197) {
  throw new Error(`Failed: expected 197 correct, got ${fullRes.correctAnswers}`);
}
if (fullRes.earnedPoints !== 206) {
  throw new Error(`Failed: expected 206 points, got ${fullRes.earnedPoints}`);
}
console.log("✅ PASSED: 100% of all 197 active questions correctly evaluate to true!");

console.log("\n🎉 ALL SESSION FLOW AND BREAKDOWN TESTS PASSED!");
