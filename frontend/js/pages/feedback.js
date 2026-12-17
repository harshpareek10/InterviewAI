(async function initFeedbackPage() {
  const { apiRequest } = window.InterviewAPI;
  const { initAppShell, createProgressRing, initProgressRings, el, showToast } = window.InterviewUI;

  const user = await initAppShell('history');
  if (!user) return;

  const params = new URLSearchParams(window.location.search);
  let targetId = params.get('id') || params.get('sessionId');

  const emptyEl = document.getElementById('feedback-empty');
  const contentEl = document.getElementById('feedback-content');
  const switcherBar = document.getElementById('session-switcher-bar');
  const switcherSelect = document.getElementById('session-question-select');

  function renderFeedbackDetails(fb) {
    if (!fb) {
      contentEl.hidden = true;
      emptyEl.hidden = false;
      return;
    }

    emptyEl.hidden = true;
    contentEl.hidden = false;

    document.getElementById('feedback-question-subtitle').textContent = `${fb.category || 'Interview'} • ${fb.subtopic || 'Core'} (${fb.difficulty || 'Standard'})`;
    document.getElementById('fb-question-text').textContent = fb.questionText;
    document.getElementById('fb-submitted-answer').textContent =
      fb.submittedAnswer || '(No answer text submitted — timer expired)';
    document.getElementById('fb-remarks').textContent = fb.remarks;
    document.getElementById('fb-disclaimer').textContent =
      fb.evaluationMeta?.disclaimer ||
      'Evaluated using InterviewAI Python NLP concept coverage & TF-IDF similarity; intended as practice guidance.';

    const ringBox = document.getElementById('fb-score-ring');
    const score = Number(fb.score) || 0;
    const ringColor = score >= 75 ? '#10b981' : score >= 45 ? '#f59e0b' : '#f87171';
    ringBox.replaceChildren(
      createProgressRing(score, {
        size: '104px',
        thickness: '10px',
        fillColor: ringColor,
        ariaLabel: 'Answer accuracy score',
      })
    );
    initProgressRings(ringBox);

    const accBadge = document.getElementById('fb-accuracy-badge');
    accBadge.textContent = `${fb.accuracy || 'Evaluated'}!`;
    accBadge.className = `badge ${score >= 75 ? 'badge-green' : score >= 45 ? 'badge-amber' : 'badge-rose'}`;

    const meta = fb.evaluationMeta || {};
    document.getElementById('fb-conceptual-label').textContent =
      meta.keywordCoverage !== undefined
        ? `Keyword Coverage: ${meta.keywordCoverage}% • Semantic Match: ${meta.semanticSimilarity || 0}%`
        : `Overall Accuracy: ${score}%`;

    const strengthsList = document.getElementById('fb-strengths-list');
    strengthsList.replaceChildren();
    if ((fb.strengths || []).length) {
      fb.strengths.forEach((s) =>
        strengthsList.appendChild(el('li', {}, [el('span', { className: 'badge badge-green', text: '✓' }), el('span', { text: s })]))
      );
    } else {
      strengthsList.appendChild(el('li', { text: 'Focus on covering core concepts and clear explanations.' }));
    }

    const correctBox = document.getElementById('fb-correct-concepts');
    correctBox.replaceChildren();
    if ((fb.correctConcepts || []).length) {
      fb.correctConcepts.forEach((c) => correctBox.appendChild(el('span', { className: 'badge badge-green', text: c })));
    } else {
      correctBox.appendChild(el('span', { className: 'field-hint', text: 'No expected concepts detected in this answer.' }));
    }

    const missingBox = document.getElementById('fb-missing-concepts');
    missingBox.replaceChildren();
    const gaps = [...new Set([...(fb.missingConcepts || []), ...(fb.weakAreas || [])])];
    if (gaps.length) {
      gaps.forEach((m) => missingBox.appendChild(el('span', { className: 'badge badge-rose', text: m })));
    } else {
      missingBox.appendChild(el('span', { className: 'badge badge-green', text: 'All core concepts covered!' }));
    }

    const suggestionsList = document.getElementById('fb-suggestions-list');
    suggestionsList.replaceChildren();
    (fb.suggestions || []).forEach((s) =>
      suggestionsList.appendChild(el('li', {}, [el('span', { className: 'badge badge-amber', text: '💡' }), el('span', { text: s })]))
    );

    document.getElementById('fb-sample-answer').textContent = fb.sampleAnswer || 'No sample answer stored.';
  }

  try {
    if (!targetId) {
      const hist = await apiRequest('/interview/history');
      if (hist.sessions?.length) {
        targetId = hist.sessions[0].id;
      } else {
        emptyEl.hidden = false;
        return;
      }
    }

    const res = await apiRequest(`/feedback/${encodeURIComponent(targetId)}`);
    const list = res.sessionFeedbacks || [];

    if (list.length > 1) {
      switcherBar.hidden = false;
      switcherSelect.replaceChildren();
      list.forEach((item, idx) => {
        const opt = el('option', {
          value: String(idx),
          text: `Q${idx + 1}: ${item.questionText.slice(0, 75)}${item.questionText.length > 75 ? '...' : ''} (${item.score}%)`,
        });
        if (res.feedback && String(item.id) === String(res.feedback.id)) {
          opt.selected = true;
        }
        switcherSelect.appendChild(opt);
      });
      switcherSelect.addEventListener('change', () => {
        renderFeedbackDetails(list[Number(switcherSelect.value)]);
      });
    }

    renderFeedbackDetails(res.feedback);
  } catch (err) {
    showToast(err.message || 'Could not load answer feedback.', 'error');
    emptyEl.hidden = false;
  }
})();
