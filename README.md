# Memory Arena — Marvel Doomsday & Pokémon Edition

An interactive, animated memory card game built with vanilla **HTML5, CSS3, and JavaScript** featuring switchable pop-culture themes, Web Audio theme music & sound effects, a Scoreboard & History dashboard with improvement tracking, and a Challenges & Rewards progression system.

## 🌐 Live Demo

Play the project live at **[https://shiny-pie-152c6f.netlify.app](https://shiny-pie-152c6f.netlify.app)**.

## ✨ What's New

### 🎭 3 Dynamic Themes
- **Marvel Doomsday** *(Trending)* — Doctor Doom, Captain America, Iron Man, Thor, Spider-Man, Hulk, Black Panther, Doctor Strange, Scarlet Witch, Loki, Deadpool, and Wolverine with custom inline SVG emblems, an animated **Avengers "A" logo** centerpiece background, drifting emerald/gold embers, and a heroic synthesized anthem.
- **Pokémon Legends** *(Fan Faves)* — Pikachu, Charizard, Mewtwo, Gengar, Eevee, Lucario, Greninja, Squirtle, Bulbasaur, Snorlax, Rayquaza, and Jigglypuff featuring official PokéAPI artwork (with inline SVG Pokéball fallbacks for offline play), an animated rotating Pokéball background, and *"Gotta Catch 'Em All!"* sound & voice effects.
- **Classic Arcade** *(OG Mode)* — Crisp classic fruit pairs with a glowing modern arcade backdrop.

### 🔊 Web Audio Music, SFX & Voice Effects
- Zero external MP3 dependencies — all background music loops and match/mismatch/combo/victory sound effects are synthesized live via the **Web Audio API**.
- Optional **Music** and **SFX** toggles (saved in `localStorage`).
- Theme catchphrase button & victory callouts via the **Web Speech API** (*"Avengers, assemble!"* / *"Gotta catch 'em all!"*).

### 🎨 Creative Animated UI
- 3D springy card flips, hover sheen, combo streak pop-ups, mismatch shakes, match pulse glows, and confetti victory bursts.
- Difficulty selector: **Easy (4×3)**, **Medium (4×4)**, and **Hard (6×4)**.
- Keyboard shortcuts (`R` for New Round, `Esc` to close modals) and `prefers-reduced-motion` support.

### 🏆 Scoreboard, History & Improvement Tracking
- Dedicated **Scoreboard & History** view with personal stats (Total Wins, High Score, Best Time, Best Combo).
- Interactive SVG **Performance Improvement Trend** chart tracking score progression across recent matches.
- Filterable **Top Leaderboard** (by theme and difficulty) and full **Match History Log** persisted in `localStorage`.

### 🎯 Challenges, Tasks & Rewards
- 10 unlockable challenges covering first victory, theme mastery, speed runs, high accuracy, combo streaks, hard mode conquest, and high scores.
- Earn **XP**, level up through 6 ranks (*Rookie Trainer* → *Doomsday Legend*), claim badges/trophies/titles, and show them off in the **Trophy Showcase**.

## 📁 Project Structure

```
Memory_cardgameNi3/
├── index.html          # App shell, SVG theme emblems, multi-view layout
├── style.css           # Base design system, cards, HUD, tables, modals
├── themes.css          # Marvel Doomsday, Pokémon, and Classic visual themes
├── js/
│   ├── data.js         # Theme decks, SVG artwork, difficulties, ranks, challenges
│   ├── audio.js        # Web Audio API music loops, SFX, and voice callouts
│   ├── storage.js      # localStorage persistence, leaderboard & analytics
│   ├── challenges.js   # Challenge evaluation, reward claiming & XP ranking
│   ├── ui.js           # Scoreboard chart, history, challenges, confetti & toasts
│   └── game.js         # Core game loop, shuffle, combos & event wiring
└── README.md           # Project documentation
```

## 🚀 Getting Started

1. Clone or download this repository.
2. Open `index.html` directly in any modern browser (Chrome, Edge, Firefox, Safari) — no build tools or local server required!

```bash
git clone https://github.com/Nitin-Ni03/Memory-Card-Game.git
cd Memory-Card-Game
start index.html
```

## 🎮 Controls & Shortcuts

| Action | Control |
| --- | --- |
| Flip Card | Click / Tap / `Enter` or `Space` |
| New Round | **New Round** button or press `R` |
| Toggle Theme Music | **Music On/Off** button |
| Toggle SFX & Voice | **SFX On/Off** button |
| Close Victory Modal | `Esc` or click backdrop |

## 📝 License

Open source and free for personal and educational use.
