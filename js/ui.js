(function (window) {
  'use strict';

  const MG = (window.MemoryGame = window.MemoryGame || {});

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatDate(ts) {
    const d = new Date(ts);
    return d.toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  // Spawn ambient rising particles inside the dynamic background layer
  function seedParticles() {
    const container = document.getElementById('bg-particles');
    if (!container) return;
    container.innerHTML = '';

    const count = 22;
    for (let i = 0; i < count; i += 1) {
      const p = document.createElement('span');
      p.className = 'bg-particle';
      const size = 4 + Math.random() * 8;
      p.style.width = `${size}px`;
      p.style.height = `${size}px`;
      p.style.left = `${Math.random() * 100}%`;
      p.style.setProperty('--dur', `${8 + Math.random() * 10}s`);
      p.style.setProperty('--delay', `${-Math.random() * 12}s`);
      p.style.setProperty('--drift', `${(Math.random() - 0.5) * 90}px`);
      container.appendChild(p);
    }
  }

  // Lightweight canvas confetti burst
  let confettiFrame = null;
  function launchConfetti(themeId) {
    const canvas = document.getElementById('fx-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const palette =
      themeId === 'marvel'
        ? ['#22c55e', '#facc15', '#ef4444', '#86efac', '#ffffff']
        : themeId === 'pokemon'
        ? ['#facc15', '#ef4444', '#38bdf8', '#f8fafc', '#a855f7']
        : ['#38bdf8', '#a78bfa', '#34d399', '#fbbf24', '#f8fafc'];

    const pieces = Array.from({ length: 110 }, () => ({
      x: canvas.width * (0.2 + Math.random() * 0.6),
      y: canvas.height * 0.3,
      vx: (Math.random() - 0.5) * 14,
      vy: -6 - Math.random() * 11,
      size: 6 + Math.random() * 7,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.25,
      color: palette[Math.floor(Math.random() * palette.length)],
      alpha: 1
    }));

    if (confettiFrame) window.cancelAnimationFrame(confettiFrame);

    function step() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = 0;

      pieces.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.34;
        p.rot += p.vRot;
        if (p.y > canvas.height * 0.72) p.alpha -= 0.025;
        if (p.alpha <= 0) return;

        alive += 1;
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66);
        ctx.restore();
      });

      if (alive > 0) {
        confettiFrame = window.requestAnimationFrame(step);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }

    confettiFrame = window.requestAnimationFrame(step);
  }

  function showToast(message, icon = '✨') {
    const stack = document.getElementById('toast-stack');
    if (!stack) return;

    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = `<span>${icon}</span><span>${escapeHtml(message)}</span>`;
    stack.appendChild(el);

    window.setTimeout(() => {
      el.style.transition = 'opacity 250ms ease, transform 250ms ease';
      el.style.opacity = '0';
      el.style.transform = 'translateX(24px)';
      window.setTimeout(() => el.remove(), 260);
    }, 3200);
  }

  function showComboBanner(combo) {
    const el = document.getElementById('combo-float');
    if (!el || combo < 2) return;
    el.textContent = combo >= 4 ? `🔥 UNSTOPPABLE ${combo}× COMBO!` : `⚡ ${combo}× STREAK!`;
    el.classList.remove('show');
    // Force reflow to restart animation cleanly
    void el.offsetWidth;
    el.classList.add('show');
  }

  function refreshHeader() {
    const state = MG.storage.getState();
    const rank = MG.challenges.getRankInfo(state.stats.xp);
    const unclaimed = MG.challenges.getUnclaimedCount();

    const rankIcon = document.getElementById('player-rank-icon');
    const rankTitle = document.getElementById('player-rank-title');
    const xpEl = document.getElementById('player-xp');
    const badge = document.getElementById('challenge-badge');

    if (rankIcon) rankIcon.textContent = rank.current.icon;
    if (rankTitle) rankTitle.textContent = state.equippedTitle || rank.current.title;
    if (xpEl) xpEl.textContent = state.stats.xp.toLocaleString();
    if (badge) {
      badge.textContent = unclaimed;
      badge.classList.toggle('hidden', unclaimed === 0);
    }
  }

  function renderTrendChart(history) {
    const container = document.getElementById('trend-chart');
    if (!container) return;

    const recent = history.slice(0, 12).reverse();
    if (recent.length < 2) {
      container.innerHTML = `<div class="empty-state">Play at least 2 rounds to unlock your score &amp; speed improvement chart!</div>`;
      return;
    }

    const width = 760;
    const height = 180;
    const padX = 36;
    const padY = 24;
    const maxScore = Math.max(...recent.map((g) => g.score), 300);

    const points = recent.map((g, idx) => {
      const x = padX + (idx / (recent.length - 1)) * (width - padX * 2);
      const y = height - padY - (g.score / maxScore) * (height - padY * 2);
      return { x, y, g };
    });

    const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
    const areaPath = `${linePath} L${points[points.length - 1].x.toFixed(1)},${height - padY} L${points[0].x.toFixed(1)},${height - padY} Z`;

    container.innerHTML = `
      <svg viewBox="0 0 ${width} ${height}" class="trend-svg" role="img" aria-label="Score progression line chart">
        <defs>
          <linearGradient id="trend-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--accent)" stop-opacity="0.45"/>
            <stop offset="100%" stop-color="var(--accent)" stop-opacity="0.02"/>
          </linearGradient>
        </defs>
        <line x1="${padX}" y1="${height - padY}" x2="${width - padX}" y2="${height - padY}" stroke="rgba(255,255,255,0.16)" stroke-width="1"/>
        <line x1="${padX}" y1="${padY}" x2="${width - padX}" y2="${padY}" stroke="rgba(255,255,255,0.08)" stroke-dasharray="4 6" stroke-width="1"/>
        <path d="${areaPath}" fill="url(#trend-area)"/>
        <path d="${linePath}" fill="none" stroke="var(--accent)" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
        ${points
          .map(
            (p, idx) => `
          <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="5.5" fill="var(--accent-2)" stroke="#0b1220" stroke-width="2">
            <title>Game #${idx + 1}: ${p.g.score} pts • ${p.g.time}s • ${p.g.accuracy}% acc</title>
          </circle>
          <text x="${p.x.toFixed(1)}" y="${(p.y - 11).toFixed(1)}" text-anchor="middle" fill="#e2e8f0" font-size="11" font-weight="700">${p.g.score}</text>
          <text x="${p.x.toFixed(1)}" y="${height - 6}" text-anchor="middle" fill="#94a3b8" font-size="10">#${idx + 1}</text>
        `
          )
          .join('')}
      </svg>
    `;
  }

  function renderScoreboard() {
    const state = MG.storage.getState();
    const summary = MG.storage.getImprovementSummary();
    const filterTheme = document.getElementById('filter-theme')?.value || 'all';
    const filterDiff = document.getElementById('filter-difficulty')?.value || 'all';

    // Improvement summary cards
    const summaryEl = document.getElementById('improvement-summary');
    if (summaryEl) {
      const scoreDelta = summary.prevAvgScore ? summary.recentAvgScore - summary.prevAvgScore : 0;
      const timeDelta = summary.prevAvgTime ? summary.prevAvgTime - summary.recentAvgTime : 0;
      summaryEl.innerHTML = `
        <div class="stat-tile">
          <div class="stat-tile-label">Total Wins</div>
          <div class="stat-tile-value">${state.stats.totalWins}</div>
          <div class="stat-tile-delta">${state.stats.totalPairsMatched} pairs matched</div>
        </div>
        <div class="stat-tile">
          <div class="stat-tile-label">High Score</div>
          <div class="stat-tile-value">${state.stats.bestScore.toLocaleString()}</div>
          <div class="stat-tile-delta">${scoreDelta > 0 ? `↑ +${scoreDelta} avg vs prev 5` : `Recent avg: ${summary.recentAvgScore}`}</div>
        </div>
        <div class="stat-tile">
          <div class="stat-tile-label">Best Time</div>
          <div class="stat-tile-value">${summary.bestTimeOverall !== null ? `${summary.bestTimeOverall}s` : '--'}</div>
          <div class="stat-tile-delta">${timeDelta > 0 ? `↑ ${timeDelta}s faster recently` : `Recent avg: ${summary.recentAvgTime || 0}s`}</div>
        </div>
        <div class="stat-tile">
          <div class="stat-tile-label">Best Combo</div>
          <div class="stat-tile-value">${state.stats.bestCombo}×</div>
          <div class="stat-tile-delta">Avg acc: ${summary.recentAvgAccuracy || 0}%</div>
        </div>
      `;
    }

    renderTrendChart(state.history);

    // Leaderboard Table
    const lbEl = document.getElementById('leaderboard-table');
    const leaders = MG.storage.getLeaderboard({ theme: filterTheme, difficulty: filterDiff });
    if (lbEl) {
      if (!leaders.length) {
        lbEl.innerHTML = `<div class="empty-state">No records match this filter yet. Win a round to claim #1!</div>`;
      } else {
        lbEl.innerHTML = `
          <table class="data-table">
            <thead>
              <tr>
                <th>Rank</th>
                <th>Theme</th>
                <th>Level</th>
                <th>Score</th>
                <th>Time</th>
                <th>Moves</th>
                <th>Accuracy</th>
                <th>Combo</th>
              </tr>
            </thead>
            <tbody>
              ${leaders
                .map((g, i) => {
                  const theme = MG.THEMES[g.theme] || MG.THEMES.classic;
                  const medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`;
                  return `
                    <tr>
                      <td><span class="rank-medal">${medal}</span></td>
                      <td><span class="theme-pill">${theme.icon} ${escapeHtml(theme.shortName)}</span></td>
                      <td>${escapeHtml(g.difficulty.toUpperCase())}</td>
                      <td><strong>${g.score.toLocaleString()}</strong></td>
                      <td>${g.time}s</td>
                      <td>${g.moves}</td>
                      <td>${g.accuracy}%</td>
                      <td>${g.bestCombo}×</td>
                    </tr>
                  `;
                })
                .join('')}
            </tbody>
          </table>
        `;
      }
    }

    // Match History Table
    const historyEl = document.getElementById('history-table');
    if (historyEl) {
      if (!state.history.length) {
        historyEl.innerHTML = `<div class="empty-state">Your match history will appear here after your first victory.</div>`;
      } else {
        historyEl.innerHTML = `
          <table class="data-table">
            <thead>
              <tr>
                <th>Played</th>
                <th>Theme</th>
                <th>Level</th>
                <th>Score</th>
                <th>Time</th>
                <th>Moves</th>
                <th>Accuracy</th>
                <th>XP Earned</th>
              </tr>
            </thead>
            <tbody>
              ${state.history
                .slice(0, 20)
                .map((g) => {
                  const theme = MG.THEMES[g.theme] || MG.THEMES.classic;
                  return `
                    <tr>
                      <td>${escapeHtml(formatDate(g.timestamp))}</td>
                      <td><span class="theme-pill">${theme.icon} ${escapeHtml(theme.shortName)}</span></td>
                      <td>${escapeHtml(g.difficulty.toUpperCase())}</td>
                      <td><strong>${g.score.toLocaleString()}</strong></td>
                      <td>${g.time}s</td>
                      <td>${g.moves}</td>
                      <td>${g.accuracy}%</td>
                      <td style="color: var(--accent-2); font-weight: 700;">+${g.xpEarned} XP</td>
                    </tr>
                  `;
                })
                .join('')}
            </tbody>
          </table>
        `;
      }
    }
  }

  function renderChallenges(onClaim) {
    const state = MG.storage.getState();
    const { statuses } = MG.challenges.evaluateChallenges();
    const rank = MG.challenges.getRankInfo(state.stats.xp);

    const banner = document.getElementById('rank-banner');
    if (banner) {
      banner.innerHTML = `
        <div class="rank-avatar">${rank.current.icon}</div>
        <div class="rank-body">
          <div class="rank-heading">
            <h2>${escapeHtml(state.equippedTitle || rank.current.title)}</h2>
            <span class="rank-level">Level ${rank.current.level} • ${state.stats.xp.toLocaleString()} XP</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width: ${rank.progress}%"></div>
          </div>
          <div class="rank-caption">
            ${
              rank.next
                ? `${rank.next.minXp - state.stats.xp} XP needed for <strong>${escapeHtml(rank.next.title)}</strong> (${rank.next.icon})`
                : 'Max rank reached! You are a true Doomsday Legend!'
            }
          </div>
        </div>
      `;
    }

    const showcase = document.getElementById('trophy-showcase');
    if (showcase) {
      showcase.innerHTML = statuses
        .map(
          (c) => `
        <div class="trophy-item ${c.claimed || c.completed ? 'unlocked' : ''}">
          <div class="trophy-icon">${c.rewardIcon}</div>
          <div class="trophy-title">${escapeHtml(c.rewardTitle)}</div>
          <div class="trophy-type">${c.claimed ? 'Claimed' : c.completed ? 'Ready!' : c.rewardType}</div>
        </div>
      `
        )
        .join('');
    }

    const grid = document.getElementById('challenges-grid');
    if (grid) {
      grid.innerHTML = statuses
        .map(
          (c) => `
        <div class="challenge-card ${c.completed ? 'completed' : ''} ${c.claimed ? 'claimed' : ''}">
          <div class="challenge-top">
            <div class="challenge-icon">${c.rewardIcon}</div>
            <div class="challenge-info">
              <h3>${escapeHtml(c.title)}</h3>
              <p>${escapeHtml(c.desc)}</p>
            </div>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width: ${c.progressPct}%"></div>
          </div>
          <div class="challenge-footer">
            <span>${c.progressValue}/${c.target} • <span class="xp-tag">+${c.xp} XP</span></span>
            ${
              c.claimed
                ? `<button class="action-btn ghost" disabled>✓ Claimed</button>`
                : c.completed
                ? `<button class="action-btn primary claim-btn" data-claim-id="${c.id}" type="button">Claim Reward</button>`
                : `<span style="color: var(--text-muted); font-weight: 600;">${escapeHtml(c.rewardTitle)}</span>`
            }
          </div>
        </div>
      `
        )
        .join('');

      grid.querySelectorAll('.claim-btn').forEach((btn) => {
        btn.addEventListener('click', () => onClaim(btn.dataset.claimId));
      });
    }
  }

  function showVictoryModal({ theme, record, isNewBest, newlyUnlocked }) {
    const modal = document.getElementById('victory-modal');
    if (!modal) return;

    document.getElementById('victory-icon').textContent = theme.icon;
    document.getElementById('victory-title').textContent = isNewBest ? 'New Record!' : `${theme.shortName} Cleared!`;
    document.getElementById('victory-catchphrase').textContent = theme.catchphrase;

    document.getElementById('victory-stats').innerHTML = `
      <div class="v-stat"><span>Score</span><strong>${record.score.toLocaleString()}</strong></div>
      <div class="v-stat"><span>Time</span><strong>${record.time}s</strong></div>
      <div class="v-stat"><span>Moves / Acc</span><strong>${record.moves} • ${record.accuracy}%</strong></div>
      <div class="v-stat"><span>Reward XP</span><strong>+${record.xpEarned} XP</strong></div>
    `;

    const unlocksEl = document.getElementById('victory-unlocks');
    if (newlyUnlocked && newlyUnlocked.length) {
      unlocksEl.classList.remove('hidden');
      unlocksEl.innerHTML = `
        <strong>🎁 Challenges Completed!</strong>
        ${newlyUnlocked.map((c) => `<div>${c.rewardIcon} ${escapeHtml(c.title)} — <em>${escapeHtml(c.rewardTitle)}</em> (+${c.xp} XP ready to claim!)</div>`).join('')}
      `;
    } else {
      unlocksEl.classList.add('hidden');
    }

    modal.classList.remove('hidden');
  }

  function hideVictoryModal() {
    document.getElementById('victory-modal')?.classList.add('hidden');
  }

  MG.ui = {
    seedParticles,
    launchConfetti,
    showToast,
    showComboBanner,
    refreshHeader,
    renderScoreboard,
    renderChallenges,
    showVictoryModal,
    hideVictoryModal
  };
})(window);
