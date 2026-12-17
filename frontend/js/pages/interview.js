(async function initInterviewPage() {
  const { apiRequest } = window.InterviewAPI;
  const { initAppShell, showToast, el } = window.InterviewUI;

  const user = await initAppShell('interview');
  if (!user) return;

  const params = new URLSearchParams(window.location.search);
  const sessionId = params.get('sessionId');
  if (!sessionId) {
    window.location.replace('categories.html');
    return;
  }

  const loadingEl = document.getElementById('interview-loading');
  const workspaceEl = document.getElementById('interview-workspace');
  const categoryTitleEl = document.getElementById('interview-category-title');
  const subtopicBadgeEl = document.getElementById('question-subtopic-badge');
  const difficultyBadgeEl = document.getElementById('question-difficulty-badge');
  const counterBadgeEl = document.getElementById('question-counter-badge');
  const timerEl = document.getElementById('countdown-timer');
  const questionTextEl = document.getElementById('question-text');
  const toggleHintBtn = document.getElementById('toggle-hint-btn');
  const hintDrawerEl = document.getElementById('hint-drawer');
  const answerTextarea = document.getElementById('answer-textarea');
  const answerCounterEl = document.getElementById('answer-counter');
  const answeredStatusPill = document.getElementById('answered-status-pill');
  const inlineEvalBanner = document.getElementById('inline-eval-banner');
  const prevBtn = document.getElementById('prev-question-btn');
  const nextBtn = document.getElementById('next-question-btn');
  const submitBtn = document.getElementById('submit-answer-btn');
  const viewFeedbackBtn = document.getElementById('view-feedback-btn');
  const finishSessionBtn = document.getElementById('finish-session-btn');
  const progressFractionEl = document.getElementById('progress-fraction');
  const dotsGridEl = document.getElementById('question-dots-grid');

  let session = null;
  let questions = [];
  let feedbackMap = {};
  let currentIndex = 0;
  let timerInterval = null;
  let secondsLeft = 150;
  let isSubmitting = false;

  function formatTimer(sec) {
    const m = Math.floor(Math.max(0, sec) / 60);
    const s = Math.max(0, sec) % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function updateCounters() {
    const val = answerTextarea.value;
    const words = val.trim() ? val.trim().split(/\s+/).length : 0;
    answerCounterEl.textContent = `${words} words • ${val.length}/3000 chars`;
  }

  function stopTimer() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
  }

  function startTimer() {
    stopTimer();
    const currentQ = questions[currentIndex];
    if (!currentQ || feedbackMap[currentQ.id]) {
      timerEl.textContent = '00:00';
      timerEl.classList.remove('is-warning');
      return;
    }

    secondsLeft = session.timerSeconds || 150;
    timerEl.textContent = formatTimer(secondsLeft);
    timerEl.classList.toggle('is-warning', secondsLeft <= 30);

    timerInterval = setInterval(() => {
      secondsLeft -= 1;
      timerEl.textContent = formatTimer(secondsLeft);
      timerEl.classList.toggle('is-warning', secondsLeft <= 30);

      if (secondsLeft <= 0) {
        stopTimer();
        handleSubmitAnswer(true);
      }
    }, 1000);
  }

  function renderDots() {
    dotsGridEl.replaceChildren();
    const answeredCount = Object.keys(feedbackMap).length;
    progressFractionEl.textContent = `${answeredCount}/${questions.length}`;

    questions.forEach((q, idx) => {
      const btn = el('button', {
        type: 'button',
        className: `q-dot-btn ${idx === currentIndex ? 'is-current' : ''} ${feedbackMap[q.id] ? 'is-answered' : ''}`,
        text: String(idx + 1),
        'aria-label': `Go to question ${idx + 1}${feedbackMap[q.id] ? ' (answered)' : ''}`,
      });
      btn.addEventListener('click', () => {
        currentIndex = idx;
        renderQuestion();
      });
      dotsGridEl.appendChild(btn);
    });
  }

  async function renderQuestion() {
    const q = questions[currentIndex];
    if (!q) return;

    // Also fetch latest question metadata cleanly if hints aren't loaded
    try {
      const qRes = await apiRequest(`/interview/question/${q.id}`);
      if (qRes?.question) {
        questions[currentIndex] = qRes.question;
      }
    } catch (_) {
      // Continue with loaded question payload
    }

    const activeQ = questions[currentIndex];
    subtopicBadgeEl.textContent = activeQ.subtopic;
    difficultyBadgeEl.textContent = activeQ.difficulty;
    counterBadgeEl.textContent = `Question ${currentIndex + 1} of ${questions.length}`;
    questionTextEl.textContent = activeQ.questionText;

    // Hints
    const hints = activeQ.hints || [];
    hintDrawerEl.textContent = hints.length ? `Hint: ${hints.join(' ')}` : 'Hint: Structure your explanation clearly with an example.';
    hintDrawerEl.hidden = true;
    toggleHintBtn.setAttribute('aria-expanded', 'false');
    toggleHintBtn.textContent = '💡 Show Hint';

    // Existing feedback or fresh input
    const existingFb = feedbackMap[activeQ.id];
    if (existingFb) {
      answerTextarea.value = existingFb.submittedAnswer || '';
      answeredStatusPill.hidden = false;
      inlineEvalBanner.className = 'alert-banner alert-success';
      inlineEvalBanner.textContent = `Evaluated Score: ${existingFb.accuracyScore ?? existingFb.score}% (${existingFb.accuracyLabel || existingFb.accuracy}) — ${existingFb.remarks}`;
      inlineEvalBanner.hidden = false;
      viewFeedbackBtn.hidden = false;
      submitBtn.textContent = 'Re-submit Answer';
    } else {
      answerTextarea.value = '';
      answeredStatusPill.hidden = true;
      inlineEvalBanner.hidden = true;
      viewFeedbackBtn.hidden = true;
      submitBtn.textContent = 'Submit Answer';
    }

    updateCounters();
    prevBtn.disabled = currentIndex === 0;
    nextBtn.disabled = currentIndex === questions.length - 1;
    renderDots();
    startTimer();
  }

  async function handleSubmitAnswer(timedOut = false) {
    if (isSubmitting) return;
    const currentQ = questions[currentIndex];
    if (!currentQ) return;

    const answer = answerTextarea.value.trim();
    if (!answer && !timedOut) {
      showToast('Please enter your answer before submitting.', 'error');
      answerTextarea.focus();
      return;
    }

    isSubmitting = true;
    stopTimer();
    submitBtn.disabled = true;
    submitBtn.textContent = timedOut ? 'Time Expired – Evaluating...' : 'Evaluating...';

    try {
      const res = await apiRequest('/interview/submit-answer', {
        method: 'POST',
        body: {
          sessionId: session.id,
          questionId: currentQ.id,
          answer,
          timedOut,
        },
      });

      feedbackMap[currentQ.id] = res.feedback;
      session = { ...session, ...res.session };

      answeredStatusPill.hidden = false;
      inlineEvalBanner.className = timedOut ? 'alert-banner alert-warning' : 'alert-banner alert-success';
      inlineEvalBanner.textContent = `${timedOut ? 'Timer expired. ' : ''}Score: ${res.feedback.score}% (${res.feedback.accuracy}) — ${res.feedback.remarks}`;
      inlineEvalBanner.hidden = false;
      viewFeedbackBtn.hidden = false;
      renderDots();

      showToast(
        timedOut
          ? `Time expired — evaluated at ${res.feedback.score}%`
          : `Answer evaluated: ${res.feedback.score}% (${res.feedback.accuracy})`,
        'success'
      );
    } catch (err) {
      showToast(err.message || 'Could not evaluate answer.', 'error');
    } finally {
      isSubmitting = false;
      submitBtn.disabled = false;
      submitBtn.textContent = 'Re-submit Answer';
    }
  }

  toggleHintBtn.addEventListener('click', () => {
    const isHidden = hintDrawerEl.hidden;
    hintDrawerEl.hidden = !isHidden;
    toggleHintBtn.setAttribute('aria-expanded', isHidden ? 'true' : 'false');
    toggleHintBtn.textContent = isHidden ? '💡 Hide Hint' : '💡 Show Hint';
  });

  answerTextarea.addEventListener('input', updateCounters);

  prevBtn.addEventListener('click', () => {
    if (currentIndex > 0) {
      currentIndex -= 1;
      renderQuestion();
    }
  });

  nextBtn.addEventListener('click', () => {
    if (currentIndex < questions.length - 1) {
      currentIndex += 1;
      renderQuestion();
    }
  });

  submitBtn.addEventListener('click', () => handleSubmitAnswer(false));

  viewFeedbackBtn.addEventListener('click', () => {
    const fb = feedbackMap[questions[currentIndex]?.id];
    if (fb?.id) {
      window.location.href = `feedback.html?id=${encodeURIComponent(fb.id)}`;
    }
  });

  finishSessionBtn.addEventListener('click', async () => {
    stopTimer();
    try {
      await apiRequest(`/interview/session/${encodeURIComponent(session.id)}/complete`, {
        method: 'POST',
      });
      window.location.href = `feedback.html?sessionId=${encodeURIComponent(session.id)}`;
    } catch (err) {
      showToast(err.message || 'Could not complete session.', 'error');
    }
  });

  try {
    const res = await apiRequest(`/interview/session/${encodeURIComponent(sessionId)}`);
    session = res.session;
    questions = res.questions || [];
    feedbackMap = res.feedbackByQuestion || {};

    if (!questions.length) {
      loadingEl.replaceChildren(
        el('p', { text: 'No questions were found in this interview session.' }),
        el('a', { href: 'categories.html', className: 'btn btn-primary btn-sm', text: 'Choose Category' })
      );
      return;
    }

    categoryTitleEl.textContent = `${session.selectedCategory} Interview`;

    // Jump to first unanswered question when resuming
    const firstUnanswered = questions.findIndex((q) => !feedbackMap[q.id]);
    currentIndex = firstUnanswered >= 0 ? firstUnanswered : 0;

    loadingEl.hidden = true;
    workspaceEl.hidden = false;
    await renderQuestion();
  } catch (err) {
    loadingEl.replaceChildren(
      el('div', { className: 'alert-banner alert-error', text: err.message || 'Failed to load session.' }),
      el('a', { href: 'categories.html', className: 'btn btn-secondary btn-sm', style: 'margin-top:0.75rem;', text: 'Back to Categories' })
    );
  }
})();
