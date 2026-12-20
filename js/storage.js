(function (window) {
  'use strict';

  const MG = (window.MemoryGame = window.MemoryGame || {});
  const STORAGE_KEY = 'memory_arena_state_v1';

  const DEFAULT_STATE = {
    preferences: {
      theme: 'marvel',
      difficulty: 'medium',
      musicEnabled: false,
      sfxEnabled: true
    },
    stats: {
      totalGames: 0,
      totalWins: 0,
      currentStreak: 0,
      bestStreak: 0,
      bestScore: 0,
      bestCombo: 0,
      xp: 0,
      totalPairsMatched: 0
    },
    themeWins: {
      marvel: 0,
      pokemon: 0,
      classic: 0
    },
    history: [],
    unlockedChallenges: [],
    claimedChallenges: [],
    equippedTitle: 'Rookie Trainer'
  };

  function cloneDefaults() {
    return JSON.parse(JSON.stringify(DEFAULT_STATE));
  }

  function loadState() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return cloneDefaults();
      const parsed = JSON.parse(raw);
      return {
        ...cloneDefaults(),
        ...parsed,
        preferences: { ...DEFAULT_STATE.preferences, ...(parsed.preferences || {}) },
        stats: { ...DEFAULT_STATE.stats, ...(parsed.stats || {}) },
        themeWins: { ...DEFAULT_STATE.themeWins, ...(parsed.themeWins || {}) },
        history: Array.isArray(parsed.history) ? parsed.history : [],
        unlockedChallenges: Array.isArray(parsed.unlockedChallenges) ? parsed.unlockedChallenges : [],
        claimedChallenges: Array.isArray(parsed.claimedChallenges) ? parsed.claimedChallenges : []
      };
    } catch (_err) {
      return cloneDefaults();
    }
  }

  let state = loadState();

  function saveState() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_err) {
      // Ignore quota / private browsing errors
    }
  }

  function getState() {
    return state;
  }

  function updatePreferences(patch) {
    state.preferences = { ...state.preferences, ...patch };
    saveState();
    return state.preferences;
  }

  function recordWin(entry) {
    state.stats.totalGames += 1;
    state.stats.totalWins += 1;
    state.stats.currentStreak += 1;
    state.stats.bestStreak = Math.max(state.stats.bestStreak, state.stats.currentStreak);
    state.stats.bestScore = Math.max(state.stats.bestScore, entry.score);
    state.stats.bestCombo = Math.max(state.stats.bestCombo, entry.bestCombo);
    state.stats.totalPairsMatched += entry.pairs;
    state.stats.xp += entry.xpEarned;

    state.themeWins[entry.theme] = (state.themeWins[entry.theme] || 0) + 1;

    const record = {
      id: `${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: Date.now(),
      ...entry
    };

    state.history.unshift(record);
    if (state.history.length > 60) {
      state.history = state.history.slice(0, 60);
    }

    saveState();
    return record;
  }

  function getBestTime(themeId, difficultyId) {
    const matches = state.history.filter(
      (g) => g.theme === themeId && g.difficulty === difficultyId
    );
    if (!matches.length) return null;
    return Math.min(...matches.map((g) => g.time));
  }

  function getLeaderboard({ theme = 'all', difficulty = 'all' } = {}) {
    return state.history
      .filter((g) => (theme === 'all' || g.theme === theme) && (difficulty === 'all' || g.difficulty === difficulty))
      .slice()
      .sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        return a.time - b.time;
      })
      .slice(0, 10);
  }

  function getImprovementSummary() {
    const recent = state.history.slice(0, 5);
    const previous = state.history.slice(5, 10);
    const avg = (arr, key) => (arr.length ? Math.round(arr.reduce((sum, g) => sum + g[key], 0) / arr.length) : 0);

    return {
      recentAvgTime: avg(recent, 'time'),
      prevAvgTime: avg(previous, 'time'),
      recentAvgScore: avg(recent, 'score'),
      prevAvgScore: avg(previous, 'score'),
      recentAvgAccuracy: avg(recent, 'accuracy'),
      totalGames: state.history.length,
      bestTimeOverall: state.history.length ? Math.min(...state.history.map((g) => g.time)) : null
    };
  }

  function clearHistory() {
    const prefs = { ...state.preferences };
    state = cloneDefaults();
    state.preferences = prefs;
    saveState();
  }

  MG.storage = {
    getState,
    saveState,
    updatePreferences,
    recordWin,
    getBestTime,
    getLeaderboard,
    getImprovementSummary,
    clearHistory
  };
})(window);
