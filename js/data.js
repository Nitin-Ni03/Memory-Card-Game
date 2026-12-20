(function (window) {
  'use strict';

  const MG = (window.MemoryGame = window.MemoryGame || {});

  // Compact inline SVG fallback badge (used only if an image fails to load)
  function svgFallback(bg, accent, label) {
    return `<svg viewBox="0 0 100 100" class="card-svg" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
      <rect width="100" height="100" rx="14" fill="${bg}"/>
      <circle cx="50" cy="48" r="32" fill="none" stroke="${accent}" stroke-width="3" stroke-opacity="0.7"/>
      <text x="50" y="55" text-anchor="middle" fill="${accent}" font-family="sans-serif" font-size="22" font-weight="900">${label}</text>
    </svg>`;
  }

  // Marvel Doomsday — 12 iconic heroes & villains with local comic portrait images
  const MARVEL_CARDS = [
    { id: 'doom', name: 'Doctor Doom', tag: 'DOOMSDAY', color: '#22c55e', bg: '#0c2317', abbr: 'DD' },
    { id: 'cap', name: 'Captain America', tag: 'SHIELD', color: '#3b82f6', bg: '#0f1f44', abbr: 'CA' },
    { id: 'ironman', name: 'Iron Man', tag: 'MARK 85', color: '#f59e0b', bg: '#450a0a', abbr: 'IM' },
    { id: 'thor', name: 'Thor', tag: 'THUNDER', color: '#38bdf8', bg: '#0c253d', abbr: 'TH' },
    { id: 'spiderman', name: 'Spider-Man', tag: 'WEB', color: '#ef4444', bg: '#2b0d1e', abbr: 'SM' },
    { id: 'hulk', name: 'Hulk', tag: 'SMASH', color: '#84cc16', bg: '#162b0b', abbr: 'HK' },
    { id: 'panther', name: 'Black Panther', tag: 'WAKANDA', color: '#a855f7', bg: '#181029', abbr: 'BP' },
    { id: 'strange', name: 'Doctor Strange', tag: 'MYSTIC', color: '#fb923c', bg: '#331208', abbr: 'DS' },
    { id: 'scarlet', name: 'Scarlet Witch', tag: 'CHAOS', color: '#f43f5e', bg: '#3a0819', abbr: 'SW' },
    { id: 'loki', name: 'Loki', tag: 'MISCHIEF', color: '#eab308', bg: '#082917', abbr: 'LK' },
    { id: 'deadpool', name: 'Deadpool', tag: 'MERC', color: '#e11d48', bg: '#1c0a0d', abbr: 'DP' },
    { id: 'wolverine', name: 'Wolverine', tag: 'ADAMANTIUM', color: '#facc15', bg: '#1d1b06', abbr: 'WV' }
  ].map((hero) => ({
    ...hero,
    image: `assets/marvel/${hero.id}.jpg`,
    imageFit: 'cover',
    svg: svgFallback(hero.bg, hero.color, hero.abbr)
  }));

  // Helper for Pokemon artwork with crisp inline SVG fallback
  function pokeUrl(dex) {
    return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${dex}.png`;
  }

  function pokeballFallback(color, number) {
    return `<svg viewBox="0 0 100 100" class="card-svg" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
      <rect width="100" height="100" rx="14" fill="#0f172a"/>
      <circle cx="50" cy="46" r="26" fill="#f8fafc" stroke="#1e293b" stroke-width="3"/>
      <path d="M24 46 A26 26 0 0 1 76 46 Z" fill="${color}" stroke="#1e293b" stroke-width="3"/>
      <line x1="24" y1="46" x2="76" y2="46" stroke="#1e293b" stroke-width="4"/>
      <circle cx="50" cy="46" r="8" fill="#f8fafc" stroke="#1e293b" stroke-width="3.5"/>
      <text x="50" y="88" text-anchor="middle" fill="#e2e8f0" font-family="sans-serif" font-size="11" font-weight="700">#${number}</text>
    </svg>`;
  }

  // Fan-favourite Pokemon — 12 icons (official PokeAPI artwork + SVG fallback)
  const POKEMON_CARDS = [
    { id: 'pikachu', dex: 25, name: 'Pikachu', tag: 'ELECTRIC', color: '#facc15', bg: '#3b2f06' },
    { id: 'charizard', dex: 6, name: 'Charizard', tag: 'FIRE / FLY', color: '#f97316', bg: '#3c1506' },
    { id: 'mewtwo', dex: 150, name: 'Mewtwo', tag: 'PSYCHIC', color: '#c084fc', bg: '#26113a' },
    { id: 'gengar', dex: 94, name: 'Gengar', tag: 'GHOST', color: '#a855f7', bg: '#1e0b36' },
    { id: 'eevee', dex: 133, name: 'Eevee', tag: 'NORMAL', color: '#d97706', bg: '#331d0a' },
    { id: 'lucario', dex: 448, name: 'Lucario', tag: 'AURA', color: '#38bdf8', bg: '#0b223d' },
    { id: 'greninja', dex: 658, name: 'Greninja', tag: 'WATER / DARK', color: '#3b82f6', bg: '#0d1b3e' },
    { id: 'squirtle', dex: 7, name: 'Squirtle', tag: 'WATER', color: '#22d3ee', bg: '#082f3a' },
    { id: 'bulbasaur', dex: 1, name: 'Bulbasaur', tag: 'GRASS', color: '#4ade80', bg: '#0d2e1b' },
    { id: 'snorlax', dex: 143, name: 'Snorlax', tag: 'NORMAL', color: '#2dd4bf', bg: '#0a2a2a' },
    { id: 'rayquaza', dex: 384, name: 'Rayquaza', tag: 'DRAGON', color: '#10b981', bg: '#06281c' },
    { id: 'jigglypuff', dex: 39, name: 'Jigglypuff', tag: 'FAIRY', color: '#f472b6', bg: '#361029' }
  ].map((p) => ({
    ...p,
    image: pokeUrl(p.dex),
    imageFit: 'contain',
    svg: pokeballFallback(p.color, String(p.dex).padStart(3, '0'))
  }));

  // Classic — Simple & Clean fruit symbols
  const CLASSIC_CARDS = [
    { id: 'apple', name: 'Apple', tag: 'FRUIT', emoji: '🍎', color: '#ef4444', bg: '#fef2f2' },
    { id: 'banana', name: 'Banana', tag: 'FRUIT', emoji: '🍌', color: '#eab308', bg: '#fefce8' },
    { id: 'grape', name: 'Grapes', tag: 'FRUIT', emoji: '🍇', color: '#9333ea', bg: '#faf5ff' },
    { id: 'watermelon', name: 'Melon', tag: 'FRUIT', emoji: '🍉', color: '#16a34a', bg: '#f0fdf4' },
    { id: 'cherry', name: 'Cherry', tag: 'FRUIT', emoji: '🍒', color: '#e11d48', bg: '#fff1f2' },
    { id: 'kiwi', name: 'Kiwi', tag: 'FRUIT', emoji: '🥝', color: '#65a30d', bg: '#f7fee7' },
    { id: 'peach', name: 'Peach', tag: 'FRUIT', emoji: '🍑', color: '#f97316', bg: '#fff7ed' },
    { id: 'pineapple', name: 'Pineapple', tag: 'FRUIT', emoji: '🍍', color: '#ca8a04', bg: '#fefce8' },
    { id: 'strawberry', name: 'Berry', tag: 'FRUIT', emoji: '🍓', color: '#dc2626', bg: '#fef2f2' },
    { id: 'mango', name: 'Mango', tag: 'FRUIT', emoji: '🥭', color: '#d97706', bg: '#fffbeb' },
    { id: 'blueberry', name: 'Blueberry', tag: 'FRUIT', emoji: '🫐', color: '#2563eb', bg: '#eff6ff' },
    { id: 'lemon', name: 'Lemon', tag: 'FRUIT', emoji: '🍋', color: '#eab308', bg: '#fefce8' }
  ];

  MG.THEMES = {
    marvel: {
      id: 'marvel',
      name: 'Marvel Doomsday',
      shortName: 'Marvel',
      badge: 'TRENDING',
      tagline: 'Avengers Assemble • Face Doctor Doom',
      catchphrase: 'Avengers, assemble!',
      musicLabel: 'Avengers Anthem',
      accent: '#22c55e',
      secondary: '#ef4444',
      icon: '🛡️',
      cards: MARVEL_CARDS
    },
    pokemon: {
      id: 'pokemon',
      name: 'Pokémon Legends',
      shortName: 'Pokémon',
      badge: 'FAN FAVES',
      tagline: "Gotta Catch 'Em All!",
      catchphrase: "Gotta catch 'em all!",
      musicLabel: 'Poké Stadium Beat',
      accent: '#facc15',
      secondary: '#ef4444',
      icon: '⚡',
      cards: POKEMON_CARDS
    },
    classic: {
      id: 'classic',
      name: 'Classic Clean',
      shortName: 'Classic',
      badge: 'SIMPLE',
      tagline: 'Simple & Clean Memory Pairs',
      catchphrase: 'Ready, set, match!',
      musicLabel: 'Soft Chime',
      accent: '#2563eb',
      secondary: '#0ea5e9',
      icon: '🍎',
      cards: CLASSIC_CARDS
    }
  };

  MG.DIFFICULTIES = {
    easy: { id: 'easy', label: 'Easy', gridLabel: '4×3', pairs: 6, cols: 4, bonusMultiplier: 1.0, timePar: 35 },
    medium: { id: 'medium', label: 'Medium', gridLabel: '4×4', pairs: 8, cols: 4, bonusMultiplier: 1.4, timePar: 50 },
    hard: { id: 'hard', label: 'Hard', gridLabel: '6×4', pairs: 12, cols: 6, bonusMultiplier: 2.0, timePar: 80 }
  };

  MG.RANKS = [
    { level: 1, minXp: 0, title: 'Rookie Trainer', icon: '🌱' },
    { level: 2, minXp: 200, title: 'Shield Agent', icon: '🛡️' },
    { level: 3, minXp: 500, title: 'Gym Challenger', icon: '⚡' },
    { level: 4, minXp: 900, title: 'Avenger Recruit', icon: '🔥' },
    { level: 5, minXp: 1400, title: 'Elite Champion', icon: '🏆' },
    { level: 6, minXp: 2100, title: 'Doomsday Legend', icon: '👑' }
  ];

  MG.CHALLENGES = [
    {
      id: 'first_win',
      title: 'First Victory',
      desc: 'Complete any memory match game.',
      xp: 120,
      rewardTitle: 'First Spark Badge',
      rewardIcon: '✨',
      rewardType: 'badge',
      target: 1,
      check: (ctx) => ctx.stats.totalWins
    },
    {
      id: 'marvel_hero',
      title: "Earth's Mightiest",
      desc: 'Win a game on the Marvel Doomsday theme.',
      xp: 220,
      rewardTitle: 'Avengers Crest',
      rewardIcon: '🛡️',
      rewardType: 'badge',
      target: 1,
      check: (ctx) => ctx.themeWins.marvel || 0
    },
    {
      id: 'poke_master',
      title: "Gotta Catch 'Em All",
      desc: 'Win a game on the Pokémon Legends theme.',
      xp: 220,
      rewardTitle: 'Master Ball Trophy',
      rewardIcon: '🔴',
      rewardType: 'badge',
      target: 1,
      check: (ctx) => ctx.themeWins.pokemon || 0
    },
    {
      id: 'combo_king',
      title: 'Combo Streak Hero',
      desc: 'Reach a 3× match streak in a single round.',
      xp: 250,
      rewardTitle: 'Infinity Streak Aura',
      rewardIcon: '🔥',
      rewardType: 'frame',
      target: 3,
      check: (ctx) => ctx.stats.bestCombo || 0
    },
    {
      id: 'speed_demon',
      title: 'Speed Demon',
      desc: 'Finish Medium or Hard mode in under 45 seconds.',
      xp: 320,
      rewardTitle: 'Quicksilver Bolt',
      rewardIcon: '⚡',
      rewardType: 'badge',
      target: 1,
      check: (ctx) => ctx.history.filter((g) => (g.difficulty === 'medium' || g.difficulty === 'hard') && g.time < 45).length
    },
    {
      id: 'sharp_mind',
      title: 'Precision Memory',
      desc: 'Win a game with 80% or higher match accuracy.',
      xp: 300,
      rewardTitle: 'Cerebro Crown',
      rewardIcon: '🧠',
      rewardType: 'title',
      target: 1,
      check: (ctx) => ctx.history.filter((g) => g.accuracy >= 80).length
    },
    {
      id: 'theme_explorer',
      title: 'Multiverse Explorer',
      desc: 'Win at least once on all 3 themes.',
      xp: 400,
      rewardTitle: 'Multiverse Medal',
      rewardIcon: '🌌',
      rewardType: 'medal',
      target: 3,
      check: (ctx) => ['marvel', 'pokemon', 'classic'].filter((t) => (ctx.themeWins[t] || 0) > 0).length
    },
    {
      id: 'hard_conqueror',
      title: 'Doomsday Slayer',
      desc: 'Beat the 6×4 Hard board.',
      xp: 450,
      rewardTitle: 'Doom Mask Relic',
      rewardIcon: '👑',
      rewardType: 'frame',
      target: 1,
      check: (ctx) => ctx.history.filter((g) => g.difficulty === 'hard').length
    },
    {
      id: 'win_streak_3',
      title: 'Unstoppable',
      desc: 'Play & win 3 total rounds to build your log.',
      xp: 280,
      rewardTitle: 'Champion Ribbon',
      rewardIcon: '🎗️',
      rewardType: 'badge',
      target: 3,
      check: (ctx) => ctx.stats.totalWins
    },
    {
      id: 'high_scorer',
      title: 'High Score Hunter',
      desc: 'Score 1,200+ points in a single game.',
      xp: 500,
      rewardTitle: 'Golden Holo Frame',
      rewardIcon: '💎',
      rewardType: 'frame',
      target: 1200,
      check: (ctx) => ctx.stats.bestScore || 0
    }
  ];
})(window);
