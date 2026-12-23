# Memory Arena — Marvel Doomsday & Pokémon Edition

An interactive, fast, and animated memory card game built with vanilla **HTML5, CSS3, and JavaScript**. Switch between trending pop-culture themes via a sleek dropdown, enjoy synthesized theme music & voice effects, track your improvement with built-in game analysis and charts, and unlock XP, ranks, and trophies through challenges.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Netlify-00C7B7?style=for-the-badge&logo=netlify&logoColor=white)](https://shiny-pie-152c6f.netlify.app)

> **Play Live:** https://shiny-pie-152c6f.netlify.app

---

## 📸 Screenshots

### Marvel Doomsday — Play Arena
*Real comic portraits, animated Avengers "A" emblem backdrop, metallic green-gold card backs, live HUD, and separate Theme / Challenges dropdowns.*

![Marvel Doomsday Theme](assets/screenshots/marvel-doomsday.jpg)

### Pokémon Legends — Play Arena
*Fan-favorite Pokémon artwork, rotating Pokéball background emblem, Pokéball card backs, and "Gotta Catch 'Em All!" audio effects.*

![Pokémon Legends Theme](assets/screenshots/pokemon-legends.jpg)

### Scoreboard, History & Game Analysis
*Summary KPIs, interactive SVG Performance Improvement Trend chart, filterable Top Leaderboard, and full Match History Log persisted in `localStorage`.*

![Scoreboard and History](assets/screenshots/scoreboard-history.jpg)

### Challenges & Rewards Dropdown
*Dedicated dropdown menu with rank & XP progress bar, trophy pills showcase, 10 arena tasks, and instant reward claiming.*

<p align="center">
  <img src="assets/screenshots/challenges-rewards.png" alt="Challenges and Rewards Dropdown" width="420">
</p>

---

## ✨ Features

### 🎭 Themes (Separate Dropdown Menu)
Switch themes instantly from the **`Theme ▾`** dropdown in the top toolbar:
- **Marvel Doomsday** *(Trending)* — 12 local comic portrait cards (*Doctor Doom, Captain America, Iron Man, Thor, Spider-Man, Hulk, Black Panther, Doctor Strange, Scarlet Witch, Loki, Deadpool, Wolverine*) stored in `assets/marvel/` for instant offline loading, with an animated Avengers **"A"** logo background and emerald/gold card styling.
- **Pokémon Legends** *(Fan Faves)* — 12 popular Pokémon (*Pikachu, Charizard, Mewtwo, Gengar, Eevee, Lucario, Greninja, Squirtle, Bulbasaur, Snorlax, Rayquaza, Jigglypuff*) using official PokéAPI artwork with automatic inline SVG Pokéball fallback, rotating Pokéball backdrop, and Pokéball card backs.
- **Classic Clean** *(Simple Mode)* — Bright, minimalist light-mode theme (`#f1f5f9` backdrop, crisp white cards, royal blue accents) with zero background distractions for ultra-clean gameplay.

### 🎞️ Animations & Performance Optimization
- **Smooth 3D Card Flips** — GPU-accelerated `rotateY` flip transitions (`transform` + `will-change: transform`) with full-bleed portrait framing (`object-fit: cover`) for Marvel cards and padded art framing for Pokémon cards.
- **Interactive Feedback** — Mismatch shake animation, matched card highlight rings, floating combo streak banners (`2×`, `3×`, `4×+`), and capped canvas confetti victory bursts.
- **Theme-Matched Animated Backdrops** — Subtle rotating SVG emblem rings and lightweight rising `translate3d` particles on Marvel and Pokémon (disabled on Classic Clean).
- **Lag-Free Architecture** — Eliminated heavy multi-layer `backdrop-filter` blurs, SVG Gaussian blur filters, and per-card `drop-shadow` filters; automatically pauses background animations, timers, and music loops when the browser tab is hidden (`visibilitychange`).

### 🏆 Scoreboard, History & Game Analysis
Dedicated **Scoreboard & History** tab backed by `localStorage`:
- **KPI Summary Tiles** — Tracks *Total Wins*, *Total Pairs Matched*, *High Score*, *Best Time*, *Best Combo*, *Recent Average Score/Time/Accuracy*, and improvement deltas comparing your last 5 games against the previous 5.
- **Performance Improvement Trend Chart** — Interactive SVG area/line chart plotting your score progression across your recent 12 matches with hover tooltips showing score, time, and accuracy.
- **Top Leaderboard Records** — Ranked by highest score then fastest completion time, with live **Theme** and **Difficulty** dropdown filters (`Easy 4×3`, `Medium 4×4`, `Hard 6×4`).
- **Match History Log** — Full chronological table showing date/time, theme, difficulty, score, completion time, moves, accuracy percentage, and XP earned, plus a **Reset Records** option.

### 🎯 Challenges, Tasks & Rewards (Separate Dropdown Menu)
Access all missions from the **`Challenges ▾`** dropdown (with a live unclaimed reward badge):
- **10 Unlockable Challenges** — *First Victory*, *Earth's Mightiest*, *Gotta Catch 'Em All*, *Combo Streak Hero*, *Speed Demon*, *Precision Memory*, *Multiverse Explorer*, *Doomsday Slayer*, *Unstoppable*, and *High Score Hunter*.
- **XP & 6-Level Rank System** — Level up from **Rookie Trainer** (Lvl 1) to **Doomsday Legend** (Lvl 6).
- **Trophy Strip & Instant Claims** — Track unlocked vs. locked rewards and claim XP, badges, titles, and frames directly inside the dropdown.

### 🔊 Web Audio Music, SFX & Voice Effects
- Zero external audio files — all background music loops and SFX (flip, match, mismatch, combo pitch boost, victory fanfare, reward chime) are synthesized live via the **Web Audio API**.
- Explicit audio node disconnection in `onended` prevents memory/CPU lag over long play sessions.
- Built-in **Web Speech API** theme catchphrase button & victory callouts (*"Avengers, assemble!"* / *"Gotta catch 'em all!"*).
- Persistent **Music On/Off** and **SFX On/Off** toggles saved in `localStorage`.

### 🎮 Difficulty Modes & Scoring
| Level | Grid | Pairs | Score Multiplier | Time Par |
| --- | --- | --- | --- | --- |
| **Easy** | 4×3 | 6 | 1.0× | 35s |
| **Medium** | 4×4 | 8 | 1.4× | 50s |
| **Hard** | 6×4 | 12 | 2.0× | 80s |

Score combines match points, combo streak bonuses, difficulty multiplier, and speed bonus under par time.

---

## 📁 Project Structure

```
Memory_cardgameNi3/
├── index.html                  # App shell, toolbar dropdowns, SVG emblems, views
├── style.css                   # Fast base design system, HUD, cards, dropdowns, tables
├── themes.css                  # Marvel Doomsday, Pokémon Legends, and Classic Clean themes
├── assets/
│   ├── marvel/                 # 12 local comic portrait JPEGs (42–67 KB each)
│   └── screenshots/            # README showcase screenshots
├── js/
│   ├── data.js                 # Theme decks, difficulties, ranks, and challenge definitions
│   ├── audio.js                # Leak-free Web Audio music loops, SFX, and voice callouts
│   ├── storage.js              # localStorage persistence, leaderboard & analytics summary
│   ├── challenges.js           # Challenge evaluation, XP leveling, and reward claiming
│   ├── ui.js                   # Trend chart, scoreboard, challenges dropdown, confetti & toasts
│   └── game.js                 # Core game engine, dropdown wiring, shuffle, combos & shortcuts
└── README.md                   # Project documentation
```

---

## 🚀 Getting Started

### Play Online
Open the live deployment directly in your browser: **[https://shiny-pie-152c6f.netlify.app](https://shiny-pie-152c6f.netlify.app)**

### Run Locally
1. Clone or download this repository.
2. Open `index.html` directly in any modern browser (Chrome, Edge, Firefox, Safari) — no build tools or server required.

```bash
git clone https://github.com/Nitin-Ni03/Memory-Card-Game.git
cd Memory-Card-Game
start index.html
```

---

## ⌨️ Controls & Shortcuts

| Action | Control |
| --- | --- |
| Flip Card | Click / Tap / `Enter` or `Space` |
| Switch Theme | **Theme ▾** dropdown |
| View / Claim Challenges | **Challenges ▾** dropdown |
| New Round | **New Round** button or press `R` |
| Toggle Music / SFX | **Music** and **SFX** buttons |
| Close Dropdowns / Modal | `Esc` or click outside |

---

## 📝 License

Open source and free for personal and educational use.
