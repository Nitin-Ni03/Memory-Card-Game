(function (window) {
  'use strict';

  const MG = (window.MemoryGame = window.MemoryGame || {});

  const NOTE = {
    C2: 65.41, D2: 73.42, E2: 82.41, F2: 87.31, G2: 98.0, A2: 110.0, B2: 123.47,
    C3: 130.81, D3: 146.83, Eb3: 155.56, E3: 164.81, F3: 174.61, G3: 196.0, Ab3: 207.65, A3: 220.0, Bb3: 233.08, B3: 246.94,
    C4: 261.63, D4: 293.66, Eb4: 311.13, E4: 329.63, F4: 349.23, Gb4: 369.99, G4: 392.0, Ab4: 415.3, A4: 440.0, Bb4: 466.16, B4: 493.88,
    C5: 523.25, D5: 587.33, Eb5: 622.25, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.0, Bb5: 932.33, B5: 987.77, C6: 1046.5
  };

  // Heroic brass-inspired fanfare loop for Marvel Doomsday
  const MARVEL_SEQ = {
    tempo: 112,
    lead: [
      ['E3', 1.5], ['E3', 0.5], ['B3', 1.5], ['A3', 0.5], ['G3', 1], ['E3', 1],
      ['E3', 1.5], ['E3', 0.5], ['C4', 1.5], ['B3', 0.5], ['A3', 2],
      ['E4', 1.5], ['D4', 0.5], ['B3', 1.5], ['A3', 0.5], ['G3', 1], ['A3', 1],
      ['B3', 2.5], ['G3', 0.5], ['A3', 1]
    ],
    bass: [
      ['E2', 2], ['E2', 2], ['G2', 2], ['E2', 2],
      ['C3', 2], ['C3', 2], ['B2', 2], ['A2', 2]
    ]
  };

  // Upbeat adventurous melody loop for Pokemon Legends
  const POKEMON_SEQ = {
    tempo: 138,
    lead: [
      ['E4', 0.5], ['E4', 0.5], ['E4', 1], ['C4', 0.5], ['E4', 0.5], ['G4', 1],
      ['G4', 0.5], ['F4', 0.5], ['E4', 0.5], ['D4', 0.5], ['C4', 1.5], [null, 0.5],
      ['F4', 0.5], ['F4', 0.5], ['A4', 1], ['G4', 0.5], ['F4', 0.5], ['E4', 1],
      ['D4', 0.5], ['E4', 0.5], ['F4', 0.5], ['G4', 0.5], ['G4', 2]
    ],
    bass: [
      ['C3', 1], ['G3', 1], ['C3', 1], ['G3', 1],
      ['A2', 1], ['E3', 1], ['F2', 1], ['C3', 1],
      ['F2', 1], ['C3', 1], ['G2', 1], ['D3', 1]
    ]
  };

  // Breezy upbeat groove for Classic Arcade
  const CLASSIC_SEQ = {
    tempo: 120,
    lead: [
      ['C5', 0.5], ['E5', 0.5], ['G5', 1], ['E5', 0.5], ['D5', 0.5], ['C5', 1],
      ['A4', 0.5], ['C5', 0.5], ['E5', 1], ['D5', 1], ['G4', 1]
    ],
    bass: [
      ['C3', 2], ['G3', 2], ['A2', 2], ['G2', 2]
    ]
  };

  class AudioEngine {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.musicGain = null;
      this.sfxGain = null;
      this.musicEnabled = false;
      this.sfxEnabled = true;
      this.currentTheme = 'marvel';
      this.loopTimer = null;
      this.stepIndex = 0;
      this.bassIndex = 0;
      this.isPlayingMusic = false;
      this.noiseBuffer = null;
    }

    ensureContext() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.85;
        this.masterGain.connect(this.ctx.destination);

        this.musicGain = this.ctx.createGain();
        this.musicGain.gain.value = 0.16;
        this.musicGain.connect(this.masterGain);

        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = 0.35;
        this.sfxGain.connect(this.masterGain);

        // Pre-build short noise buffer for percussion
        const bufferSize = this.ctx.sampleRate * 0.25;
        this.noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = this.noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i += 1) {
          data[i] = Math.random() * 2 - 1;
        }
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    setPreferences({ musicEnabled, sfxEnabled }) {
      if (typeof musicEnabled === 'boolean') this.musicEnabled = musicEnabled;
      if (typeof sfxEnabled === 'boolean') this.sfxEnabled = sfxEnabled;
      if (!this.musicEnabled) {
        this.stopMusic();
      }
    }

    setTheme(themeId) {
      const changed = this.currentTheme !== themeId;
      this.currentTheme = themeId;
      if (changed && this.isPlayingMusic) {
        this.stopMusic();
        if (this.musicEnabled) this.startMusic();
      }
    }

    toggleMusic() {
      this.musicEnabled = !this.musicEnabled;
      if (this.musicEnabled) {
        this.ensureContext();
        this.startMusic();
      } else {
        this.stopMusic();
      }
      return this.musicEnabled;
    }

    toggleSfx() {
      this.sfxEnabled = !this.sfxEnabled;
      if (this.sfxEnabled) this.playFlip();
      return this.sfxEnabled;
    }

    playTone(freq, duration, { type = 'triangle', gain = 0.25, target = 'sfx', delay = 0, filterFreq = null, slideTo = null } = {}) {
      const ctx = this.ensureContext();
      if (!ctx || !freq) return;
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const env = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
      }

      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(gain, now + Math.min(0.03, duration * 0.2));
      env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      let node = osc;
      if (filterFreq) {
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(filterFreq, now);
        osc.connect(filter);
        node = filter;
      }

      node.connect(env);
      env.connect(target === 'music' ? this.musicGain : this.sfxGain);

      osc.start(now);
      osc.stop(now + duration + 0.04);
    }

    playPercussion(kind = 'kick', delay = 0, volume = 0.25) {
      const ctx = this.ensureContext();
      if (!ctx || !this.noiseBuffer) return;
      const now = ctx.currentTime + delay;

      if (kind === 'kick') {
        const osc = ctx.createOscillator();
        const env = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(130, now);
        osc.frequency.exponentialRampToValueAtTime(38, now + 0.16);
        env.gain.setValueAtTime(volume, now);
        env.gain.exponentialRampToValueAtTime(0.0001, now + 0.19);
        osc.connect(env);
        env.connect(this.musicGain);
        osc.start(now);
        osc.stop(now + 0.2);
      } else {
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const filter = ctx.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.value = kind === 'snare' ? 900 : 5000;
        const env = ctx.createGain();
        env.gain.setValueAtTime(volume * 0.45, now);
        env.gain.exponentialRampToValueAtTime(0.0001, now + (kind === 'snare' ? 0.11 : 0.05));
        src.connect(filter);
        filter.connect(env);
        env.connect(this.musicGain);
        src.start(now);
        src.stop(now + 0.12);
      }
    }

    getSequence(themeId) {
      if (themeId === 'marvel') return MARVEL_SEQ;
      if (themeId === 'pokemon') return POKEMON_SEQ;
      return CLASSIC_SEQ;
    }

    startMusic() {
      if (!this.musicEnabled || this.isPlayingMusic) return;
      const ctx = this.ensureContext();
      if (!ctx) return;

      this.isPlayingMusic = true;
      this.stepIndex = 0;
      this.bassIndex = 0;

      const scheduleNext = () => {
        if (!this.isPlayingMusic || !this.musicEnabled) return;
        const seq = this.getSequence(this.currentTheme);
        const beatSec = 60 / seq.tempo;

        const [leadNote, leadBeats] = seq.lead[this.stepIndex % seq.lead.length];
        const dur = leadBeats * beatSec;

        if (leadNote && NOTE[leadNote]) {
          if (this.currentTheme === 'marvel') {
            // Layered heroic brass horn voice
            this.playTone(NOTE[leadNote], dur * 0.94, { type: 'sawtooth', gain: 0.26, target: 'music', filterFreq: 1100 });
            this.playTone(NOTE[leadNote] * 0.5, dur * 0.94, { type: 'sawtooth', gain: 0.18, target: 'music', filterFreq: 650 });
          } else if (this.currentTheme === 'pokemon') {
            this.playTone(NOTE[leadNote], dur * 0.85, { type: 'square', gain: 0.16, target: 'music', filterFreq: 1800 });
            this.playTone(NOTE[leadNote] * 2, dur * 0.5, { type: 'triangle', gain: 0.08, target: 'music' });
          } else {
            this.playTone(NOTE[leadNote], dur * 0.82, { type: 'triangle', gain: 0.22, target: 'music' });
          }
        }

        // Rhythmic bass + drums pulse
        const [bassNote] = seq.bass[this.bassIndex % seq.bass.length];
        if (this.stepIndex % 2 === 0 && bassNote && NOTE[bassNote]) {
          const bassType = this.currentTheme === 'marvel' ? 'sawtooth' : 'triangle';
          this.playTone(NOTE[bassNote], dur * 1.15, {
            type: bassType,
            gain: this.currentTheme === 'marvel' ? 0.28 : 0.2,
            target: 'music',
            filterFreq: 380
          });
          this.playPercussion(this.stepIndex % 4 === 0 ? 'kick' : 'snare', 0, this.currentTheme === 'marvel' ? 0.5 : 0.28);
          this.bassIndex += 1;
        } else if (this.currentTheme === 'pokemon') {
          this.playPercussion('hat', 0, 0.18);
        }

        this.stepIndex += 1;
        this.loopTimer = window.setTimeout(scheduleNext, Math.max(120, dur * 1000));
      };

      scheduleNext();
    }

    stopMusic() {
      this.isPlayingMusic = false;
      if (this.loopTimer) {
        window.clearTimeout(this.loopTimer);
        this.loopTimer = null;
      }
    }

    playFlip() {
      if (!this.sfxEnabled) return;
      if (this.currentTheme === 'marvel') {
        this.playTone(280, 0.09, { type: 'triangle', gain: 0.22, slideTo: 520 });
      } else if (this.currentTheme === 'pokemon') {
        this.playTone(520, 0.08, { type: 'square', gain: 0.12, slideTo: 780, filterFreq: 2000 });
      } else {
        this.playTone(440, 0.07, { type: 'sine', gain: 0.2, slideTo: 620 });
      }
    }

    playMatch(combo = 1) {
      if (!this.sfxEnabled) return;
      const pitchBoost = Math.min(1.5, 1 + (combo - 1) * 0.1);
      if (this.currentTheme === 'pokemon') {
        // Pokeball capture ding-sparkle
        this.playTone(587.33 * pitchBoost, 0.12, { type: 'square', gain: 0.12, filterFreq: 2200 });
        this.playTone(880 * pitchBoost, 0.16, { type: 'triangle', gain: 0.2, delay: 0.09 });
        this.playTone(1174.66 * pitchBoost, 0.28, { type: 'sine', gain: 0.24, delay: 0.18 });
      } else if (this.currentTheme === 'marvel') {
        // Heroic fifth power chord chime
        this.playTone(329.63 * pitchBoost, 0.2, { type: 'sawtooth', gain: 0.15, filterFreq: 1400 });
        this.playTone(493.88 * pitchBoost, 0.26, { type: 'sawtooth', gain: 0.16, delay: 0.08, filterFreq: 1600 });
        this.playTone(659.25 * pitchBoost, 0.34, { type: 'triangle', gain: 0.22, delay: 0.15 });
      } else {
        this.playTone(523.25 * pitchBoost, 0.12, { type: 'triangle', gain: 0.22 });
        this.playTone(659.25 * pitchBoost, 0.18, { type: 'triangle', gain: 0.24, delay: 0.08 });
      }
    }

    playMismatch() {
      if (!this.sfxEnabled) return;
      this.playTone(220, 0.16, { type: 'sawtooth', gain: 0.12, filterFreq: 600, slideTo: 155 });
      this.playTone(165, 0.18, { type: 'triangle', gain: 0.14, delay: 0.09, slideTo: 120 });
    }

    playVictory() {
      if (!this.sfxEnabled) return;
      const notes =
        this.currentTheme === 'pokemon'
          ? [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5]
          : this.currentTheme === 'marvel'
          ? [329.63, 392.0, 493.88, 659.25, 783.99, 987.77]
          : [523.25, 659.25, 783.99, 1046.5];

      notes.forEach((freq, i) => {
        this.playTone(freq, i === notes.length - 1 ? 0.55 : 0.18, {
          type: this.currentTheme === 'marvel' ? 'sawtooth' : 'triangle',
          gain: 0.2,
          delay: i * 0.11,
          filterFreq: 1800
        });
      });

      const theme = MG.THEMES && MG.THEMES[this.currentTheme];
      if (theme && theme.catchphrase) {
        window.setTimeout(() => this.speakCatchphrase(theme.catchphrase), 380);
      }
    }

    playReward() {
      if (!this.sfxEnabled) return;
      [659.25, 880, 1046.5, 1318.5].forEach((freq, i) => {
        this.playTone(freq, 0.22, { type: 'sine', gain: 0.22, delay: i * 0.08 });
      });
    }

    speakCatchphrase(text) {
      if (!this.sfxEnabled || !('speechSynthesis' in window)) return;
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.rate = this.currentTheme === 'pokemon' ? 1.12 : 0.96;
        utter.pitch = this.currentTheme === 'pokemon' ? 1.2 : 0.88;
        utter.volume = 0.85;
        window.speechSynthesis.speak(utter);
      } catch (_err) {
        // Ignore speech synthesis errors on restricted browsers
      }
    }
  }

  MG.audio = new AudioEngine();
})(window);
