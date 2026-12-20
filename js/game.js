(function (window) {
  'use strict';

  const MG = (window.MemoryGame = window.MemoryGame || {});

  let currentThemeId = 'marvel';
  let currentDifficultyId = 'medium';
  let deck = [];
  let flipped = [];
  let matchedPairs = 0;
  let moves = 0;
  let score = 0;
  let combo = 0;
  let bestCombo = 0;
  let timer = 0;
  let timerInterval = null;
  let gameStarted = false;
  let lockBoard = false;

  const els = {};

  function cacheElements() {
    els.board = document.getElementById('game-board');
    els.score = document.getElementById('score');
    els.pairs = document.getElementById('pairs');
    els.totalPairs = document.getElementById('total-pairs');
    els.moves = document.getElementById('moves');
    els.timer = document.getElementById('timer');
    els.combo = document.getElementById('combo');
    els.comboCard = document.getElementById('combo-card');
    els.bestTime = document.getElementById('best-time');
    els.diffPicker = document.getElementById('difficulty-picker');
    els.brandIcon = document.getElementById('brand-icon');
    els.themeTagline = document.getElementById('theme-tagline');
    els.catchphraseBtn = document.getElementById('play-catchphrase');
    els.catchphraseLabel = document.getElementById('catchphrase-btn-label');
    els.restartBtn = document.getElementById('restart-game');
    els.musicBtn = document.getElementById('toggle-music');
    els.musicLabel = document.getElementById('music-label');
    els.sfxBtn = document.getElementById('toggle-sfx');
    els.sfxLabel = document.getElementById('sfx-label');

    els.themesDropdown = document.getElementById('themes-dropdown');
    els.themesBtn = document.getElementById('themes-dropdown-btn');
    els.themesMenu = document.getElementById('themes-menu');
    els.currentThemeIcon = document.getElementById('current-theme-icon');
    els.currentThemeName = document.getElementById('current-theme-name');

    els.challengesDropdown = document.getElementById('challenges-dropdown');
    els.challengesBtn = document.getElementById('challenges-dropdown-btn');
    els.challengesMenu = document.getElementById('challenges-menu');
  }

  function shuffle(array) {
    const arr = array.slice();
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function closeAllDropdowns() {
    if (els.themesDropdown) {
      els.themesDropdown.classList.remove('open');
      els.themesMenu.classList.add('hidden');
      els.themesBtn.setAttribute('aria-expanded', 'false');
    }
    if (els.challengesDropdown) {
      els.challengesDropdown.classList.remove('open');
      els.challengesMenu.classList.add('hidden');
      els.challengesBtn.setAttribute('aria-expanded', 'false');
    }
  }

  function toggleDropdown(which) {
    const isThemes = which === 'themes';
    const root = isThemes ? els.themesDropdown : els.challengesDropdown;
    const btn = isThemes ? els.themesBtn : els.challengesBtn;
    const menu = isThemes ? els.themesMenu : els.challengesMenu;
    const willOpen = menu.classList.contains('hidden');

    closeAllDropdowns();
    if (!willOpen) return;

    if (!isThemes) {
      MG.ui.renderChallengesMenu(handleClaimReward);
    }

    root.classList.add('open');
    menu.classList.remove('hidden');
    btn.setAttribute('aria-expanded', 'true');
  }

  function applyTheme(themeId, { announce = false } = {}) {
    currentThemeId = MG.THEMES[themeId] ? themeId : 'marvel';
    const theme = MG.THEMES[currentThemeId];

    document.documentElement.setAttribute('data-theme', currentThemeId);
    document.body.setAttribute('data-theme', currentThemeId);

    if (els.brandIcon) els.brandIcon.textContent = theme.icon;
    if (els.themeTagline) els.themeTagline.textContent = theme.tagline;
    if (els.catchphraseLabel) els.catchphraseLabel.textContent = theme.catchphrase;
    if (els.currentThemeIcon) els.currentThemeIcon.textContent = theme.icon;
    if (els.currentThemeName) els.currentThemeName.textContent = theme.shortName;

    MG.audio.setTheme(currentThemeId);
    MG.storage.updatePreferences({ theme: currentThemeId });
    renderThemesMenu();

    if (announce) {
      MG.ui.showToast(`${theme.name} activated!`, theme.icon);
      if (currentThemeId !== 'classic') {
        MG.audio.speakCatchphrase(theme.catchphrase);
      }
    }
  }

  function renderThemesMenu() {
    if (!els.themesMenu) return;
    els.themesMenu.innerHTML = Object.values(MG.THEMES)
      .map((theme) => {
        const active = theme.id === currentThemeId;
        return `
          <button
            class="dd-item ${active ? 'active' : ''}"
            type="button"
            role="menuitemradio"
            aria-checked="${active}"
            data-theme-id="${theme.id}"
          >
            <span class="dd-item-icon">${theme.icon}</span>
            <span class="dd-item-copy">
              <span class="dd-item-name">${theme.name}</span>
              <span class="dd-item-sub">${theme.musicLabel}</span>
            </span>
            <span class="dd-badge">${active ? 'ACTIVE' : theme.badge}</span>
          </button>
        `;
      })
      .join('');

    els.themesMenu.querySelectorAll('.dd-item').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const nextId = btn.dataset.themeId;
        closeAllDropdowns();
        if (nextId === currentThemeId) return;
        applyTheme(nextId, { announce: true });
        startGame();
      });
    });
  }

  function renderDifficultyPicker() {
    if (!els.diffPicker) return;
    els.diffPicker.innerHTML = Object.values(MG.DIFFICULTIES)
      .map(
        (d) => `
        <button
          class="diff-pill ${d.id === currentDifficultyId ? 'active' : ''}"
          type="button"
          data-diff-id="${d.id}"
        >
          ${d.label} (${d.gridLabel})
        </button>
      `
      )
      .join('');

    els.diffPicker.querySelectorAll('.diff-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextId = btn.dataset.diffId;
        if (nextId === currentDifficultyId) return;
        currentDifficultyId = nextId;
        MG.storage.updatePreferences({ difficulty: nextId });
        renderDifficultyPicker();
        startGame();
      });
    });
  }

  function updateHud() {
    const diff = MG.DIFFICULTIES[currentDifficultyId];
    els.score.textContent = score.toLocaleString();
    els.pairs.textContent = matchedPairs;
    els.totalPairs.textContent = diff.pairs;
    els.moves.textContent = moves;
    els.timer.textContent = timer;
    els.combo.textContent = `${combo}×`;
    els.comboCard.classList.toggle('hot', combo >= 2);

    const best = MG.storage.getBestTime(currentThemeId, currentDifficultyId);
    els.bestTime.textContent = best !== null ? `${best}s` : '--';
  }

  function stopTimer() {
    if (timerInterval) {
      window.clearInterval(timerInterval);
      timerInterval = null;
    }
  }

  function startTimer() {
    if (timerInterval) return;
    timerInterval = window.setInterval(() => {
      if (document.hidden) return;
      timer += 1;
      els.timer.textContent = timer;
    }, 1000);
  }

  function buildCardVisual(cardData) {
    if (cardData.image) {
      const fitClass = cardData.imageFit === 'cover' ? 'fit-cover' : 'fit-contain';
      return `
        <img
          src="${cardData.image}"
          alt="${cardData.name}"
          class="card-img ${fitClass}"
          decoding="async"
          loading="eager"
          data-fallback="true"
        />
      `;
    }
    if (cardData.svg) {
      return cardData.svg;
    }
    return `<span class="card-emoji" aria-hidden="true">${cardData.emoji}</span>`;
  }

  function startGame() {
    stopTimer();
    MG.ui.hideVictoryModal();

    const theme = MG.THEMES[currentThemeId];
    const diff = MG.DIFFICULTIES[currentDifficultyId];

    deck = [];
    flipped = [];
    matchedPairs = 0;
    moves = 0;
    score = 0;
    combo = 0;
    bestCombo = 0;
    timer = 0;
    gameStarted = false;
    lockBoard = false;

    const selectedCards = theme.cards.slice(0, diff.pairs);
    deck = shuffle([...selectedCards, ...selectedCards]);

    els.board.className = `game-board cols-${diff.cols}`;
    const frag = document.createDocumentFragment();

    deck.forEach((cardData, index) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'card';
      card.dataset.id = cardData.id;
      card.setAttribute('aria-label', `Hidden memory card ${index + 1}`);
      card.style.setProperty('--card-accent', cardData.color);

      const paddedClass = cardData.imageFit === 'cover' ? '' : 'padded';
      card.innerHTML = `
        <div class="card-inner">
          <div class="card-front"></div>
          <div class="card-back">
            <div class="card-art ${paddedClass}">${buildCardVisual(cardData)}</div>
            <div class="card-meta">
              <span class="card-name">${cardData.name}</span>
              <span class="card-tag">${cardData.tag}</span>
            </div>
          </div>
        </div>
      `;

      const img = card.querySelector('img[data-fallback]');
      if (img && cardData.svg) {
        img.addEventListener('error', () => {
          img.parentElement.innerHTML = cardData.svg;
        }, { once: true });
      }

      card.addEventListener('click', () => flipCard(card));
      frag.appendChild(card);
    });

    els.board.innerHTML = '';
    els.board.appendChild(frag);
    updateHud();
  }

  function flipCard(card) {
    if (lockBoard || card.classList.contains('flipped') || card.classList.contains('matched')) {
      return;
    }

    closeAllDropdowns();

    if (!gameStarted) {
      gameStarted = true;
      startTimer();
    }

    card.classList.add('flipped');
    card.setAttribute('aria-label', card.dataset.id);
    flipped.push(card);
    MG.audio.playFlip();

    if (flipped.length === 2) {
      moves += 1;
      lockBoard = true;
      updateHud();
      window.setTimeout(checkMatch, 520);
    }
  }

  function checkMatch() {
    const [first, second] = flipped;
    const diff = MG.DIFFICULTIES[currentDifficultyId];

    if (first.dataset.id === second.dataset.id) {
      first.classList.add('matched');
      second.classList.add('matched');
      matchedPairs += 1;
      combo += 1;
      bestCombo = Math.max(bestCombo, combo);

      const pairPoints = Math.round((100 + combo * 35) * diff.bonusMultiplier);
      score += pairPoints;

      MG.audio.playMatch(combo);
      MG.ui.showComboBanner(combo);
      flipped = [];
      lockBoard = false;
      updateHud();

      if (matchedPairs === diff.pairs) {
        handleVictory();
      }
    } else {
      combo = 0;
      first.classList.add('mismatch');
      second.classList.add('mismatch');
      MG.audio.playMismatch();
      updateHud();

      window.setTimeout(() => {
        first.classList.remove('flipped', 'mismatch');
        second.classList.remove('flipped', 'mismatch');
        flipped = [];
        lockBoard = false;
      }, 360);
    }
  }

  function handleVictory() {
    stopTimer();
    const diff = MG.DIFFICULTIES[currentDifficultyId];
    const theme = MG.THEMES[currentThemeId];

    const prevBest = MG.storage.getBestTime(currentThemeId, currentDifficultyId);
    const isNewBest = prevBest === null || timer < prevBest;

    const speedBonus = Math.max(0, (diff.timePar - timer) * 10);
    score += Math.round(speedBonus * diff.bonusMultiplier);
    const accuracy = Math.min(100, Math.round((diff.pairs / Math.max(moves, diff.pairs)) * 100));
    const xpEarned = Math.round(80 * diff.bonusMultiplier + accuracy * 0.6 + (isNewBest ? 40 : 0));

    updateHud();

    const record = MG.storage.recordWin({
      theme: currentThemeId,
      difficulty: currentDifficultyId,
      pairs: diff.pairs,
      moves,
      time: timer,
      score,
      accuracy,
      bestCombo,
      xpEarned
    });

    const { newlyUnlocked } = MG.challenges.evaluateChallenges();

    MG.audio.playVictory();
    MG.ui.launchConfetti(currentThemeId);
    MG.ui.refreshHeader();

    window.setTimeout(() => {
      MG.ui.showVictoryModal({ theme, record, isNewBest, newlyUnlocked });
    }, 280);
  }

  function switchView(viewId) {
    closeAllDropdowns();
    document.querySelectorAll('.nav-tab').forEach((tab) => {
      tab.classList.toggle('active', tab.dataset.view === viewId);
    });
    document.querySelectorAll('.view').forEach((section) => {
      section.classList.toggle('active', section.id === `view-${viewId}`);
    });

    if (viewId === 'scoreboard') {
      MG.ui.renderScoreboard();
    }
  }

  function handleClaimReward(challengeId) {
    const claimed = MG.challenges.claimReward(challengeId);
    if (!claimed) return;
    MG.ui.launchConfetti(currentThemeId);
    MG.ui.showToast(`Claimed ${claimed.rewardTitle} (+${claimed.xp} XP)!`, claimed.rewardIcon);
    MG.ui.refreshHeader();
    MG.ui.renderChallengesMenu(handleClaimReward);
  }

  function syncAudioButtons() {
    if (els.musicBtn) {
      els.musicBtn.classList.toggle('active', MG.audio.musicEnabled);
      els.musicLabel.textContent = MG.audio.musicEnabled ? 'Music On' : 'Music Off';
    }
    if (els.sfxBtn) {
      els.sfxBtn.classList.toggle('active', MG.audio.sfxEnabled);
      els.sfxLabel.textContent = MG.audio.sfxEnabled ? 'SFX On' : 'SFX Off';
    }
  }

  function bindEvents() {
    els.themesBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleDropdown('themes');
    });

    els.challengesBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleDropdown('challenges');
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.dropdown')) {
        closeAllDropdowns();
      }
    });

    els.restartBtn?.addEventListener('click', startGame);

    els.catchphraseBtn?.addEventListener('click', () => {
      const theme = MG.THEMES[currentThemeId];
      MG.audio.ensureContext();
      MG.audio.playMatch(2);
      MG.audio.speakCatchphrase(theme.catchphrase);
      MG.ui.showToast(theme.catchphrase, theme.icon);
    });

    els.musicBtn?.addEventListener('click', () => {
      MG.audio.toggleMusic();
      MG.storage.updatePreferences({ musicEnabled: MG.audio.musicEnabled });
      syncAudioButtons();
      if (MG.audio.musicEnabled) {
        const theme = MG.THEMES[currentThemeId];
        MG.ui.showToast(`Playing ${theme.musicLabel}`, '🎵');
      }
    });

    els.sfxBtn?.addEventListener('click', () => {
      MG.audio.toggleSfx();
      MG.storage.updatePreferences({ sfxEnabled: MG.audio.sfxEnabled });
      syncAudioButtons();
    });

    document.querySelectorAll('.nav-tab').forEach((tab) => {
      tab.addEventListener('click', () => switchView(tab.dataset.view));
    });

    document.getElementById('filter-theme')?.addEventListener('change', MG.ui.renderScoreboard);
    document.getElementById('filter-difficulty')?.addEventListener('change', MG.ui.renderScoreboard);

    document.getElementById('clear-history')?.addEventListener('click', () => {
      if (!window.confirm('Reset all scoreboard records, match history, and challenge progress?')) return;
      MG.storage.clearHistory();
      MG.ui.refreshHeader();
      MG.ui.renderScoreboard();
      updateHud();
      MG.ui.showToast('All records reset.', '🧹');
    });

    document.getElementById('modal-play-again')?.addEventListener('click', startGame);
    document.getElementById('modal-scoreboard')?.addEventListener('click', () => {
      MG.ui.hideVictoryModal();
      switchView('scoreboard');
    });
    document.getElementById('modal-challenges')?.addEventListener('click', (e) => {
      e.stopPropagation();
      MG.ui.hideVictoryModal();
      toggleDropdown('challenges');
    });
    document.getElementById('victory-modal')?.addEventListener('click', (e) => {
      if (e.target.id === 'victory-modal') MG.ui.hideVictoryModal();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeAllDropdowns();
        MG.ui.hideVictoryModal();
      } else if (
        (e.key === 'r' || e.key === 'R') &&
        !e.ctrlKey &&
        !e.metaKey &&
        document.getElementById('view-play')?.classList.contains('active')
      ) {
        startGame();
      }
    });

    document.addEventListener('visibilitychange', () => {
      document.body.classList.toggle('tab-hidden', document.hidden);
    });

    window.addEventListener('resize', () => {
      const canvas = document.getElementById('fx-canvas');
      if (canvas) {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      }
    });
  }

  function init() {
    cacheElements();
    const prefs = MG.storage.getState().preferences;
    currentThemeId = MG.THEMES[prefs.theme] ? prefs.theme : 'marvel';
    currentDifficultyId = MG.DIFFICULTIES[prefs.difficulty] ? prefs.difficulty : 'medium';

    MG.audio.setPreferences({
      musicEnabled: false,
      sfxEnabled: prefs.sfxEnabled
    });

    MG.ui.seedParticles();
    applyTheme(currentThemeId);
    renderDifficultyPicker();
    syncAudioButtons();
    MG.ui.refreshHeader();
    bindEvents();
    startGame();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
