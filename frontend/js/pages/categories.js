(async function initCategoriesPage() {
  const { apiRequest } = window.InterviewAPI;
  const { initAppShell, svgIcon, el, showToast, getCategoryIconName } = window.InterviewUI;

  const user = await initAppShell('interview');
  if (!user) return;

  const grid = document.getElementById('categories-grid');
  const difficultySelect = document.getElementById('difficulty-select');
  const countSelect = document.getElementById('question-count-select');

  if (user.preferences?.questionsPerSession) {
    const val = String(user.preferences.questionsPerSession);
    if ([...countSelect.options].some((o) => o.value === val)) {
      countSelect.value = val;
    }
  }

  const params = new URLSearchParams(window.location.search);
  const highlightedCategory = params.get('category') || '';

  const colorClasses = {
    blue: 'badge-blue',
    emerald: 'badge-green',
    amber: 'badge-amber',
    cyan: 'badge-blue',
    purple: 'badge-purple',
    rose: 'badge-rose',
  };

  async function startInterview(category, btn) {
    btn.disabled = true;
    const origText = btn.textContent;
    btn.textContent = 'Starting...';

    try {
      const res = await apiRequest('/interview/start-session', {
        method: 'POST',
        body: {
          category,
          difficulty: difficultySelect.value,
          questionCount: Number(countSelect.value) || 10,
        },
      });
      window.location.href = `interview.html?sessionId=${encodeURIComponent(res.session.id)}`;
    } catch (err) {
      showToast(err.message || 'Unable to start interview session.', 'error');
      btn.disabled = false;
      btn.textContent = origText;
    }
  }

  try {
    const res = await apiRequest('/interview/categories');
    const categories = res.categories || [];
    grid.replaceChildren();

    categories.forEach((cat) => {
      const isHighlighted = highlightedCategory && highlightedCategory === cat.title;
      const startBtn = el('button', {
        type: 'button',
        className: 'btn btn-primary btn-sm',
        text: 'Start Practice →',
      });
      startBtn.addEventListener('click', () => startInterview(cat.title, startBtn));

      const card = el(
        'article',
        {
          className: 'card card-interactive category-card',
          style: isHighlighted ? 'border-color:var(--accent-blue);box-shadow:0 0 0 2px rgba(59,130,246,0.35);' : '',
        },
        [
          el('div', {}, [
            el('div', { className: 'category-card-top' }, [
              el('span', { className: `category-icon-box ${colorClasses[cat.color] || 'badge-blue'}` }, [
                svgIcon(getCategoryIconName(cat.title)),
              ]),
              el('span', { className: 'badge badge-blue', text: `${cat.questionCount} Questions` }),
            ]),
            el('h2', { className: 'card-title', style: 'margin-top:0.85rem;', text: cat.title }),
            el('p', {
              style: 'margin:0 0 0.45rem;font-size:0.84rem;color:var(--accent-electric);font-weight:500;',
              text: cat.shortTopics,
            }),
            el('p', { className: 'page-subtitle', text: cat.description }),
          ]),
          el('div', { style: 'display:flex;justify-content:space-between;align-items:center;gap:0.75rem;margin-top:0.35rem;' }, [
            el('span', { className: 'field-hint', text: `${cat.subtopics.length} subtopics • All levels` }),
            startBtn,
          ]),
        ]
      );
      grid.appendChild(card);
    });
  } catch (err) {
    grid.replaceChildren(
      el('div', { className: 'alert-banner alert-error', text: err.message || 'Could not load categories.' })
    );
  }
})();
