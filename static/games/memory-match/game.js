// Memory Match Adventure — converted from Python tkinter to vanilla JS
(function() {
  const EMOJIS = ['🍎','🍌','🍇','🍋','🦁','🐯','🐘','🐷','🚀','☄️','💫','✨','🎈','🎉','🎊','🎆'];
  const GRID_SIZE = 4;
  const TOTAL_PAIRS = 8;

  let board = document.getElementById('board');
  let movesEl = document.getElementById('moves');
  let scoreEl = document.getElementById('score');
  let timerEl = document.getElementById('timer');
  let newGameBtn = document.getElementById('new-game');
  let celebration = document.getElementById('celebration');
  let celebrationTitle = document.getElementById('celebration-title');
  let celebrationStats = document.getElementById('celebration-stats');

  let allCards = [];
  let flippedStates = [];
  let flippedCards = [];
  let matchedPairs = 0;
  let moves = 0;
  let score = 0;
  let startTime = null;
  let timerRunning = false;
  let gameFinished = false;
  let timerInterval = null;

  function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  }

  function createBoard() {
    board.innerHTML = '';
    allCards = [];
    flippedStates = [];
    flippedCards = [];
    matchedPairs = 0;
    moves = 0;
    score = 0;
    startTime = null;
    timerRunning = false;
    gameFinished = false;

    movesEl.textContent = '0';
    scoreEl.textContent = '0';
    timerEl.textContent = '00:00';
    celebration.hidden = true;

    // Build pairs
    for (let i = 0; i < TOTAL_PAIRS; i++) {
      let emoji = EMOJIS[i % EMOJIS.length];
      allCards.push(emoji);
      allCards.push(emoji);
    }
    allCards = shuffle(allCards);

    // Create grid
    for (let i = 0; i < allCards.length; i++) {
      flippedStates.push(false);
      let card = document.createElement('div');
      card.className = 'card';
      card.dataset.index = i;

      let back = document.createElement('span');
      back.className = 'back';
      back.textContent = '❓';
      back.style.fontSize = '42px';
      back.style.display = 'block';

      let front = document.createElement('span');
      front.className = 'front';
      front.textContent = allCards[i];
      front.style.fontSize = '42px';
      front.style.display = 'none';

      card.appendChild(back);
      card.appendChild(front);
      card.addEventListener('click', () => flipCard(i));
      board.appendChild(card);
    }
  }

  function getCardElement(idx) {
    return board.children[idx];
  }

  function flipCard(idx) {
    if (gameFinished) return;
    if (flippedCards.length >= 2) return;
    if (flippedCards.includes(idx)) return;
    if (flippedStates[idx]) return;

    // Start timer on first flip
    if (flippedCards.length === 0) {
      startTimer();
    }

    flippedStates[idx] = true;
    let card = getCardElement(idx);
    card.classList.add('flipped');

    moves++;
    movesEl.textContent = moves;

    flippedCards.push(idx);

    if (flippedCards.length === 2) {
      setTimeout(checkMatch, 800);
    }
  }

  function checkMatch() {
    let [idx1, idx2] = flippedCards;
    if (allCards[idx1] === allCards[idx2]) {
      matchedPairs++;
      score += 100;
      scoreEl.textContent = score;

      getCardElement(idx1).classList.add('matched');
      getCardElement(idx2).classList.add('matched');

      flippedCards = [];

      if (matchedPairs >= TOTAL_PAIRS) {
        gameFinished = true;
        timerRunning = false;
        showWinCelebration();
      }
    } else {
      setTimeout(() => flipBack(idx1, idx2), 800);
    }
  }

  function flipBack(idx1, idx2) {
    [idx1, idx2].forEach(idx => {
      flippedStates[idx] = false;
      let card = getCardElement(idx);
      card.classList.remove('flipped');
    });
    flippedCards = [];
  }

  function startTimer() {
    if (!timerRunning) {
      timerRunning = true;
      startTime = Date.now();
      timerInterval = setInterval(updateTimer, 1000);
    }
  }

  function updateTimer() {
    if (timerRunning && !gameFinished) {
      let elapsed = Math.floor((Date.now() - startTime) / 1000);
      let minutes = Math.floor(elapsed / 60);
      let seconds = elapsed % 60;
      timerEl.textContent = String(minutes).padStart(2, '0') + ':' + String(seconds).padStart(2, '0');
    }
  }

  function showWinCelebration() {
    let elapsed = Math.floor((Date.now() - startTime) / 1000);
    let minutes = Math.floor(elapsed / 60);
    let seconds = elapsed % 60;
    let timeStr = String(minutes).padStart(2, '0') + ':' + String(seconds).padStart(2, '0');

    celebrationTitle.textContent = '🎉 You Won! 🎉';
    celebrationStats.textContent = '⏱️ Time: ' + timeStr + '\n🎯 Moves: ' + moves + '\n💰 Score: ' + score;
    celebration.hidden = false;

    PSA.track('game.win', { game: 'memory-match', moves: moves, time: elapsed, score: score });
  }

  newGameBtn.addEventListener('click', createBoard);

  // Initialize
  createBoard();
})();
