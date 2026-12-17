(async function initDashboard() {
  const { apiRequest } = window.InterviewAPI;
  const { initAppShell, createProgressRing, initProgressRings, svgIcon, el, getCategoryIconName, formatDate } =
    window.InterviewUI;

  const user = await initAppShell('dashboard');
  if (!user) return;

  const firstName = (user.name || 'Candidate').split(' ')[0];
  document.getElementById('welcome-heading').textContent = `Welcome back, ${firstName}!`;

  try {
    const perf = await apiRequest('/performance');
    const summary = perf.summary || {};

    document.getElementById('stat-total-interviews').textContent = String(summary.totalInterviews || 0);
    document.getElementById('stat-avg-score').textContent = `${summary.averageScore || 0}%`;
    document.getElementById('stat-categories').textContent = String(summary.categoriesPractised || 0);
    document.getElementById('stat-questions').textContent = String(summary.questionsAnswered || 0);

    const progressVal = summary.overallProgress || 0;
    const enc = document.getElementById('progress-encouragement');
    if (progressVal >= 70) enc.textContent = 'Great momentum! Keep sharpening advanced topics.';
    else if (progressVal > 0) enc.textContent = 'Steady progress—practice another track to level up.';
    else enc.textContent = 'Start your first mock interview to see real progress.';

    const ringContainer = document.getElementById('dashboard-progress-ring');
    ringContainer.replaceChildren(
      createProgressRing(progressVal, {
        size: '84px',
        thickness: '9px',
        fillColor: '#10b981',
        ariaLabel: 'Overall preparation progress',
      })
    );
    initProgressRings(ringContainer);

    // Continue Practice + Recommended Categories
    const continueGrid = document.getElementById('continue-practice-grid');
    continueGrid.replaceChildren();

    const cards = [];
    for (const item of perf.continuePractice || []) {
      cards.push(
        el('article', { className: 'card card-interactive' }, [
          el('div', { style: 'display:flex;justify-content:space-between;align-items:center;' }, [
            el('span', { className: 'category-icon-box badge-blue' }, [svgIcon(getCategoryIconName(item.category))]),
            el('span', { className: 'badge badge-amber', text: 'In Progress' }),
          ]),
          el('h3', { className: 'card-title', style: 'margin-top:0.75rem;', text: item.category }),
          el('p', { className: 'page-subtitle', style: 'margin-bottom:0.9rem;', text: item.subtitle }),
          el('a', { href: `interview.html?sessionId=${item.sessionId}`, className: 'btn btn-primary btn-sm', text: 'Continue →' }),
        ])
      );
    }

    for (const rec of perf.recommendedCategories || []) {
      if (cards.length >= 3) break;
      cards.push(
        el('article', { className: 'card card-interactive' }, [
          el('div', { style: 'display:flex;justify-content:space-between;align-items:center;' }, [
            el('span', { className: 'category-icon-box badge-purple' }, [svgIcon(getCategoryIconName(rec.category))]),
            el('span', { className: 'badge badge-blue', text: 'Recommended' }),
          ]),
          el('h3', { className: 'card-title', style: 'margin-top:0.75rem;', text: rec.category }),
          el('p', { className: 'page-subtitle', style: 'margin-bottom:0.9rem;', text: rec.reason }),
          el('a', {
            href: `categories.html?category=${encodeURIComponent(rec.category)}`,
            className: 'btn btn-secondary btn-sm',
            text: 'Start Practice →',
          }),
        ])
      );
    }

    if (!cards.length) {
      continueGrid.appendChild(
        el('div', { className: 'card empty-state' }, [
          el('p', { text: 'Choose a category to begin practicing mock interviews.' }),
          el('a', { href: 'categories.html', className: 'btn btn-primary btn-sm', text: 'Browse Categories →' }),
        ])
      );
    } else {
      cards.forEach((c) => continueGrid.appendChild(c));
    }

    // Recent Performance bars
    const recentPerfEl = document.getElementById('dashboard-recent-perf');
    recentPerfEl.replaceChildren();
    const catPerf = perf.categoryPerformance || [];
    if (!catPerf.length) {
      recentPerfEl.appendChild(
        el('p', {
          className: 'page-subtitle',
          text: 'No evaluated answers yet. Submit answers in a mock interview to unlock category insights.',
        })
      );
    } else {
      catPerf.slice(0, 4).forEach((cp) => {
        recentPerfEl.appendChild(
          el('div', { className: 'field' }, [
            el('div', { style: 'display:flex;justify-content:space-between;font-size:0.88rem;' }, [
              el('span', { text: cp.category }),
              el('strong', { text: `${cp.averageScore}%` }),
            ]),
            el('progress', {
              className: 'progress-bar',
              value: cp.averageScore,
              max: 100,
              'aria-label': `${cp.category} score`,
            }),
          ])
        );
      });
    }

    // Recent Interview History
    const recentHistEl = document.getElementById('dashboard-recent-history');
    recentHistEl.replaceChildren();
    const recentSessions = perf.recentSessions || [];
    if (!recentSessions.length) {
      recentHistEl.appendChild(
        el('p', {
          className: 'page-subtitle',
          text: 'No interview sessions yet. Click "Start Mock Interview" above to begin.',
        })
      );
    } else {
      recentSessions.forEach((s) => {
        recentHistEl.appendChild(
          el(
            'div',
            {
              style:
                'display:flex;justify-content:space-between;align-items:center;gap:0.75rem;padding:0.65rem 0.8rem;border-radius:var(--radius-sm);background:var(--bg-input);border:1px solid var(--border-subtle);',
            },
            [
              el('div', {}, [
                el('div', { style: 'font-weight:600;font-size:0.92rem;', text: s.selectedCategory }),
                el('div', {
                  className: 'field-hint',
                  text: `${formatDate(s.startedAt)} • ${s.questionsAnswered}/${s.totalQuestions} answered`,
                }),
              ]),
              el('div', { style: 'display:flex;align-items:center;gap:0.5rem;' }, [
                el('span', {
                  className: s.status === 'completed' ? 'badge badge-green' : 'badge badge-amber',
                  text: s.status === 'completed' ? `${s.averageScore}%` : 'In Progress',
                }),
                el('a', {
                  href:
                    s.status === 'completed'
                      ? `feedback.html?sessionId=${s.id}`
                      : `interview.html?sessionId=${s.id}`,
                  className: 'btn btn-ghost btn-sm',
                  text: s.status === 'completed' ? 'Review' : 'Resume',
                }),
              ]),
            ]
          )
        );
      });
    }
  } catch (err) {
    window.InterviewUI.showToast(err.message || 'Could not load dashboard stats.', 'error');
  }
})();
