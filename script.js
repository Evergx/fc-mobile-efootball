const shotChoice = document.getElementById('shot-choice');
const shootBtn = document.getElementById('shoot-btn');
const scoreEl = document.getElementById('score');
const attemptsEl = document.getElementById('attempts');
const currentShotEl = document.getElementById('shot-choice');
const keeperZoneEl = document.getElementById('keeper-zone');
const resultTextEl = document.getElementById('result-text');
const powerMeterEl = document.getElementById('power-meter');
const streakEl = document.getElementById('streak');
const bestScoreEl = document.getElementById('best-score');
const liveScoreYouEl = document.getElementById('live-score-you');
const liveScoreOpponentEl = document.getElementById('live-score-opponent');
const liveMinuteEl = document.getElementById('live-minute');
const liveFeedEl = document.getElementById('live-feed');
const liveChanceEl = document.getElementById('live-chance');
const squadGrid = document.getElementById('squad-grid');
const storeGrid = document.getElementById('store-grid');
const teamPowerEl = document.getElementById('team-power');
const usernameInput = document.getElementById('username-input');
const profileAvatarEl = document.getElementById('profile-avatar');
const avatarSelectionGrid = document.getElementById('avatar-selection-grid');
const navButtons = document.querySelectorAll('.nav-button');
const screens = document.querySelectorAll('.screen');
const zoneButtons = document.querySelectorAll('.zone');

const avatars = ['⚽','👑','🔥','💎','🚀','🌟','🥇'];

let userData = {
  coins: 5000,
  gems: 500,
  username: 'LEGEND_7',
  avatar: '⚽',
  squad: [
    { name: 'R. Sterling', rating: 91, tier: 'elite' },
    { name: 'N. Kante', rating: 89, tier: 'elite' },
    { name: 'A. Davies', rating: 90, tier: 'elite' }
  ],
  purchasedBorders: ['neon'],
  border: 'neon'
};

const transferMarket = [
  { name: 'Pelé', rating: 98, tier: 'elite', price: 2500 },
  { name: 'Maradona', rating: 97, tier: 'elite', price: 2200 },
  { name: 'Zidane', rating: 94, tier: 'elite', price: 1800 },
  { name: 'Ronaldinho', rating: 93, tier: 'elite', price: 1700 },
  { name: 'Haaland', rating: 92, tier: 'standard', price: 950 },
  { name: 'Bellingham', rating: 90, tier: 'standard', price: 820 }
];

const storeOffers = [
  { title: 'Gold Pro Pack', description: 'Guaranteed elite player card with squad boost.', price: 1000, type: 'coin' },
  { title: 'Premium Pack', description: 'High-value club pack for coins.', price: 1800, type: 'coin' },
  { title: 'Gem Training', description: 'Gain extra team power and bonus coins.', price: 75, type: 'gem' }
];

let score = 0;
let attempts = 5;
let streak = 0;
let bestScore = 0;
let power = 75;
let matchActive = false;
let liveScoreYou = 0;
let liveScoreOpponent = 0;
let liveInterval = null;
let liveMinutes = 0;

function loadState() {
  const saved = localStorage.getItem('fc_mobile_profile');
  if (saved) {
    try { userData = JSON.parse(saved); } catch (err) { console.warn('State load failed', err); }
  }
}

function saveState() {
  localStorage.setItem('fc_mobile_profile', JSON.stringify(userData));
}

function switchScreen(screenId) {
  screens.forEach((screen) => screen.classList.remove('active'));
  document.getElementById(screenId).classList.add('active');
  navButtons.forEach((button) => {
    button.classList.toggle('active', button.textContent.trim().toLowerCase() === screenId.replace('-screen', '').toLowerCase());
  });
  if (screenId === 'home-screen') renderTeamPower();
}

function updateHeader() {
  document.getElementById('coin-count').textContent = userData.coins.toLocaleString();
  document.getElementById('gem-count').textContent = userData.gems.toLocaleString();
}

function renderTeamPower() {
  const average = Math.round(userData.squad.reduce((sum, player) => sum + player.rating, 0) / userData.squad.length);
  teamPowerEl.textContent = average;
}

