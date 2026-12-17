(async function initHistoryPage() {
  const { apiRequest } = window.InterviewAPI;
  const { initAppShell, el, formatDate, showToast } = window.InterviewUI;

  const user = await initAppShell('history');
  if (!user) return;

  const filterForm = document.getElementById('history-filter-form');
  const categorySelect = document.getElementById('filter-category');
  const dateInput = document.getElementById('filter-date');
  const scoreSelect = document.getElementById('filter-score');
  const resetBtn = document.getElementById('reset-filters-btn');
  const tbody = document.getElementById('history-tbody');
  const detailsDialog = document.getElementById('session-details-dialog');
  const detailsBody = document.getElementById('session-dialog-body');
  const detailsClose = document.getElementById('session-dialog-close');

  detailsClose?.addEventListener('click', () => detailsDialog.close());

  async function openSessionDetails(sessionId) {
    detailsBody.replaceChildren(el('p', { className: 'page-subtitle', text: 'Loading session breakdown...' }));
    detailsDialog.showModal();

    try {
      const res = await apiRequest(`/interview/session/${encodeURIComponent(sessionId)}`);
      const s = res.session;
      const questions = res.questions || [];
      const fbMap = res.feedbackByQuestion || {};

      detailsBody.replaceChildren(
        el('div', { style: 'display:flex;justify-content:space-between;flex-wrap:wrap;gap:0.5rem;' }, [
          el('strong', { text: s.selectedCategory }),
          el('span', {
            className: s.status === 'completed' ? 'badge badge-green' : 'badge badge-amber',
            text: s.status === 'completed' ? `Completed • ${s.averageScore}%` : 'In Progress',
          }),
        ]),
        el('p', {
          className: 'field-hint',
          text: `Started: ${formatDate(s.startedAt)} • Answered ${s.questionsAnswered}/${s.totalQuestions}`,
        }),
        ...questions.map((q, idx) => {
          const fb = fbMap[q.id];
          return el('div', { className: 'card', style: 'padding:0.85rem;' }, [
            el('div', { style: 'display:flex;justify-content:space-between;gap:0.5rem;align-items:center;' }, [
              el('span', { style: 'font-weight:600;font-size:0.9rem;', text: `Q${idx + 1}: ${q.questionText}` }),
              el('span', {
                className: fb ? (fb.accuracyScore >= 75 ? 'badge badge-green' : 'badge badge-amber') : 'badge badge-blue',
                text: fb ? `${fb.accuracyScore}%` : 'Unanswered',
              }),
            ]),
          ]);
        }),
        el('div', { className: 'answer-actions-row' }, [
          el('a', {
            href: s.status === 'completed' ? `feedback.html?sessionId=${s.id}` : `interview.html?sessionId=${s.id}`,
            className: 'btn btn-primary btn-sm',
            text: s.status === 'completed' ? 'Review Full Feedback →' : 'Resume Interview →',
          }),
          el('button', {
            type: 'button',
            className: 'btn btn-secondary btn-sm',
            text: 'Close',
            onClick: () => detailsDialog.close(),
          }),
        ])
      );
    } catch (err) {
      detailsBody.replaceChildren(
        el('div', { className: 'alert-banner alert-error', text: err.message || 'Could not load session details.' })
      );
    }
  }

  async function loadHistory() {
    const params = new URLSearchParams();
    if (categorySelect.value && categorySelect.value !== 'All') {
      params.set('category', categorySelect.value);
    }
    if (dateInput.value) {
      params.set('dateFrom', dateInput.value);
    }
    if (scoreSelect.value === '80') {
      params.set('minScore', '80');
    } else if (scoreSelect.value === '50') {
      params.set('minScore', '50');
      params.set('maxScore', '79');
    } else if (scoreSelect.value === '0-49') {
      params.set('minScore', '0');
      params.set('maxScore', '49');
    }

    try {
      const res = await apiRequest(`/interview/history?${params.toString()}`);
      const sessions = res.sessions || [];
      tbody.replaceChildren();

      if (!sessions.length) {
        tbody.appendChild(
          el('tr', {}, [
            el('td', { colspan: '6', style: 'text-align:center;color:var(--text-muted);padding:2rem;' }, [
              'No interview sessions match your filters. ',
              el('a', { href: 'categories.html', style: 'color:#60a5fa;font-weight:600;', text: 'Start a Mock Interview →' }),
            ]),
          ])
        );
        return;
      }

      sessions.forEach((s) => {
        const isDone = s.status === 'completed';
        const scoreColor =
          s.averageScore >= 75 ? 'var(--accent-green)' : s.averageScore >= 45 ? 'var(--accent-amber)' : 'var(--accent-rose)';

        const viewDetailsBtn = el('button', {
          type: 'button',
          className: 'btn btn-secondary btn-sm',
          text: 'View Details',
          onClick: () => openSessionDetails(s.id),
        });

        const feedbackLink = el('a', {
          href: isDone ? `feedback.html?sessionId=${s.id}` : `interview.html?sessionId=${s.id}`,
          className: 'btn btn-primary btn-sm',
          text: isDone ? 'Review Feedback' : 'Resume',
        });

        tbody.appendChild(
          el('tr', {}, [
            el('td', { dataset: { label: 'Date' }, text: formatDate(s.startedAt) }),
            el('td', { dataset: { label: 'Category' }, text: s.selectedCategory }),
            el('td', {
              dataset: { label: 'Questions' },
              text: `${s.questionsAnswered}/${s.totalQuestions}`,
            }),
            el('td', { dataset: { label: 'Score' } }, [
              el('strong', { style: `color:${scoreColor};`, text: `${s.averageScore}%` }),
            ]),
            el('td', { dataset: { label: 'Status' } }, [
              el('span', {
                className: isDone ? 'badge badge-green' : 'badge badge-amber',
                text: isDone ? 'Completed' : 'In Progress',
              }),
            ]),
            el('td', { dataset: { label: 'Actions' } }, [
              el('div', { style: 'display:flex;gap:0.45rem;flex-wrap:wrap;' }, [viewDetailsBtn, feedbackLink]),
            ]),
          ])
        );
      });
    } catch (err) {
      showToast(err.message || 'Could not load interview history.', 'error');
    }
  }

  filterForm.addEventListener('submit', (e) => {
    e.preventDefault();
    loadHistory();
  });

  resetBtn.addEventListener('click', () => {
    categorySelect.value = 'All';
    dateInput.value = '';
    scoreSelect.value = 'All';
    loadHistory();
  });

  loadHistory();
})();
