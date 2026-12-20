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

  // Spawn a light set of ambient rising particles (disabled visually on Classic via CSS)
  function seedParticles() {
    const container = document.getElementById('bg-particles');
    if (!container) return;
    container.innerHTML = '';

    const count = 9;
    for (let i = 0; i < count; i += 1) {
      const p = document.createElement('span');
      p.className = 'bg-particle';
      const size = 4 + Math.random() * 5;
      p.style.width = `${size}px`;
      p.style.height = `${size}px`;
      p.style.left = `${8 + i * 10 + Math.random() * 5}%`;
      p.style.setProperty('--dur', `${12 + Math.random() * 8}s`);
      p.style.setProperty('--delay', `${-Math.random() * 12}s`);
      p.style.setProperty('--drift', `${(Math.random() - 0.5) * 60}px`);
      container.appendChild(p);
    }
  }

  // Fast, capped canvas confetti burst
  let confettiFrame = null;
  function launchConfetti(themeId) {
    const canvas = document.getElementById('fx-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const palette =
      themeId === 'marvel'
        ? ['#22c55e', '#facc15', '#ef4444', '#86efac']
        : themeId === 'pokemon'
        ? ['#facc15', '#ef4444', '#38bdf8', '#a855f7']
        : ['#2563eb', '#0ea5e9', '#10b981', '#f59e0b'];

    const pieces = Array.from({ length: 56 }, () => ({
      x: canvas.width * (0.25 + Math.random() * 0.5),
      y: canvas.height * 0.28,
      vx: (Math.random() - 0.5) * 13,
      vy: -6 - Math.random() * 10,
      size: 6 + Math.random() * 6,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.22,
      color: palette[Math.floor(Math.random() * palette.length)],
      alpha: 1
    }));

    if (confettiFrame) window.cancelAnimationFrame(confettiFrame);
    const startTime = performance.now();

    function step(now) {
      if (now - startTime > 2600) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        confettiFrame = null;
        return;
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = 0;

      for (let i = 0; i < pieces.length; i += 1) {
        const p = pieces[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.36;
        p.rot += p.vRot;
        if (p.y > canvas.height * 0.68) p.alpha -= 0.032;
        if (p.alpha <= 0) continue;

        alive += 1;
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66);
        ctx.restore();
      }

      if (alive > 0) {
        confettiFrame = window.requestAnimationFrame(step);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        confettiFrame = null;
      }
    }

    confettiFrame = window.requestAnimationFrame(step);
  }

  function showToast(message, icon = '✨') {
    const stack = document.getElementById('toast-stack');
    if (!stack) return;

    // Limit concurrent toasts to avoid clutter
    while (stack.children.length >= 3) {
      stack.firstElementChild.remove();
    }

    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = `<span>${icon}</span><span>${escapeHtml(message)}</span>`;
    stack.appendChild(el);

    window.setTimeout(() => {
      el.remove();
    }, 2800);
  }

  function showComboBanner(combo) {
    const el = document.getElementById('combo-float');
    if (!el || combo < 2) return;
    el.textContent = combo >= 4 ? `🔥 ${combo}× COMBO!` : `⚡ ${combo}× STREAK!`;
    el.classList.remove('show');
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
            <stop offset="0%" stop-color="var(--accent)" stop-opacity="0.35"/>
            <stop offset="100%" stop-color="var(--accent)" stop-opacity="0.02"/>
          </linearGradient>
        </defs>
        <line x1="${padX}" y1="${height - padY}" x2="${width - padX}" y2="${height - padY}" stroke="var(--surface-border)" stroke-width="1"/>
        <path d="${areaPath}" fill="url(#trend-area)"/>
        <path d="${linePath}" fill="none" stroke="var(--accent)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
        ${points
          .map(
            (p, idx) => `
          <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="5" fill="var(--accent-2)" stroke="var(--surface-strong)" stroke-width="2">
            <title>Game #${idx + 1}: ${p.g.score} pts • ${p.g.time}s • ${p.g.accuracy}% acc</title>
          </circle>
          <text x="${p.x.toFixed(1)}" y="${(p.y - 11).toFixed(1)}" text-anchor="middle" fill="var(--text)" font-size="11" font-weight="700">${p.g.score}</text>
          <text x="${p.x.toFixed(1)}" y="${height - 6}" text-anchor="middle" fill="var(--text-muted)" font-size="10">#${idx + 1}</text>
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
                      <td class="xp-tag">+${g.xpEarned} XP</td>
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

  // Render Challenges & Rewards inside the dedicated Challenges Dropdown
  function renderChallengesMenu(onClaim) {
    const container = document.getElementById('challenges-menu');
    if (!container) return;

    const state = MG.storage.getState();
    const { statuses } = MG.challenges.evaluateChallenges();
    const rank = MG.challenges.getRankInfo(state.stats.xp);
    const unlockedCount = statuses.filter((c) => c.claimed || c.completed).length;

    container.innerHTML = `
      <div class="dd-rank-bar">
        <div class="dd-rank-top">
          <strong>${rank.current.icon} ${escapeHtml(state.equippedTitle || rank.current.title)}</strong>
          <span class="dd-rank-xp">Lvl ${rank.current.level} • ${state.stats.xp.toLocaleString()} XP</span>
        </div>
        <div class="progress-track">
          <div class="progress-fill" style="width: ${rank.progress}%"></div>
        </div>
        <div class="dd-rank-sub">
          ${
            rank.next
              ? `${rank.next.minXp - state.stats.xp} XP to <strong>${escapeHtml(rank.next.title)}</strong> • ${unlockedCount}/${statuses.length} trophies`
              : `Max rank achieved! • ${unlockedCount}/${statuses.length} trophies`
          }
        </div>
      </div>

      <div class="dd-trophy-strip">
        ${statuses
          .map(
            (c) => `
          <span class="dd-trophy-pill ${c.claimed || c.completed ? '' : 'locked'}" title="${escapeHtml(c.rewardTitle)}">
            ${c.rewardIcon} ${escapeHtml(c.rewardTitle.split(' ')[0])}
          </span>
        `
          )
          .join('')}
      </div>

      <div class="dd-challenge-list">
        ${statuses
          .map(
            (c) => `
          <div class="dd-challenge-item ${c.completed && !c.claimed ? 'completed' : ''}">
            <div class="dd-ch-head">
              <span class="dd-ch-icon">${c.rewardIcon}</span>
              <div class="dd-ch-copy">
                <div class="dd-ch-title">${escapeHtml(c.title)}</div>
                <div class="dd-ch-desc">${escapeHtml(c.desc)}</div>
              </div>
            </div>
            <div class="progress-track">
              <div class="progress-fill" style="width: ${c.progressPct}%"></div>
            </div>
            <div class="dd-ch-foot">
              <span>${c.progressValue}/${c.target} • <span class="xp-tag">+${c.xp} XP</span></span>
              ${
                c.claimed
                  ? `<span style="color: var(--text-muted); font-weight: 700;">✓ Claimed</span>`
                  : c.completed
                  ? `<button class="dd-claim-btn" type="button" data-claim-id="${c.id}">Claim</button>`
                  : `<span style="color: var(--text-muted);">${escapeHtml(c.rewardTitle)}</span>`
              }
            </div>
          </div>
        `
          )
          .join('')}
      </div>
    `;

    container.querySelectorAll('.dd-claim-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        onClaim(btn.dataset.claimId);
      });
    });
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
        ${newlyUnlocked.map((c) => `<div>${c.rewardIcon} ${escapeHtml(c.title)} — <em>${escapeHtml(c.rewardTitle)}</em> (+${c.xp} XP ready!)</div>`).join('')}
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
    renderChallengesMenu,
    showVictoryModal,
    hideVictoryModal
  };
})(window);