function renderSquad() {
  squadGrid.innerHTML = '';
  if (!userData.squad.length) {
    squadGrid.innerHTML = '<div class="note">No players on your roster yet. Buy packs to recruit elites.</div>';
    return;
  }
  userData.squad.forEach((player) => {
    const card = document.createElement('article');
    card.className = 'squad-card';
    card.innerHTML = `<p class="eyebrow">${player.tier.toUpperCase()}</p><h2>${player.name}</h2><div class="stat-box"><span>Rating</span><strong>${player.rating}</strong></div>`;
    squadGrid.appendChild(card);
  });
}

function renderStore() {
  storeGrid.innerHTML = '';
  storeOffers.forEach((offer) => {
    const card = document.createElement('article');
    card.className = 'store-card';
    const cost = offer.type === 'gem' ? `${offer.price} 💎` : `🪙 ${offer.price.toLocaleString()}`;
    card.innerHTML = `<p class="eyebrow">${offer.title}</p><h2>${offer.description}</h2><button class="button primary" onclick="purchaseOffer('${offer.title}')">Buy ${cost}</button>`;
    storeGrid.appendChild(card);
  });
}

function renderProfile() {
  usernameInput.value = userData.username;
  profileAvatarEl.textContent = userData.avatar;
  avatarSelectionGrid.innerHTML = '';
  avatars.forEach((avatar) => {
    const button = document.createElement('button');
    button.className = 'avatar-option' + (avatar === userData.avatar ? ' selected' : '');
    button.type = 'button';
    button.textContent = avatar;
    button.onclick = () => {
      userData.avatar = avatar;
      profileAvatarEl.textContent = avatar;
      saveState();
      renderProfile();
    };
    avatarSelectionGrid.appendChild(button);
  });
}

function purchaseOffer(title) {
  const offer = storeOffers.find((item) => item.title === title);
  if (!offer) return;
  if (offer.type === 'gem') {
    if (userData.gems < offer.price) {
      alert('Not enough gems for this offer.');
      return;
    }
    userData.gems -= offer.price;
    userData.coins += 1200;
    saveState();
    updateHeader();
    alert('Gem Training purchased! Coins added to your club.');
    return;
  }

  if (userData.coins < offer.price) {
    alert('Not enough coins for this pack.');
    return;
  }
  userData.coins -= offer.price;
  const reward = transferMarket[Math.floor(Math.random() * transferMarket.length)];
  userData.squad.push({ name: reward.name, rating: reward.rating, tier: reward.tier });
  saveState();
  updateHeader();
  renderSquad();
  renderTeamPower();
  alert(`Pack opened! ${reward.name} joined your squad with rating ${reward.rating}.`);
}

function randomKeeperZone() {
  const zones = [
    'Top Left Corner',
    'Top Right Corner',
    'Bottom Left',
    'Bottom Right',
    'Panenka (Center)'
  ];
  return zones[Math.floor(Math.random() * zones.length)];
}

function updateUI() {
  scoreEl.textContent = String(score);
  attemptsEl.textContent = String(attempts);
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
  setResult(`Power adjusted to ${power}%. Ready to finish with style.`, true);
}

function resetGame() {
  score = 0;
  attempts = 5;
  streak = 0;
  power = 75;
  updateUI();
  keeperZoneEl.textContent = 'Keeper: ?';
  setResult('Fresh match loaded. Pick your direction and take the first shot.', true);
}

function triggerShotFlash() {
  zoneButtons.forEach((button) => button.classList.remove('active'));
  const chosen = shotChoice.value;
  const button = Array.from(zoneButtons).find((zone) => zone.dataset.zone === chosen);
  if (button) button.classList.add('active');
}

function shoot() {
  if (attempts === 0) {
    setResult('No attempts left. Restart to play again.', false);
    return;
  }

  const chosenShot = shotChoice.value;
  const keeperZone = randomKeeperZone();
  keeperZoneEl.textContent = `Keeper: ${keeperZone}`;
  triggerShotFlash();

  const keeperMissed = chosenShot !== keeperZone;
  const powerChance = Math.min(0.98, power / 100);
  const isGoal = keeperMissed && Math.random() < powerChance;

  if (isGoal) {
    score += 1;
    streak += 1;
    bestScore = Math.max(bestScore, score);
    setResult(`GOAL! Keeper guessed ${keeperZone}. Power ${power}% sealed the finish.`, true);
  } else {
    streak = 0;
    setResult(`Saved! Keeper guessed ${keeperZone} or the shot lost its spin.`, false);
  }

  attempts -= 1;
  updateUI();

  if (attempts === 0) {
    setResult(`Match complete. Final score: ${score} goals.`, score > 0);
  }
}

