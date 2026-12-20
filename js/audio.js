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

  // Light breezy groove for Classic Arcade
  const CLASSIC_SEQ = {
    tempo: 118,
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

      // Pause/resume music cleanly when tab visibility changes to prevent lag buildup
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          this.stopMusic();
        } else if (this.musicEnabled) {
          this.startMusic();
        }
      });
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
        this.musicGain.gain.value = 0.15;
        this.musicGain.connect(this.masterGain);

        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = 0.34;
        this.sfxGain.connect(this.masterGain);

        const bufferSize = Math.floor(this.ctx.sampleRate * 0.2);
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
        if (this.musicEnabled && !document.hidden) this.startMusic();
      }
    }

    toggleMusic() {
      this.musicEnabled = !this.musicEnabled;
      if (this.musicEnabled) {
        this.ensureContext();
        if (!document.hidden) this.startMusic();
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

    playTone(freq, duration, { type = 'triangle', gain = 0.24, target = 'sfx', delay = 0, filterFreq = null, slideTo = null } = {}) {
      const ctx = this.ensureContext();
      if (!ctx || !freq || document.hidden) return;
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      let filter = null;

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
      }

      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(gain, now + Math.min(0.025, duration * 0.2));
      env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      let last = osc;
      if (filterFreq) {
        filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(filterFreq, now);
        osc.connect(filter);
        last = filter;
      }

      last.connect(env);
      env.connect(target === 'music' ? this.musicGain : this.sfxGain);

      // Explicitly disconnect nodes once finished to keep long sessions fast & leak-free
      osc.onended = () => {
        try {
          osc.disconnect();
          if (filter) filter.disconnect();
          env.disconnect();
        } catch (_err) {
          // Safe cleanup
        }
      };

      osc.start(now);
      osc.stop(now + duration + 0.03);
    }

    playPercussion(kind = 'kick', delay = 0, volume = 0.22) {
      const ctx = this.ensureContext();
      if (!ctx || !this.noiseBuffer || document.hidden) return;
      const now = ctx.currentTime + delay;

      if (kind === 'kick') {
        const osc = ctx.createOscillator();
        const env = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(125, now);
        osc.frequency.exponentialRampToValueAtTime(38, now + 0.15);
        env.gain.setValueAtTime(volume, now);
        env.gain.exponentialRampToValueAtTime(0.0001, now + 0.17);
        osc.connect(env);
        env.connect(this.musicGain);
        osc.onended = () => {
          try {
            osc.disconnect();
            env.disconnect();
          } catch (_err) {}
        };
        osc.start(now);
        osc.stop(now + 0.18);
      } else {
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const filter = ctx.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.value = kind === 'snare' ? 950 : 5000;
        const env = ctx.createGain();
        env.gain.setValueAtTime(volume * 0.42, now);
        env.gain.exponentialRampToValueAtTime(0.0001, now + (kind === 'snare' ? 0.1 : 0.045));
        src.connect(filter);
        filter.connect(env);
        env.connect(this.musicGain);
        src.onended = () => {
          try {
            src.disconnect();
            filter.disconnect();
            env.disconnect();
          } catch (_err) {}
        };
        src.start(now);
        src.stop(now + 0.11);
      }
    }

    getSequence(themeId) {
      if (themeId === 'marvel') return MARVEL_SEQ;
      if (themeId === 'pokemon') return POKEMON_SEQ;
      return CLASSIC_SEQ;
    }

    startMusic() {
      if (!this.musicEnabled || this.isPlayingMusic || document.hidden) return;
      const ctx = this.ensureContext();
      if (!ctx) return;

      this.isPlayingMusic = true;
      this.stepIndex = 0;
      this.bassIndex = 0;

      const scheduleNext = () => {
        if (!this.isPlayingMusic || !this.musicEnabled || document.hidden) {
          this.stopMusic();
          return;
        }
        const seq = this.getSequence(this.currentTheme);
        const beatSec = 60 / seq.tempo;

        const [leadNote, leadBeats] = seq.lead[this.stepIndex % seq.lead.length];
        const dur = leadBeats * beatSec;

        if (leadNote && NOTE[leadNote]) {
          if (this.currentTheme === 'marvel') {
            this.playTone(NOTE[leadNote], dur * 0.92, { type: 'sawtooth', gain: 0.24, target: 'music', filterFreq: 1050 });
          } else if (this.currentTheme === 'pokemon') {
            this.playTone(NOTE[leadNote], dur * 0.84, { type: 'square', gain: 0.14, target: 'music', filterFreq: 1750 });
          } else {
            this.playTone(NOTE[leadNote], dur * 0.8, { type: 'triangle', gain: 0.2, target: 'music' });
          }
        }

        const [bassNote] = seq.bass[this.bassIndex % seq.bass.length];
        if (this.stepIndex % 2 === 0 && bassNote && NOTE[bassNote]) {
          this.playTone(NOTE[bassNote], dur * 1.1, {
            type: this.currentTheme === 'marvel' ? 'sawtooth' : 'triangle',
            gain: this.currentTheme === 'marvel' ? 0.26 : 0.19,
            target: 'music',
            filterFreq: 380
          });
          this.playPercussion(this.stepIndex % 4 === 0 ? 'kick' : 'snare', 0, this.currentTheme === 'marvel' ? 0.45 : 0.25);
          this.bassIndex += 1;
        }

        this.stepIndex += 1;
        this.loopTimer = window.setTimeout(scheduleNext, Math.max(160, Math.round(dur * 1000)));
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
        this.playTone(280, 0.08, { type: 'triangle', gain: 0.2, slideTo: 500 });
      } else if (this.currentTheme === 'pokemon') {
        this.playTone(520, 0.075, { type: 'square', gain: 0.11, slideTo: 760, filterFreq: 1900 });
      } else {
        this.playTone(440, 0.065, { type: 'sine', gain: 0.18, slideTo: 600 });
      }
    }

    playMatch(combo = 1) {
      if (!this.sfxEnabled) return;
      const pitchBoost = Math.min(1.45, 1 + (combo - 1) * 0.1);
      if (this.currentTheme === 'pokemon') {
        this.playTone(587.33 * pitchBoost, 0.11, { type: 'square', gain: 0.11, filterFreq: 2100 });
        this.playTone(880 * pitchBoost, 0.14, { type: 'triangle', gain: 0.18, delay: 0.08 });
        this.playTone(1174.66 * pitchBoost, 0.24, { type: 'sine', gain: 0.2, delay: 0.16 });
      } else if (this.currentTheme === 'marvel') {
        this.playTone(329.63 * pitchBoost, 0.18, { type: 'sawtooth', gain: 0.14, filterFreq: 1350 });
        this.playTone(493.88 * pitchBoost, 0.24, { type: 'sawtooth', gain: 0.15, delay: 0.08, filterFreq: 1500 });
        this.playTone(659.25 * pitchBoost, 0.3, { type: 'triangle', gain: 0.2, delay: 0.14 });
      } else {
        this.playTone(523.25 * pitchBoost, 0.11, { type: 'triangle', gain: 0.2 });
        this.playTone(659.25 * pitchBoost, 0.16, { type: 'triangle', gain: 0.22, delay: 0.07 });
      }
    }

    playMismatch() {
      if (!this.sfxEnabled) return;
      this.playTone(220, 0.14, { type: 'sawtooth', gain: 0.11, filterFreq: 560, slideTo: 155 });
      this.playTone(165, 0.16, { type: 'triangle', gain: 0.12, delay: 0.08, slideTo: 120 });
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
        this.playTone(freq, i === notes.length - 1 ? 0.5 : 0.16, {
          type: this.currentTheme === 'marvel' ? 'sawtooth' : 'triangle',
          gain: 0.19,
          delay: i * 0.1,
          filterFreq: 1700
        });
      });

      const theme = MG.THEMES && MG.THEMES[this.currentTheme];
      if (theme && theme.catchphrase) {
        window.setTimeout(() => this.speakCatchphrase(theme.catchphrase), 360);
      }
    }

    playReward() {
      if (!this.sfxEnabled) return;
      [659.25, 880, 1046.5, 1318.5].forEach((freq, i) => {
        this.playTone(freq, 0.2, { type: 'sine', gain: 0.2, delay: i * 0.075 });
      });
    }

    speakCatchphrase(text) {
      if (!this.sfxEnabled || !('speechSynthesis' in window) || document.hidden) return;
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.rate = this.currentTheme === 'pokemon' ? 1.1 : 0.96;
        utter.pitch = this.currentTheme === 'pokemon' ? 1.18 : 0.9;
        utter.volume = 0.85;
        window.speechSynthesis.speak(utter);
      } catch (_err) {
        // Ignore speech synthesis errors on restricted browsers
      }
    }
  }

  MG.audio = new AudioEngine();
})(window);
