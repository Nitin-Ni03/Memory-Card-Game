(function (window) {
  'use strict';

  const MG = (window.MemoryGame = window.MemoryGame || {});

  function getRankInfo(xp) {
    const ranks = MG.RANKS || [];
    let current = ranks[0];
    let next = null;

    for (let i = 0; i < ranks.length; i += 1) {
      if (xp >= ranks[i].minXp) {
        current = ranks[i];
        next = ranks[i + 1] || null;
      }
    }

    const span = next ? next.minXp - current.minXp : 1;
    const progress = next ? Math.min(100, Math.round(((xp - current.minXp) / span) * 100)) : 100;

    return {
      current,
      next,
      xp,
      progress
    };
  }

  function evaluateChallenges() {
    const state = MG.storage.getState();
    const newlyUnlocked = [];

    const statuses = MG.CHALLENGES.map((challenge) => {
      const value = Math.min(challenge.target, Math.max(0, challenge.check(state)));
      const completed = value >= challenge.target;
      const pct = Math.min(100, Math.round((value / challenge.target) * 100));
      const wasUnlocked = state.unlockedChallenges.includes(challenge.id);
      const claimed = state.claimedChallenges.includes(challenge.id);

      if (completed && !wasUnlocked) {
        state.unlockedChallenges.push(challenge.id);
        newlyUnlocked.push(challenge);
      }

      return {
        ...challenge,
        progressValue: value,
        progressPct: pct,
        completed,
        claimed
      };
    });

    if (newlyUnlocked.length) {
      MG.storage.saveState();
    }

    return { statuses, newlyUnlocked };
  }

  function claimReward(challengeId) {
    const state = MG.storage.getState();
    const challenge = MG.CHALLENGES.find((c) => c.id === challengeId);
    if (!challenge) return null;
    if (!state.unlockedChallenges.includes(challengeId)) return null;
    if (state.claimedChallenges.includes(challengeId)) return null;

    state.claimedChallenges.push(challengeId);
    state.stats.xp += challenge.xp;
    if (challenge.rewardType === 'title' || challenge.rewardType === 'badge') {
      state.equippedTitle = challenge.rewardTitle;
    }
    MG.storage.saveState();

    if (MG.audio) MG.audio.playReward();
    return challenge;
  }

  function getUnclaimedCount() {
    const state = MG.storage.getState();
    return state.unlockedChallenges.filter((id) => !state.claimedChallenges.includes(id)).length;
  }

  MG.challenges = {
    getRankInfo,
    evaluateChallenges,
    claimReward,
    getUnclaimedCount
  };
})(window);
