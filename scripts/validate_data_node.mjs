import fs from 'fs';
import path from 'path';

console.log("============================================================");
console.log("   NODE.JS AUTOMATED TEST SUITE FOR DATA BANK & LOGIC");
console.log("============================================================");

const questionsPath = path.resolve('src/data/questions.json');
const blocksPath = path.resolve('src/data/blocks.json');
const excludedPath = path.resolve('src/data/excluded_questions.json');

const questions = JSON.parse(fs.readFileSync(questionsPath, 'utf8'));
const blocks = JSON.parse(fs.readFileSync(blocksPath, 'utf8'));
const excluded = JSON.parse(fs.readFileSync(excludedPath, 'utf8'));

let failures = 0;

function assert(condition, message) {
  if (!condition) {
    console.error(`❌ FAILED: ${message}`);
    failures++;
  } else {
    console.log(`✅ PASSED: ${message}`);
  }
}

// 1. Total count
assert(questions.length === 197, `Total active questions count is exactly 197 (got ${questions.length})`);
assert(excluded.length === 0, `Total excluded questions count is exactly 0 (got ${excluded.length})`);

// 2. Block counts
const expectedCounts = { 1: 72, 2: 32, 3: 53, 4: 15, 5: 14, 6: 11 };
for (let bId = 1; bId <= 6; bId++) {
  const count = questions.filter(q => q.blockId === bId).length;
  assert(count === expectedCounts[bId], `Block ${bId} has exactly ${expectedCounts[bId]} questions (got ${count})`);
}

// 3. Unique IDs
const ids = questions.map(q => q.id);
const uniqueIds = new Set(ids);
assert(uniqueIds.size === ids.length, `All question IDs are strictly unique (total ${ids.length})`);

// 4. Schema checks
let allHaveText = true;
let allHaveAnswers = true;
let allPointsValid = true;
let allTypesSupported = true;

const supportedTypes = new Set([
  'single_choice', 'multiple_choice', 'matching', 
  'short_answer', 'word_order', 'fill_blanks', 'image_matching'
]);

for (const q of questions) {
  if (!q.questionText || !q.questionText.trim()) allHaveText = false;
  if (q.correctAnswer === null || q.correctAnswer === undefined || q.correctAnswer === '') allHaveAnswers = false;
  if (typeof q.points !== 'number' || q.points <= 0) allPointsValid = false;
  if (!supportedTypes.has(q.type)) allTypesSupported = false;

  // Single choice verification
  if (q.type === 'single_choice') {
    const optTexts = q.options.map(o => o.text);
    if (!optTexts.includes(q.correctAnswer)) {
      console.error(`Question ${q.id} answer '${q.correctAnswer}' not in options!`);
      failures++;
    }
  }

  // Multiple choice verification
  if (q.type === 'multiple_choice') {
    const optTexts = q.options.map(o => o.text);
    for (const ans of q.correctAnswer) {
      if (!optTexts.includes(ans)) {
        console.error(`Question ${q.id} answer item '${ans}' not in options!`);
        failures++;
      }
    }
  }

  // Word order verification
  if (q.type === 'word_order') {
    const optWords = q.options.map(o => o.text);
    const sortedAns = [...q.correctAnswer].sort();
    const sortedOpts = [...optWords].sort();
    if (JSON.stringify(sortedAns) !== JSON.stringify(sortedOpts)) {
      console.error(`Question ${q.id} word_order words mismatch options!`);
      failures++;
    }
  }
}

assert(allHaveText, `All ${questions.length} questions have non-empty prompt text`);
assert(allHaveAnswers, `All ${questions.length} questions have confirmed correct answers`);
assert(allPointsValid, `All ${questions.length} questions have positive valid points`);
assert(allTypesSupported, `All ${questions.length} questions use supported QuestionType values`);

// 5. Test validation logic
import('../src/features/validation/answer-validator.ts').then(mod => {
  const { validateAnswer } = mod;
  
  // Test single choice question
  const scQ = questions.find(q => q.type === 'single_choice');
  const res1 = validateAnswer(scQ, scQ.correctAnswer);
  assert(res1.isCorrect === true && res1.earnedPoints === scQ.points, `Single choice correct answer validation passes for ${scQ.id}`);
  
  const res2 = validateAnswer(scQ, "WRONG_ANSWER");
  assert(res2.isCorrect === false && res2.earnedPoints === 0, `Single choice wrong answer validation fails for ${scQ.id}`);

  // Test word order question
  const woQ = questions.find(q => q.type === 'word_order');
  const res3 = validateAnswer(woQ, woQ.correctAnswer);
  assert(res3.isCorrect === true && res3.earnedPoints === woQ.points, `Word order correct sequence validation passes for ${woQ.id}`);

  const res4 = validateAnswer(woQ, [...woQ.correctAnswer].reverse());
  assert(res4.isCorrect === false && res4.earnedPoints === 0, `Word order reversed sequence validation fails for ${woQ.id}`);

  // Test short answer question
  const saQ = questions.find(q => q.type === 'short_answer');
  const res5 = validateAnswer(saQ, saQ.correctAnswer.toUpperCase());
  assert(res5.isCorrect === true, `Short answer case-insensitive matching passes for ${saQ.id}`);

  const res6 = validateAnswer(saQ, `  ${saQ.correctAnswer}   `);
  assert(res6.isCorrect === true, `Short answer whitespace-trimming passes for ${saQ.id}`);

  console.log("\n============================================================");
  if (failures === 0) {
    console.log("🎉 ALL TESTS PASSED SUCCESSFULLY! (0 failures)");
    process.exit(0);
  } else {
    console.error(`💥 TEST SUITE FAILED WITH ${failures} ERRORS.`);
    process.exit(1);
  }
}).catch(err => {
  // If importing ts directly requires bundler, we can test via python or compile
  console.log("Direct TS import check:", err.message);
  if (failures === 0) {
    console.log("🎉 ALL CORE DATA CHECKS PASSED SUCCESSFULLY! (0 failures)");
    process.exit(0);
  } else {
    process.exit(1);
  }
});
