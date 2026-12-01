(function (global) {
  'use strict';

  const Duality = global.Duality;
  const { QUESTIONS, DESIGNS, AudioFX, Canvas } = Duality;

  const DIFFICULTY_CONFIG = {
    easy: { label: 'Easy', dots: 8, hints: 1, retryInPlace: true, showNumbers: true },
    medium: { label: 'Medium', dots: 12, hints: 1, retryInPlace: false, showNumbers: true },
    hard: { label: 'Hard', dots: 16, hints: 0, retryInPlace: false, showNumbers: false }
  };

  const LETTERS = ['A', 'B', 'C', 'D', 'E'];

  const state = {
    p1Name: 'Player 1',
    p2Name: 'Player 2',
    mode: 'pass-and-play',
    difficulty: 'easy',
    designId: 'fox',
    mysteryMode: false,
    pack: 'all',

    qaPairs: [],
    reserveQuestions: [],
    currentAnswerIdx: 0,

    guessQueue: [],
    guessCursor: 0,
    inRedemption: false,
    connectedEdges: 0,
    firstTryHits: 0,
    attemptsByPair: {},
    eliminatedOptions: [],
    hintsRemaining: 1,
    streak: 0,
    bestStreak: 0,
    awaitingNext: false,
    showArtInReveal: true,

    serverAvailable: false,
    roomCode: null,
    roomRole: null,
    pollTimer: null
  };

  // API base URL: local server locally, Render backend in production.
  const hostname = global.location.hostname;
  const isLocalServer =
    hostname === 'localhost' ||
    hostname === '127.0.0.1' ||
    hostname.startsWith('192.168.');

  const API_BASE_URL = isLocalServer
    ? ''
    : 'https://duality-connect-the-dots.onrender.com';

  const $ = (id) => document.getElementById(id);

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function getDesign(id) {
    return DESIGNS.find((d) => d.id === id) || DESIGNS[0];
  }

  function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach((el) => el.classList.remove('active'));
    const target = $(screenId);
    if (target) target.classList.add('active');

    const isSetup = screenId === 'screen-setup';
    $('btn-restart-top').classList.toggle('hidden', isSetup);
    global.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function stopPolling() {
    if (state.pollTimer) {
      clearInterval(state.pollTimer);
      state.pollTimer = null;
    }
  }

  // ==================== SERVER HEALTH & ROOM API ====================

  async function checkServerHealth() {
    if (global.location.protocol === 'file:') {
      state.serverAvailable = false;
      return false;
    }

    try {
      const res = await fetch(`${API_BASE_URL}/api/health`, {
        cache: 'no-store'
      });

      const data = await res.json();
      state.serverAvailable = Boolean(data && data.ok);
    } catch (_) {
      state.serverAvailable = false;
    }

    return state.serverAvailable;
  }

  async function apiCreateRoom() {
    const res = await fetch(`${API_BASE_URL}/api/rooms`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        status: 'answering',
        p1Name: state.p1Name,
        p2Name: state.p2Name,
        difficulty: state.difficulty,
        designId: state.designId,
        mysteryMode: state.mysteryMode,
        pack: state.pack,
        qaPairs: []
      })
    });

    if (!res.ok) throw new Error('Failed to create room');
    return res.json();
  }

  async function apiGetRoom(code) {
    const res = await fetch(
      `${API_BASE_URL}/api/rooms/${encodeURIComponent(code)}`,
      { cache: 'no-store' }
    );

    if (!res.ok) throw new Error('Room not found');
    return res.json();
  }

  async function apiUpdateRoom(code, patch) {
    const res = await fetch(
      `${API_BASE_URL}/api/rooms/${encodeURIComponent(code)}`,
      {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch)
      }
    );

    if (!res.ok) throw new Error('Failed to update room');
    return res.json();
  }

  // ==================== SETUP RENDERING ====================

  function renderDesignGrid() {
    const grid = $('design-grid');
    grid.innerHTML = '';

    DESIGNS.forEach((design, idx) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `design-card${design.id === state.designId ? ' active' : ''}`;
      card.dataset.designId = design.id;
      card.setAttribute('role', 'radio');
      card.setAttribute('aria-checked', String(design.id === state.designId));

      const thumb = document.createElement('div');
      thumb.className = 'design-thumb';
      Canvas.renderThumbnail(thumb, design, state.mysteryMode);

      const name = document.createElement('div');
      name.className = 'design-card-name';
      name.textContent = state.mysteryMode
        ? `Mystery Picture #${idx + 1}`
        : design.name;

      const tag = document.createElement('div');
      tag.className = 'design-card-tag';
      tag.textContent = state.mysteryMode
        ? 'Hidden until complete'
        : design.theme;

      card.appendChild(thumb);
      card.appendChild(name);
      card.appendChild(tag);

      card.addEventListener('click', () => {
        state.designId = design.id;
        renderDesignGrid();
      });

      grid.appendChild(card);
    });
  }

  function syncNamesFromInputs() {
    const p1 = $('input-p1-name').value.trim();
    const p2 = $('input-p2-name').value.trim();

    state.p1Name = p1 || 'Player 1';
    state.p2Name = p2 || 'Player 2';
  }

  function pickQuestionsForRound() {
    const cfg = DIFFICULTY_CONFIG[state.difficulty];
    const needed = cfg.dots;

    const sameDiff = QUESTIONS.filter(
      (q) => q.difficulty === state.difficulty
    );

    const primaryPool = state.pack === 'all'
      ? sameDiff
      : sameDiff.filter((q) => q.category === state.pack);

    const secondaryPool = state.pack === 'all'
      ? []
      : sameDiff.filter((q) => q.category !== state.pack);

    const combined = shuffle(primaryPool).concat(shuffle(secondaryPool));
    const selected = combined.slice(0, needed);

    state.reserveQuestions = combined.slice(needed);

    state.qaPairs = selected.map((q) => ({
      question: q,
      answerIndex: null
    }));
  }

  // ==================== PHASE 1: ANSWER ====================

  function startAnswerPhase() {
    stopPolling();
    pickQuestionsForRound();
    state.currentAnswerIdx = 0;

    $('ans-p1-label').textContent = state.p1Name;
    $('ans-p2-label').textContent = state.p2Name;
    $('ans-p2-side').textContent = state.p2Name;
    $('ans-diff-label').textContent =
      DIFFICULTY_CONFIG[state.difficulty].label;
    $('ans-total-dots').textContent = String(state.qaPairs.length);

    renderAnswerQuestion();
    showScreen('screen-answer');
  }

  function renderAnswerQuestion() {
    const total = state.qaPairs.length;
    const idx = state.currentAnswerIdx;
    const pair = state.qaPairs[idx];
    const q = pair.question;

    $('ans-progress-text').textContent = `Question ${idx + 1} of ${total}`;
    $('ans-progress-fill').style.width =
      `${((idx + 1) / total) * 100}%`;
    $('ans-q-category').textContent =
      q.category.charAt(0).toUpperCase() + q.category.slice(1);
    $('ans-q-dot-tag').textContent = `Unlocks Dot #${idx + 1}`;
    $('ans-q-prompt').textContent = q.prompt;

    const optsEl = $('ans-options');
    optsEl.innerHTML = '';

    q.options.forEach((optText, optIdx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'option-btn';
      btn.innerHTML =
        `<span class="option-key">${LETTERS[optIdx]}</span><span></span>`;
      btn.querySelector('span:last-child').textContent = optText;

      btn.addEventListener('click', () => handleAnswerChoice(optIdx, btn));
      optsEl.appendChild(btn);
    });

    $('btn-swap-question').disabled =
      state.reserveQuestions.length === 0;

    Canvas.renderAnswerPreview(
      $('ans-mini-canvas'),
      getDesign(state.designId),
      state.difficulty,
      idx
    );
  }

  function handleAnswerChoice(optIdx, btnEl) {
    const allBtns = $('ans-options').querySelectorAll('.option-btn');
    allBtns.forEach((b) => { b.disabled = true; });

    btnEl.classList.add('selected-p1');
    state.qaPairs[state.currentAnswerIdx].answerIndex = optIdx;

    AudioFX.playLock();

    setTimeout(() => {
      if (state.currentAnswerIdx + 1 < state.qaPairs.length) {
        state.currentAnswerIdx += 1;
        renderAnswerQuestion();
      } else {
        finishAnswerPhase();
      }
    }, 240);
  }

  function swapCurrentQuestion() {
    if (state.reserveQuestions.length === 0) return;

    const replacement = state.reserveQuestions.shift();
    const oldQ = state.qaPairs[state.currentAnswerIdx].question;

    state.qaPairs[state.currentAnswerIdx] = {
      question: replacement,
      answerIndex: null
    };

    if (oldQ && !oldQ.isCustom) {
      state.reserveQuestions.push(oldQ);
    }

    renderAnswerQuestion();
  }

  async function finishAnswerPhase() {
    $('handoff-p2-name').textContent = state.p2Name;
    $('btn-p2-name').textContent = state.p2Name;

    if (state.mode === 'live-room' && state.roomCode) {
      $('handoff-title').textContent = 'Answers Synced to Room!';
      $('handoff-desc').textContent =
        `${state.p2Name} can join from their device using the room code below.`;
      $('handoff-room-box').classList.remove('hidden');
      $('handoff-room-code').textContent = state.roomCode;
      $('handoff-pass-actions').classList.add('hidden');

      try {
        await apiUpdateRoom(state.roomCode, {
          status: 'ready',
          qaPairs: state.qaPairs
        });
      } catch (_) {
        // Fallback info if network drops
      }

      showScreen('screen-handoff');
      startHostRoomPolling();
    } else {
      $('handoff-title').textContent = 'Answers Locked In!';
      $('handoff-desc').innerHTML =
        `Pass the device to <strong>${escapeHtml(state.p2Name)}</strong>. Keep those answers secret—it's time to connect the dots!`;

      $('handoff-room-box').classList.add('hidden');
      $('handoff-pass-actions').classList.remove('hidden');

      showScreen('screen-handoff');
    }
  }

  function startHostRoomPolling() {
    stopPolling();

    state.pollTimer = setInterval(async () => {
      if (!state.roomCode) return;

      try {
        const { room } = await apiGetRoom(state.roomCode);
        const statusEl = $('handoff-live-status');

        if (room.status === 'guessing' && room.guessState) {
          const total = state.qaPairs.length;
          statusEl.textContent =
            `${state.p2Name} is guessing! (${room.guessState.connectedEdges || 0} / ${total} dots connected)`;
        } else if (room.status === 'complete' && room.guessState) {
          stopPolling();

          state.connectedEdges = room.guessState.connectedEdges;
          state.firstTryHits = room.guessState.firstTryHits;
          state.bestStreak = room.guessState.bestStreak;
          state.attemptsByPair = room.guessState.attemptsByPair || {};

          openRevealScreen();
        }
      } catch (_) {
        // Ignore transient poll hiccups
      }
    }, 1500);
  }

  function startGuestWaitingPolling() {
    stopPolling();

    $('handoff-title').textContent =
      `Connected to ${state.p1Name}'s Room`;
    $('handoff-desc').textContent =
      `Waiting for ${state.p1Name} to finish answering their questions...`;
    $('handoff-room-box').classList.remove('hidden');
    $('handoff-room-code').textContent = state.roomCode;
    $('handoff-live-status').textContent = 'Checking room status...';
    $('handoff-pass-actions').classList.add('hidden');

    showScreen('screen-handoff');

    state.pollTimer = setInterval(async () => {
      if (!state.roomCode) return;

      try {
        const { room } = await apiGetRoom(state.roomCode);

        if (room.status === 'ready' || room.status === 'guessing') {
          stopPolling();
          state.qaPairs = room.qaPairs;
          startGuessPhase();
        }
      } catch (_) {
        // Ignore transient poll errors
      }
    }, 1500);
  }

  // ==================== PHASE 2: GUESS & CONNECT ====================

  function startGuessPhase() {
    stopPolling();

    const cfg = DIFFICULTY_CONFIG[state.difficulty];

    state.guessQueue = state.qaPairs.map((_, i) => i);
    state.guessCursor = 0;
    state.inRedemption = false;
    state.connectedEdges = 0;
    state.firstTryHits = 0;
    state.attemptsByPair = {};
    state.eliminatedOptions = [];
    state.hintsRemaining = cfg.hints;
    state.streak = 0;
    state.bestStreak = 0;
    state.awaitingNext = false;

    $('guess-p2-label').textContent = state.p2Name;
    $('guess-p1-ref').textContent = state.p1Name;

    const design = getDesign(state.designId);
    $('canvas-design-label').textContent =
      state.mysteryMode ? 'Mystery Constellation' : design.name;

    updateGuessHud();
    renderGuessCanvas(false);
    renderGuessQuestion();
    showScreen('screen-guess');
  }

  function updateGuessHud() {
    const total = state.qaPairs.length;

    $('guess-streak-pill').textContent = `🔥 Streak: ${state.streak}`;
    $('guess-dots-pill').textContent =
      `✨ ${state.connectedEdges} / ${total} Dots`;

    $('guess-redemption-pill').classList.toggle(
      'hidden',
      !state.inRedemption
    );

    const nextTarget = state.connectedEdges < total
      ? ((state.connectedEdges + 1) % total) + 1
      : total;

    $('canvas-next-dot-label').textContent =
      state.connectedEdges >= total
        ? 'Complete!'
        : `Next: Dot #${nextTarget}`;

    const hintBtn = $('btn-use-hint');
    const cfg = DIFFICULTY_CONFIG[state.difficulty];

    if (cfg.hints === 0) {
      hintBtn.classList.add('hidden');
    } else {
      hintBtn.classList.remove('hidden');
      $('hint-count').textContent = String(state.hintsRemaining);
      hintBtn.disabled =
        state.hintsRemaining <= 0 || state.awaitingNext;
    }
  }

  function renderGuessCanvas(animateLast) {
    const cfg = DIFFICULTY_CONFIG[state.difficulty];

    Canvas.renderGameCanvas($('main-canvas-container'), {
      design: getDesign(state.designId),
      difficulty: state.difficulty,
      connectedEdges: state.connectedEdges,
      animateLast,
      showRevealArt: false,
      showNumbers: cfg.showNumbers
    });
  }

  function renderGuessQuestion() {
    const pairIdx = state.guessQueue[state.guessCursor];
    const pair = state.qaPairs[pairIdx];
    const q = pair.question;
    const totalInPass = state.guessQueue.length;

    state.awaitingNext = false;
    state.eliminatedOptions = [];

    if (state.inRedemption) {
      const wrongIndices = q.options
        .map((_, idx) => idx)
        .filter((idx) => idx !== pair.answerIndex);

      state.eliminatedOptions = shuffle(wrongIndices)
        .slice(0, Math.max(1, q.options.length - 2));
    }

    $('guess-q-category').textContent =
      q.category.charAt(0).toUpperCase() + q.category.slice(1);

    $('guess-q-number').textContent = state.inRedemption
      ? `Redemption ${state.guessCursor + 1} of ${totalInPass}`
      : `Question ${state.guessCursor + 1} of ${totalInPass}`;

    $('guess-q-prompt').textContent = q.prompt;

    const feedback = $('guess-feedback');
    feedback.classList.add('hidden');
    feedback.className = 'feedback-banner hidden';

    $('btn-next-question').classList.add('hidden');

    const optsEl = $('guess-options');
    optsEl.innerHTML = '';

    q.options.forEach((optText, optIdx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'option-btn';
      btn.dataset.optIdx = String(optIdx);
      btn.innerHTML =
        `<span class="option-key">${LETTERS[optIdx]}</span><span></span>`;
      btn.querySelector('span:last-child').textContent = optText;

      if (state.eliminatedOptions.includes(optIdx)) {
        btn.disabled = true;
        btn.classList.add('eliminated');
      }

      btn.addEventListener('click', () =>
        handleGuessSelection(optIdx, btn)
      );

      optsEl.appendChild(btn);
    });

    updateGuessHud();
  }

  function handleGuessSelection(optIdx, btnEl) {
    if (state.awaitingNext) return;

    const cfg = DIFFICULTY_CONFIG[state.difficulty];
    const pairIdx = state.guessQueue[state.guessCursor];
    const pair = state.qaPairs[pairIdx];
    const isCorrect = optIdx === pair.answerIndex;

    if (!state.attemptsByPair[pairIdx]) {
      state.attemptsByPair[pairIdx] = {
        firstAttemptWrong: false,
        guessedIndex: optIdx
      };
    }

    const feedback = $('guess-feedback');

    if (isCorrect) {
      $('guess-options')
        .querySelectorAll('.option-btn')
        .forEach((b) => { b.disabled = true; });

      btnEl.classList.add('correct');

      const record = state.attemptsByPair[pairIdx];

      if (!record.firstAttemptWrong && !state.inRedemption) {
        state.firstTryHits += 1;
        state.streak += 1;
        state.bestStreak = Math.max(
          state.bestStreak,
          state.streak
        );
      }

      record.guessedIndex = optIdx;

      state.connectedEdges += 1;

      AudioFX.playConnect(state.connectedEdges - 1);
      renderGuessCanvas(true);
      updateGuessHud();
      syncGuestProgress();

      const total = state.qaPairs.length;

      if (state.connectedEdges >= total) {
        feedback.textContent =
          'Spot on! Final dot connected — revealing your picture!';
        feedback.className = 'feedback-banner success';
        feedback.classList.remove('hidden');

        $('canvas-caption').textContent =
          'All dots connected! Unlocking artwork...';

        state.awaitingNext = true;

        setTimeout(() => {
          completeRound();
        }, 1050);

        return;
      }

      feedback.textContent =
        `Spot on! Dot connected (${state.connectedEdges} / ${total}).`;
      feedback.className = 'feedback-banner success';
      feedback.classList.remove('hidden');

      $('canvas-caption').textContent =
        `Line ${state.connectedEdges} drawn! Keep going!`;

      state.awaitingNext = true;
      $('btn-next-question').textContent = 'Next Dot →';
      $('btn-next-question').classList.remove('hidden');

      updateGuessHud();
      return;
    }

    // Wrong guess
    AudioFX.playMiss();
    state.streak = 0;

    state.attemptsByPair[pairIdx].firstAttemptWrong = true;
    state.attemptsByPair[pairIdx].guessedIndex = optIdx;

    btnEl.classList.add('wrong');
    btnEl.disabled = true;

    if (cfg.retryInPlace || state.inRedemption) {
      state.eliminatedOptions.push(optIdx);

      setTimeout(() => {
        btnEl.classList.remove('wrong');
        btnEl.classList.add('eliminated');
      }, 320);

      feedback.textContent =
        'Not quite! That option is crossed off—try another choice to connect the dot.';
      feedback.className = 'feedback-banner info';
      feedback.classList.remove('hidden');

      updateGuessHud();
    } else {
      $('guess-options')
        .querySelectorAll('.option-btn')
        .forEach((b) => { b.disabled = true; });

      feedback.textContent =
        'Close! Saved for the Redemption round at the end so you can still complete the picture.';
      feedback.className = 'feedback-banner error';
      feedback.classList.remove('hidden');

      state.awaitingNext = true;
      $('btn-next-question').textContent = 'Continue →';
      $('btn-next-question').classList.remove('hidden');

      updateGuessHud();
    }
  }

  function advanceGuessStep() {
    if (state.guessCursor + 1 < state.guessQueue.length) {
      state.guessCursor += 1;
      renderGuessQuestion();
      return;
    }

    const total = state.qaPairs.length;

    if (state.connectedEdges < total) {
      const missedIndices = state.qaPairs
        .map((_, idx) => idx)
        .filter((idx) => {
          const rec = state.attemptsByPair[idx];
          return !rec ||
            rec.guessedIndex !== state.qaPairs[idx].answerIndex;
        });

      if (missedIndices.length > 0) {
        state.inRedemption = true;
        state.guessQueue = missedIndices;
        state.guessCursor = 0;
        renderGuessQuestion();
        return;
      }
    }

    completeRound();
  }

  function useHint() {
    if (state.hintsRemaining <= 0 || state.awaitingNext) return;

    const pairIdx = state.guessQueue[state.guessCursor];
    const pair = state.qaPairs[pairIdx];

    const availableWrong = pair.question.options
      .map((_, idx) => idx)
      .filter((idx) =>
        idx !== pair.answerIndex &&
        !state.eliminatedOptions.includes(idx)
      );

    if (availableWrong.length === 0) return;

    const toEliminate =
      availableWrong[Math.floor(Math.random() * availableWrong.length)];

    state.eliminatedOptions.push(toEliminate);
    state.hintsRemaining -= 1;

    const btn = $('guess-options').querySelector(
      `[data-opt-idx="${toEliminate}"]`
    );

    if (btn) {
      btn.disabled = true;
      btn.classList.add('eliminated');
    }

    updateGuessHud();
  }

  async function syncGuestProgress(isComplete = false) {
    if (state.mode !== 'live-room' || !state.roomCode) return;

    try {
      await apiUpdateRoom(state.roomCode, {
        status: isComplete ? 'complete' : 'guessing',
        guessState: {
          connectedEdges: state.connectedEdges,
          firstTryHits: state.firstTryHits,
          bestStreak: state.bestStreak,
          attemptsByPair: state.attemptsByPair
        }
      });
    } catch (_) {
      // Keep local game smooth even if network fails
    }
  }

  // ==================== PHASE 3: REVEAL ====================

  function completeRound() {
    syncGuestProgress(true);
    openRevealScreen();
  }

  function openRevealScreen() {
    AudioFX.playReveal();

    const design = getDesign(state.designId);
    const total = state.qaPairs.length;
    const accuracy = total > 0
      ? Math.round((state.firstTryHits / total) * 100)
      : 100;

    let rank = 'Mystery Explorers';

    if (accuracy >= 90) rank = 'Twin Stars';
    else if (accuracy >= 75) rank = 'Kindred Spirits';
    else if (accuracy >= 50) rank = 'Warm Companions';

    $('reveal-title').textContent = design.name;
    $('reveal-subtitle').textContent = design.subtitle;
    $('reveal-accuracy').textContent = `${accuracy}%`;
    $('reveal-rank').textContent = rank;
    $('reveal-summary-line').textContent =
      `${state.firstTryHits} of ${total} first-try matches`;
    $('reveal-diff').textContent =
      DIFFICULTY_CONFIG[state.difficulty].label;
    $('reveal-dots').textContent =
      `${state.connectedEdges} / ${total}`;
    $('reveal-streak').textContent = String(state.bestStreak);

    state.showArtInReveal = true;

    $('btn-toggle-art-mode').textContent =
      '✨ View Dot Lines Only';

    renderRevealCanvas();
    renderRecapList();
    showScreen('screen-reveal');
  }

  function renderRevealCanvas() {
    Canvas.renderGameCanvas($('reveal-canvas-container'), {
      design: getDesign(state.designId),
      difficulty: state.difficulty,
      connectedEdges: state.qaPairs.length,
      animateLast: false,
      showRevealArt: state.showArtInReveal,
      showNumbers: false
    });
  }

  function renderRecapList() {
    const list = $('reveal-recap-list');
    list.innerHTML = '';

    state.qaPairs.forEach((pair, idx) => {
      const rec = state.attemptsByPair[idx];
      const firstHit = rec && !rec.firstAttemptWrong;
      const ansText =
        pair.question.options[pair.answerIndex] || '—';

      const item = document.createElement('div');
      item.className = 'recap-item';

      item.innerHTML = `
        <div class="recap-item-q">${idx + 1}. ${escapeHtml(pair.question.prompt)}</div>
        <div class="recap-item-a">
          <span>${escapeHtml(state.p1Name)}: <strong>${escapeHtml(ansText)}</strong></span>
          <span class="${firstHit ? 'recap-hit' : 'recap-miss'}">${firstHit ? '✓ First Try' : '★ Connected on Retry'}</span>
        </div>
      `;

      list.appendChild(item);
    });
  }

  function downloadKeepsakeSvg() {
    const design = getDesign(state.designId);
    const total = state.qaPairs.length || 1;
    const accuracy =
      Math.round((state.firstTryHits / total) * 100);

    const svg = Canvas.buildDownloadableSvg(
      design,
      state.difficulty,
      state.p1Name,
      state.p2Name,
      accuracy
    );

    const blob = new Blob([svg], {
      type: 'image/svg+xml;charset=utf-8'
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download =
      `duality-${design.id}-${state.difficulty}.svg`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 500);
  }

  // ==================== CUSTOM QUESTION MODAL ====================

  function openCustomQuestionModal() {
    $('custom-q-text').value = '';

    ['0', '1', '2', '3'].forEach((n) => {
      $(`custom-opt-${n}`).value = '';
    });

    $('modal-custom-q').classList.remove('hidden');
    $('custom-q-text').focus();
  }

  function closeCustomQuestionModal() {
    $('modal-custom-q').classList.add('hidden');
  }

  function saveCustomQuestion() {
    const prompt = $('custom-q-text').value.trim();

    const opts = ['0', '1', '2', '3']
      .map((n) => $(`custom-opt-${n}`).value.trim())
      .filter(Boolean);

    if (!prompt || opts.length < 3) {
      alert('Please enter a question and at least 3 answer choices.');
      return;
    }

    state.qaPairs[state.currentAnswerIdx] = {
      question: {
        id: `custom-${Date.now()}`,
        difficulty: state.difficulty,
        category: 'custom',
        prompt,
        options: opts,
        isCustom: true
      },
      answerIndex: null
    };

    closeCustomQuestionModal();
    renderAnswerQuestion();
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // ==================== EVENT WIRING ====================

  function bindEvents() {
    // Sound toggle
    $('btn-sound').addEventListener('click', () => {
      AudioFX.enabled = !AudioFX.enabled;
      $('sound-icon').textContent =
        AudioFX.enabled ? '🔊' : '🔇';
    });

    // How-to modal
    $('btn-how-to').addEventListener('click', () =>
      $('modal-how-to').classList.remove('hidden')
    );

    $('btn-close-howto').addEventListener('click', () =>
      $('modal-how-to').classList.add('hidden')
    );

    $('btn-ok-howto').addEventListener('click', () =>
      $('modal-how-to').classList.add('hidden')
    );

    // Restart top button
    $('btn-restart-top').addEventListener('click', () => {
      stopPolling();
      state.roomCode = null;
      state.roomRole = null;
      $('room-status-pill').classList.add('hidden');
      showScreen('screen-setup');
    });

    // Mode selector
    $('mode-selector').addEventListener('click', async (e) => {
      const btn = e.target.closest('.seg-btn');
      if (!btn) return;

      state.mode = btn.dataset.mode;

      $('mode-selector')
        .querySelectorAll('.seg-btn')
        .forEach((b) => b.classList.remove('active'));

      btn.classList.add('active');

      const panel = $('live-room-panel');

      if (state.mode === 'live-room') {
        panel.classList.remove('hidden');

        const ok = await checkServerHealth();

        $('live-room-server-warning').classList.toggle('hidden', ok);
        $('btn-create-room').disabled = !ok;
        $('btn-join-room').disabled = !ok;
      } else {
        panel.classList.add('hidden');
      }
    });

    // Difficulty selector
    $('difficulty-selector').addEventListener('click', (e) => {
      const card = e.target.closest('.diff-card');
      if (!card) return;

      state.difficulty = card.dataset.diff;

      $('difficulty-selector')
        .querySelectorAll('.diff-card')
        .forEach((c) => c.classList.remove('active'));

      card.classList.add('active');
    });

    // Pack & Mystery Mode
    $('select-pack').addEventListener('change', (e) => {
      state.pack = e.target.value;
    });

    $('toggle-mystery-preview').addEventListener('change', (e) => {
      state.mysteryMode = e.target.checked;
      renderDesignGrid();
    });

    // Surprise Design
    $('btn-random-design').addEventListener('click', () => {
      const others = DESIGNS.filter(
        (d) => d.id !== state.designId
      );

      const pick =
        others[Math.floor(Math.random() * others.length)] || DESIGNS[0];

      state.designId = pick.id;
      renderDesignGrid();
    });

    // Start Game
    $('btn-start-game').addEventListener('click', async () => {
      syncNamesFromInputs();

      if (state.mode === 'live-room') {
        const ok = await checkServerHealth();

        if (!ok) {
          $('live-room-server-warning').classList.remove('hidden');
          return;
        }

        try {
          const { code } = await apiCreateRoom();

          state.roomCode = code;
          state.roomRole = 'host';

          $('room-status-pill').textContent = `Room: ${code}`;
          $('room-status-pill').classList.remove('hidden');
        } catch (err) {
          alert(err.message);
          return;
        }
      } else {
        state.roomCode = null;
        state.roomRole = null;
        $('room-status-pill').classList.add('hidden');
      }

      startAnswerPhase();
    });

    // Live Room buttons
    $('btn-create-room').addEventListener('click', () =>
      $('btn-start-game').click()
    );

    $('btn-join-room').addEventListener('click', async () => {
      const code =
        $('input-room-code').value.trim().toUpperCase();

      if (code.length < 4) {
        alert('Please enter a 4-letter Room Code.');
        return;
      }

      try {
        const { room } = await apiGetRoom(code);

        state.mode = 'live-room';
        state.roomCode = code;
        state.roomRole = 'guest';
        state.p1Name = room.p1Name;
        state.p2Name = room.p2Name;
        state.difficulty = room.difficulty;
        state.designId = room.designId;
        state.mysteryMode = Boolean(room.mysteryMode);
        state.pack = room.pack || 'all';

        $('room-status-pill').textContent = `Room: ${code}`;
        $('room-status-pill').classList.remove('hidden');

        if (room.status === 'answering') {
          startGuestWaitingPolling();
        } else {
          state.qaPairs = room.qaPairs;
          startGuessPhase();
        }
      } catch (_) {
        alert('Room not found. Double-check the 4-letter code.');
      }
    });

    // Answer screen controls
    $('btn-swap-question').addEventListener('click', swapCurrentQuestion);
    $('btn-open-custom').addEventListener('click', openCustomQuestionModal);
    $('btn-close-custom').addEventListener('click', closeCustomQuestionModal);
    $('btn-cancel-custom').addEventListener('click', closeCustomQuestionModal);
    $('btn-save-custom').addEventListener('click', saveCustomQuestion);

    // Handoff screen
    $('btn-begin-guessing').addEventListener('click', startGuessPhase);

    // Guess screen controls
    $('btn-use-hint').addEventListener('click', useHint);
    $('btn-next-question').addEventListener('click', advanceGuessStep);

    // Reveal screen controls
    $('btn-toggle-art-mode').addEventListener('click', () => {
      state.showArtInReveal = !state.showArtInReveal;

      $('btn-toggle-art-mode').textContent =
        state.showArtInReveal
          ? '✨ View Dot Lines Only'
          : '🎨 Show Full Artwork';

      renderRevealCanvas();
    });

    $('btn-download-svg').addEventListener(
      'click',
      downloadKeepsakeSvg
    );

    $('btn-swap-roles').addEventListener('click', () => {
      stopPolling();

      const prevP1 = state.p1Name;
      state.p1Name = state.p2Name;
      state.p2Name = prevP1;

      $('input-p1-name').value = state.p1Name;
      $('input-p2-name').value = state.p2Name;

      const others = DESIGNS.filter(
        (d) => d.id !== state.designId
      );

      const nextDesign =
        others[Math.floor(Math.random() * others.length)] || DESIGNS[0];

      state.designId = nextDesign.id;
      renderDesignGrid();

      if (state.mode === 'live-room') {
        state.mode = 'pass-and-play';
        state.roomCode = null;
        $('room-status-pill').classList.add('hidden');
      }

      startAnswerPhase();
    });

    $('btn-new-setup').addEventListener('click', () => {
      stopPolling();
      state.roomCode = null;
      $('room-status-pill').classList.add('hidden');
      showScreen('screen-setup');
    });
  }

  // ==================== INIT ====================

  function init() {
    renderDesignGrid();
    bindEvents();
    checkServerHealth();
  }

  document.addEventListener('DOMContentLoaded', init);

  // Expose minimal debug/test hook if needed
  global.Duality.AppState = state;

})(window);