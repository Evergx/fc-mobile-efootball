const shotChoice = document.getElementById('shot-choice');
const shootBtn = document.getElementById('shoot-btn');
const scoreEl = document.getElementById('score');
const attemptsEl = document.getElementById('attempts');
const currentShotEl = document.getElementById('current-shot');
const keeperZoneEl = document.getElementById('keeper-zone');
const resultTextEl = document.getElementById('result-text');
const powerMeterEl = document.getElementById('power-meter');
const streakEl = document.getElementById('streak');
const bestScoreEl = document.getElementById('best-score');
const powerBtn = document.getElementById('power-btn');
const restartBtn = document.getElementById('restart-btn');
const pitchCardEl = document.querySelector('.pitch-card');
const zoneButtons = document.querySelectorAll('.zone');

let score = 0;
let attempts = 5;
let streak = 0;
let bestScore = 0;
let power = 75;

function randomKeeperZone() {
  const zones = [
    'Top Left Corner',
    'Top Right Corner',
    'Bottom Left',
    'Bottom Right',
    'Panenka (Center)',
  ];
  return zones[Math.floor(Math.random() * zones.length)];
}

function updateUI() {
  scoreEl.textContent = String(score);
  attemptsEl.textContent = String(attempts);
  currentShotEl.textContent = shotChoice.value;
  powerMeterEl.textContent = `${power}%`;
  streakEl.textContent = String(streak);
  bestScoreEl.textContent = String(bestScore);
}

function setResult(message, isGoal = false) {
  resultTextEl.textContent = message;
  resultTextEl.style.color = isGoal ? '#83ffb7' : '#ffcf8a';
}

function randomizePower() {
  power = Math.floor(55 + Math.random() * 45);
  updateUI();
  setResult(`Power adjusted to ${power}%.`, true);
}

function resetGame() {
  score = 0;
  attempts = 5;
  streak = 0;
  power = 75;
  currentShotEl.textContent = shotChoice.value;
  keeperZoneEl.textContent = 'Keeper: ?';
  updateUI();
  setResult('Fresh match loaded. Pick your direction and take the first shot.', true);
}

function triggerShotFlash() {
  pitchCardEl.classList.remove('shoot-flash');
  void pitchCardEl.offsetWidth;
  pitchCardEl.classList.add('shoot-flash');
}

function shoot() {
  if (attempts === 0) {
    setResult('No attempts left. Refresh to play again!', false);
    return;
  }

  const chosenShot = shotChoice.value;
  const keeperZone = randomKeeperZone();
  currentShotEl.textContent = chosenShot;
  keeperZoneEl.textContent = `Keeper: ${keeperZone}`;
  triggerShotFlash();

  const keeperMissed = chosenShot !== keeperZone;
  const powerChance = Math.min(0.98, power / 100);
  const isGoal = keeperMissed && Math.random() < powerChance;

  if (isGoal) {
    score += 1;
    streak += 1;
    bestScore = Math.max(bestScore, score);
    setResult(`GOAL! Keeper guessed ${keeperZone}. Power ${power}% gave you a ${Math.round(powerChance * 100)}% finishing chance.`, true);
  } else {
    streak = 0;
    setResult(`Saved! Keeper read ${keeperZone} correctly or the shot lost its edge.`, false);
  }

  attempts -= 1;
  updateUI();

  if (attempts === 0) {
    setResult(`Match complete. Final score: ${score} goals.`, score > 0);
  }
}

shootBtn.addEventListener('click', shoot);
powerBtn.addEventListener('click', randomizePower);
restartBtn.addEventListener('click', resetGame);
shotChoice.addEventListener('change', updateUI);

zoneButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const selectedZone = button.dataset.zone;
    shotChoice.value = selectedZone;
    updateUI();
    setResult(`Target updated to ${selectedZone}.`, true);
  });
});

updateUI();
randomizePower();
setResult('Choose your direction and take the first shot.', true);
