const operandAEl = document.getElementById('operand-a');
const operandBEl = document.getElementById('operand-b');
const answerEl = document.getElementById('answer');
const submitBtn = document.getElementById('submit-btn');
const skipBtn = document.getElementById('skip-btn');
const resetBtn = document.getElementById('reset-btn');
const feedbackEl = document.getElementById('feedback');
const modeInputs = document.querySelectorAll('input[name="mode"]');

const statCountEl = document.getElementById('stat-count');
const statAccuracyEl = document.getElementById('stat-accuracy');
const statLastEl = document.getElementById('stat-last');
const statAvgEl = document.getElementById('stat-avg');

const NEXT_PROBLEM_DELAY_MS = 900;

let currentAnswer = null;
let startTime = null;

let stats = {
  count: 0,
  correct: 0,
  totalTimeMs: 0,
};

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

const OPERAND_RANGES = {
  '1x2': [[1, 9], [10, 99]],
  '2x2': [[10, 99], [10, 99]],
  '3x2': [[100, 999], [10, 99]],
};

function getMode() {
  return document.querySelector('input[name="mode"]:checked').value;
}

function newProblem() {
  const mode = getMode();
  const types = mode === 'mixed' ? Object.keys(OPERAND_RANGES) : [mode];
  const type = types[randomInt(0, types.length - 1)];
  const [[aMin, aMax], [bMin, bMax]] = OPERAND_RANGES[type];

  const a = randomInt(aMin, aMax);
  const b = randomInt(bMin, bMax);

  currentAnswer = a * b;
  operandAEl.textContent = a;
  operandBEl.textContent = b;

  answerEl.value = '';
  answerEl.disabled = false;
  answerEl.focus();

  feedbackEl.textContent = '';
  feedbackEl.className = 'feedback';

  startTime = performance.now();
}

function formatTime(ms) {
  return (ms / 1000).toFixed(1) + 's';
}

function updateStatsDisplay() {
  statCountEl.textContent = stats.count;

  if (stats.count > 0) {
    const accuracy = Math.round((stats.correct / stats.count) * 100);
    statAccuracyEl.textContent = accuracy + '%';
    statAvgEl.textContent = formatTime(stats.totalTimeMs / stats.count);
  } else {
    statAccuracyEl.textContent = '--';
    statAvgEl.textContent = '--';
  }
}

function submitAnswer() {
  if (currentAnswer === null || answerEl.disabled) {
    return;
  }

  const elapsed = performance.now() - startTime;
  const userAnswer = Number(answerEl.value);
  const isCorrect = userAnswer === currentAnswer;

  stats.count += 1;
  stats.totalTimeMs += elapsed;
  if (isCorrect) {
    stats.correct += 1;
  }

  statLastEl.textContent = formatTime(elapsed);
  updateStatsDisplay();

  if (isCorrect) {
    feedbackEl.textContent = `Correct! ${formatTime(elapsed)}`;
    feedbackEl.className = 'feedback correct';
  } else {
    feedbackEl.textContent = `Incorrect. Answer was ${currentAnswer} (${formatTime(elapsed)})`;
    feedbackEl.className = 'feedback incorrect';
  }

  answerEl.disabled = true;
  setTimeout(newProblem, NEXT_PROBLEM_DELAY_MS);
}

function resetStats() {
  stats = { count: 0, correct: 0, totalTimeMs: 0 };
  statLastEl.textContent = '--';
  updateStatsDisplay();
}

function skipProblem() {
  if (currentAnswer === null || answerEl.disabled) {
    return;
  }
  feedbackEl.textContent = `Skipped. Answer was ${currentAnswer}`;
  feedbackEl.className = 'feedback skipped';
  answerEl.disabled = true;
  setTimeout(newProblem, NEXT_PROBLEM_DELAY_MS);
}

submitBtn.addEventListener('click', submitAnswer);
skipBtn.addEventListener('click', skipProblem);
resetBtn.addEventListener('click', resetStats);

modeInputs.forEach((input) => {
  input.addEventListener('change', newProblem);
});

answerEl.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    submitAnswer();
  }
});

newProblem();