function startLiveMatch() {
  if (liveInterval) return;
  switchScreen('live-screen');
  liveScoreYou = 0;
  liveScoreOpponent = 0;
  liveMinutes = 0;
  liveFeedEl.innerHTML = '';
  liveScoreYouEl.textContent = '0';
  liveScoreOpponentEl.textContent = '0';
  liveMinuteEl.textContent = '00:00';
  liveChanceEl.textContent = 'Live match started. Score quickly to seize control.';
  updateLiveFeed('Match connected. Opponent is warming up.');
  liveInterval = setInterval(liveMatchTick, 3000);
}

function updateLiveFeed(message) {
  const line = document.createElement('div');
  line.textContent = `${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} — ${message}`;
  liveFeedEl.appendChild(line);
  liveFeedEl.scrollTop = liveFeedEl.scrollHeight;
}

function liveMatchTick() {
  liveMinutes += 1;
  liveMinuteEl.textContent = `00:${String(liveMinutes * 5).padStart(2, '0')}`;
  if (liveMinutes >= 6) {
    const winner = liveScoreYou >= liveScoreOpponent ? 'You win the live event!' : 'Opponent wins this live event.';
    updateLiveFeed(winner);
    clearInterval(liveInterval);
    liveInterval = null;
    return;
  }

  const eventRoll = Math.random();
  if (eventRoll < 0.3) {
    liveScoreOpponent += 1;
    updateLiveFeed('Opponent breaks free and nets a goal!');
  } else if (eventRoll < 0.55) {
    liveScoreYou += 1;
    updateLiveFeed('You drive through the defense and score!');
  } else if (eventRoll < 0.8) {
    updateLiveFeed('Close call! Keeper makes a huge save.');
  } else {
    updateLiveFeed('The crowd roars as both sides trade possession.');
  }
  liveScoreYouEl.textContent = liveScoreYou;
  liveScoreOpponentEl.textContent = liveScoreOpponent;
}

function takeLiveShot() {
  if (!liveInterval) {
    updateLiveFeed('Start the live match first.');
    return;
  }
  const chance = Math.random();
  if (chance < 0.55) {
    liveScoreYou += 1;
    updateLiveFeed('You took a clinical finish and scored in the live event!');
    liveChanceEl.textContent = 'Momentum is on your side. Keep pushing!';
  } else {
    updateLiveFeed('Your shot was blocked by the keeper. Try again.');
    liveChanceEl.textContent = 'Attack again and find the gap.';
  }
  liveScoreYouEl.textContent = liveScoreYou;
}

function quitLiveMatch() {
  if (liveInterval) {
    clearInterval(liveInterval);
    liveInterval = null;
  }
  openScreen('home-screen');
}

function saveUsername() {
  const name = usernameInput.value.trim() || 'LEGEND_7';
  userData.username = name;
  saveState();
  alert('Manager name updated.');
}

function purchaseCosmeticBorder() {
  // Placeholder for future border cosmetics.
}

function setupZoneButtons() {
  zoneButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const selectedZone = button.dataset.zone;
      shotChoice.value = selectedZone;
      setResult(`Target updated to ${selectedZone}.`, true);
      zoneButtons.forEach((item) => item.classList.toggle('active', item === button));
    });
  });
}

function init() {
  loadState();
  updateHeader();
  renderTeamPower();
  renderSquad();
  renderStore();
  renderProfile();
  setupZoneButtons();
  updateUI();
  setResult('Choose your direction and take the first shot.', true);
}

shootBtn.addEventListener('click', shoot);
powerBtn.addEventListener('click', randomizePower);
restartBtn.addEventListener('click', resetGame);
shotChoice.addEventListener('change', () => {
  setResult(`Shot direction set to ${shotChoice.value}.`, true);
});

function openScreen(id) {
  switchScreen(id);
}

init();
