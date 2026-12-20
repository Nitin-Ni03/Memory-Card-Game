(function (window) {
  'use strict';

  const MG = (window.MemoryGame = window.MemoryGame || {});

  // Helper to build crisp stylized inline SVG character badges
  function svgWrap(bg, accent, inner, viewBox = '0 0 100 100') {
    return `<svg viewBox="${viewBox}" class="card-svg" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="g-${accent.replace(/[^a-z0-9]/gi, '')}" cx="35%" cy="30%" r="75%">
          <stop offset="0%" stop-color="${accent}" stop-opacity="0.45"/>
          <stop offset="100%" stop-color="${bg}" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="100" height="100" rx="14" fill="${bg}"/>
      <circle cx="50" cy="48" r="42" fill="none" stroke="${accent}" stroke-width="2" stroke-opacity="0.35"/>
      ${inner}
    </svg>`;
  }

  // Marvel Doomsday — 12 iconic heroes & villains (6 Easy / 8 Medium / 12 Hard)
  const MARVEL_CARDS = [
    {
      id: 'doom',
      name: 'Doctor Doom',
      tag: 'DOOMSDAY',
      color: '#22c55e',
      bg: '#0c2317',
      svg: svgWrap('#0c2317', '#22c55e', `
        <path d="M22 88 C22 58 28 18 50 14 C72 18 78 58 78 88 Z" fill="#14532d" stroke="#22c55e" stroke-width="2"/>
        <path d="M32 34 L68 34 L64 72 L50 80 L36 72 Z" fill="#94a3b8" stroke="#e2e8f0" stroke-width="1.5"/>
        <path d="M32 34 L50 24 L68 34" fill="#64748b"/>
        <polygon points="36,46 47,48 45,53 37,52" fill="#4ade80"/>
        <polygon points="64,46 53,48 55,53 63,52" fill="#4ade80"/>
        <rect x="40" y="61" width="20" height="8" rx="2" fill="#475569"/>
        <line x1="44" y1="61" x2="44" y2="69" stroke="#cbd5e1" stroke-width="1.4"/>
        <line x1="50" y1="61" x2="50" y2="69" stroke="#cbd5e1" stroke-width="1.4"/>
        <line x1="56" y1="61" x2="56" y2="69" stroke="#cbd5e1" stroke-width="1.4"/>
        <circle cx="28" cy="76" r="5" fill="#fbbf24" stroke="#92400e" stroke-width="1.5"/>
        <circle cx="72" cy="76" r="5" fill="#fbbf24" stroke="#92400e" stroke-width="1.5"/>
      `)
    },
    {
      id: 'cap',
      name: 'Captain America',
      tag: 'SHIELD',
      color: '#3b82f6',
      bg: '#0f1f44',
      svg: svgWrap('#0f1f44', '#3b82f6', `
        <circle cx="50" cy="50" r="34" fill="#dc2626" stroke="#f8fafc" stroke-width="2"/>
        <circle cx="50" cy="50" r="25" fill="#f8fafc"/>
        <circle cx="50" cy="50" r="18" fill="#dc2626"/>
        <circle cx="50" cy="50" r="11" fill="#1d4ed8"/>
        <polygon points="50,40 52.8,47 60,47.3 54.3,51.8 56.3,59 50,54.8 43.7,59 45.7,51.8 40,47.3 47.2,47" fill="#f8fafc"/>
      `)
    },
    {
      id: 'ironman',
      name: 'Iron Man',
      tag: 'MARK 85',
      color: '#f59e0b',
      bg: '#450a0a',
      svg: svgWrap('#450a0a', '#f59e0b', `
        <path d="M28 24 L50 14 L72 24 L74 62 L62 82 L38 82 L26 62 Z" fill="#b91c1c" stroke="#fbbf24" stroke-width="2"/>
        <path d="M32 30 L50 22 L68 30 L66 56 L58 76 L42 76 L34 56 Z" fill="#fbbf24"/>
        <path d="M44 22 L56 22 L54 44 L46 44 Z" fill="#b91c1c"/>
        <polygon points="34,47 47,50 45,55 35,52" fill="#67e8f9"/>
        <polygon points="66,47 53,50 55,55 65,52" fill="#67e8f9"/>
        <rect x="40" y="66" width="20" height="4" rx="2" fill="#991b1b"/>
        <circle cx="50" cy="87" r="4" fill="#67e8f9" opacity="0.8"/>
      `)
    },
    {
      id: 'thor',
      name: 'Thor',
      tag: 'THUNDER',
      color: '#38bdf8',
      bg: '#0c253d',
      svg: svgWrap('#0c253d', '#38bdf8', `
        <path d="M22 24 L78 24 L82 46 L74 52 L26 52 L18 46 Z" fill="#cbd5e1" stroke="#f8fafc" stroke-width="2"/>
        <rect x="26" y="30" width="48" height="16" rx="2" fill="#64748b"/>
        <rect x="44" y="52" width="12" height="32" rx="3" fill="#78350f" stroke="#d97706" stroke-width="1.5"/>
        <line x1="44" y1="60" x2="56" y2="60" stroke="#fbbf24" stroke-width="2"/>
        <line x1="44" y1="68" x2="56" y2="68" stroke="#fbbf24" stroke-width="2"/>
        <line x1="44" y1="76" x2="56" y2="76" stroke="#fbbf24" stroke-width="2"/>
        <path d="M20 14 L30 22 L24 22 L32 32" fill="none" stroke="#38bdf8" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M80 14 L70 22 L76 22 L68 32" fill="none" stroke="#38bdf8" stroke-width="2.5" stroke-linecap="round"/>
      `)
    },
    {
      id: 'spiderman',
      name: 'Spider-Man',
      tag: 'WEB',
      color: '#ef4444',
      bg: '#2b0d1e',
      svg: svgWrap('#2b0d1e', '#ef4444', `
        <ellipse cx="50" cy="50" rx="28" ry="33" fill="#dc2626" stroke="#0f172a" stroke-width="2.5"/>
        <path d="M50 17 L50 83 M22 50 L78 50 M30 27 L70 73 M70 27 L30 73" stroke="#1e293b" stroke-width="1.3" opacity="0.75"/>
        <circle cx="50" cy="50" r="16" fill="none" stroke="#1e293b" stroke-width="1.2" opacity="0.7"/>
        <path d="M29 44 Q42 36 47 54 Q34 59 29 44 Z" fill="#f8fafc" stroke="#0f172a" stroke-width="3"/>
        <path d="M71 44 Q58 36 53 54 Q66 59 71 44 Z" fill="#f8fafc" stroke="#0f172a" stroke-width="3"/>
      `)
    },
    {
      id: 'hulk',
      name: 'Hulk',
      tag: 'SMASH',
      color: '#84cc16',
      bg: '#162b0b',
      svg: svgWrap('#162b0b', '#84cc16', `
        <path d="M24 38 C24 22 36 16 50 16 C64 16 76 22 76 38 L74 78 L26 78 Z" fill="#4d7c0f" stroke="#a3e635" stroke-width="2"/>
        <path d="M24 36 Q32 14 50 16 Q68 14 76 36 Q66 26 50 28 Q34 26 24 36 Z" fill="#18181b"/>
        <polygon points="34,42 46,45 44,50 35,49" fill="#fef08a"/>
        <polygon points="66,42 54,45 56,50 65,49" fill="#fef08a"/>
        <path d="M36 62 L64 62 L60 72 L40 72 Z" fill="#f8fafc" stroke="#1a2e05" stroke-width="2"/>
        <line x1="42" y1="62" x2="42" y2="72" stroke="#1a2e05" stroke-width="1.5"/>
        <line x1="50" y1="62" x2="50" y2="72" stroke="#1a2e05" stroke-width="1.5"/>
        <line x1="58" y1="62" x2="58" y2="72" stroke="#1a2e05" stroke-width="1.5"/>
      `)
    },
    {
      id: 'panther',
      name: 'Black Panther',
      tag: 'WAKANDA',
      color: '#a855f7',
      bg: '#181029',
      svg: svgWrap('#181029', '#a855f7', `
        <path d="M32 28 L26 14 L40 24 L60 24 L74 14 L68 28 L72 60 L50 84 L28 60 Z" fill="#1e1b4b" stroke="#c084fc" stroke-width="2"/>
        <path d="M33 48 Q42 42 46 50 Q38 54 33 48 Z" fill="#f8fafc"/>
        <path d="M67 48 Q58 42 54 50 Q62 54 67 48 Z" fill="#f8fafc"/>
        <path d="M34 32 L50 40 L66 32" fill="none" stroke="#c084fc" stroke-width="2"/>
        <path d="M26 74 Q50 86 74 74" fill="none" stroke="#e9d5ff" stroke-width="2.5"/>
        <polygon points="44,78 46,85 48,79" fill="#f8fafc"/>
        <polygon points="52,79 54,85 56,78" fill="#f8fafc"/>
      `)
    },
    {
      id: 'strange',
      name: 'Doctor Strange',
      tag: 'MYSTIC',
      color: '#fb923c',
      bg: '#331208',
      svg: svgWrap('#331208', '#fb923c', `
        <circle cx="50" cy="50" r="32" fill="none" stroke="#f97316" stroke-width="3"/>
        <circle cx="50" cy="50" r="24" fill="none" stroke="#fdba74" stroke-width="1.5" stroke-dasharray="6 4"/>
        <rect x="33" y="33" width="34" height="34" fill="none" stroke="#fb923c" stroke-width="2" transform="rotate(45 50 50)"/>
        <rect x="33" y="33" width="34" height="34" fill="none" stroke="#fbbf24" stroke-width="2"/>
        <circle cx="50" cy="50" r="10" fill="#052e16" stroke="#fbbf24" stroke-width="2.5"/>
        <ellipse cx="50" cy="50" rx="8" ry="4" fill="#4ade80"/>
        <circle cx="50" cy="50" r="2.5" fill="#ecfccb"/>
      `)
    },
    {
      id: 'scarlet',
      name: 'Scarlet Witch',
      tag: 'CHAOS',
      color: '#f43f5e',
      bg: '#3a0819',
      svg: svgWrap('#3a0819', '#f43f5e', `
        <circle cx="50" cy="54" r="24" fill="#fb7185" opacity="0.22"/>
        <path d="M22 44 L36 32 L50 16 L64 32 L78 44 L70 50 L50 32 L30 50 Z" fill="#e11d48" stroke="#fda4af" stroke-width="2"/>
        <path d="M38 66 Q50 56 62 66 Q50 76 38 66 Z" fill="#f43f5e"/>
        <circle cx="50" cy="66" r="5" fill="#fecdd3"/>
        <circle cx="28" cy="24" r="3" fill="#fda4af"/>
        <circle cx="72" cy="24" r="3" fill="#fda4af"/>
      `)
    },
    {
      id: 'loki',
      name: 'Loki',
      tag: 'MISCHIEF',
      color: '#eab308',
      bg: '#082917',
      svg: svgWrap('#082917', '#eab308', `
        <path d="M34 46 C22 36 18 20 26 12 C28 24 34 32 42 36 Z" fill="#facc15" stroke="#ca8a04" stroke-width="1.5"/>
        <path d="M66 46 C78 36 82 20 74 12 C72 24 66 32 58 36 Z" fill="#facc15" stroke="#ca8a04" stroke-width="1.5"/>
        <path d="M32 44 L50 36 L68 44 L64 60 L36 60 Z" fill="#eab308" stroke="#fef08a" stroke-width="1.5"/>
        <path d="M38 60 L62 60 L58 82 L42 82 Z" fill="#15803d" stroke="#eab308" stroke-width="2"/>
        <polygon points="50,64 56,72 50,80 44,72" fill="#38bdf8"/>
      `)
    },
    {
      id: 'deadpool',
      name: 'Deadpool',
      tag: 'MERC',
      color: '#e11d48',
      bg: '#1c0a0d',
      svg: svgWrap('#1c0a0d', '#e11d48', `
        <circle cx="50" cy="50" r="32" fill="#b91c1c" stroke="#18181b" stroke-width="3"/>
        <line x1="50" y1="18" x2="50" y2="82" stroke="#18181b" stroke-width="3"/>
        <path d="M26 36 C36 32 44 40 44 58 C34 62 25 56 26 36 Z" fill="#18181b"/>
        <path d="M74 36 C64 32 56 40 56 58 C66 62 75 56 74 36 Z" fill="#18181b"/>
        <ellipse cx="36" cy="49" rx="5" ry="3.5" fill="#f8fafc" transform="rotate(14 36 49)"/>
        <ellipse cx="64" cy="49" rx="5" ry="3.5" fill="#f8fafc" transform="rotate(-14 64 49)"/>
      `)
    },
    {
      id: 'wolverine',
      name: 'Wolverine',
      tag: 'ADAMANTIUM',
      color: '#facc15',
      bg: '#1d1b06',
      svg: svgWrap('#1d1b06', '#facc15', `
        <circle cx="50" cy="50" r="32" fill="#facc15" stroke="#1e3a8a" stroke-width="2"/>
        <path d="M24 38 L44 52 L44 74 L24 58 Z" fill="#0f172a"/>
        <path d="M76 38 L56 52 L56 74 L76 58 Z" fill="#0f172a"/>
        <path d="M22 38 L16 16 L40 34 Z" fill="#0f172a"/>
        <path d="M78 38 L84 16 L60 34 Z" fill="#0f172a"/>
        <polygon points="29,48 41,54 39,58 29,54" fill="#f8fafc"/>
        <polygon points="71,48 59,54 61,58 71,54" fill="#f8fafc"/>
        <rect x="40" y="72" width="20" height="5" rx="2" fill="#7c2d12"/>
      `)
    }
  ];

  // Helper for Pokemon artwork with crisp inline SVG fallback
  function pokeUrl(dex) {
    return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${dex}.png`;
  }

  function pokeballFallback(color, number) {
    return svgWrap('#0f172a', color, `
      <circle cx="50" cy="48" r="28" fill="#f8fafc" stroke="#1e293b" stroke-width="3"/>
      <path d="M22 48 A28 28 0 0 1 78 48 Z" fill="${color}" stroke="#1e293b" stroke-width="3"/>
      <line x1="22" y1="48" x2="78" y2="48" stroke="#1e293b" stroke-width="4"/>
      <circle cx="50" cy="48" r="9" fill="#f8fafc" stroke="#1e293b" stroke-width="4"/>
      <text x="50" y="90" text-anchor="middle" fill="#e2e8f0" font-size="11" font-weight="700">#${number}</text>
    `);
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
    svg: pokeballFallback(p.color, String(p.dex).padStart(3, '0'))
  }));

  // Classic Fruits theme — 12 symbols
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
      name: 'Classic Arcade',
      shortName: 'Classic',
      badge: 'OG MODE',
      tagline: 'Fresh & Crisp Memory Pairs',
      catchphrase: 'Ready, set, match!',
      musicLabel: 'Arcade Groove',
      accent: '#3b82f6',
      secondary: '#06b6d4',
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
