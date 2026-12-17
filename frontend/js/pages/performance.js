(async function initPerformancePage() {
  const { apiRequest } = window.InterviewAPI;
  const { initAppShell, createProgressRing, initProgressRings, el, showToast } = window.InterviewUI;

  const user = await initAppShell('dashboard');
  if (!user) return;

  try {
    const perf = await apiRequest('/performance');
    const summary = perf.summary || {};
    const breakdown = perf.breakdown || {};

    const overallScore = summary.averageScore || 0;
    document.getElementById('perf-total-q-label').textContent = String(breakdown.totalQuestions || 0);
    document.getElementById('perf-correct-count').textContent = String(breakdown.correct || 0);
    document.getElementById('perf-partial-count').textContent = String(breakdown.partiallyCorrect || 0);
    document.getElementById('perf-incorrect-count').textContent = String(breakdown.incorrect || 0);

    const ringBox = document.getElementById('perf-overall-ring');
    ringBox.replaceChildren(
      createProgressRing(overallScore, {
        size: '132px',
        thickness: '13px',
        fillColor: overallScore >= 75 ? '#10b981' : overallScore >= 45 ? '#f59e0b' : '#3b82f6',
        caption: 'Overall Score',
        ariaLabel: 'Overall interview performance score',
      })
    );
    initProgressRings(ringBox);

    const barsContainer = document.getElementById('perf-category-bars');
    barsContainer.replaceChildren();
    const catPerf = perf.categoryPerformance || [];

    if (!catPerf.length) {
      barsContainer.appendChild(
        el('p', {
          className: 'page-subtitle',
          text: 'No mock interview data recorded yet. Complete a session to view category-wise performance.',
        })
      );
    } else {
      catPerf.forEach((cp) => {
        barsContainer.appendChild(
          el('div', { className: 'field' }, [
            el('div', { style: 'display:flex;justify-content:space-between;font-size:0.9rem;' }, [
              el('span', { text: `${cp.category} (${cp.questionsAnswered} Qs)` }),
              el('strong', { text: `${cp.averageScore}%` }),
            ]),
            el('progress', {
              className: 'progress-bar',
              value: cp.averageScore,
              max: 100,
              style: cp.averageScore >= 75 ? '--progress-bar-fill:#10b981;' : '',
              'aria-label': `${cp.category} average score`,
            }),
          ])
        );
      });
    }

    const strengthsList = document.getElementById('perf-strengths-list');
    strengthsList.replaceChildren();
    if ((perf.strengths || []).length) {
      perf.strengths.forEach((s) =>
        strengthsList.appendChild(
          el('li', {}, [el('span', { className: 'badge badge-green', text: '✓' }), el('span', { text: s })])
        )
      );
    } else {
      strengthsList.appendChild(
        el('li', { text: 'Answer more interview questions to identify your strongest topics.' })
      );
    }

    const improveList = document.getElementById('perf-improve-list');
    improveList.replaceChildren();
    if ((perf.areasToImprove || []).length) {
      perf.areasToImprove.forEach((a) =>
        improveList.appendChild(
          el('li', {}, [el('span', { className: 'badge badge-rose', text: '•' }), el('span', { text: a })])
        )
      );
    } else {
      improveList.appendChild(
        el('li', { text: 'No weak areas flagged yet—keep practicing across categories!' })
      );
    }
  } catch (err) {
    showToast(err.message || 'Could not load performance analytics.', 'error');
  }
})();
