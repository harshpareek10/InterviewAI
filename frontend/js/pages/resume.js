(async function initResumePage() {
  const { apiRequest } = window.InterviewAPI;
  const { initAppShell, createProgressRing, initProgressRings, el, showToast, formatDate } =
    window.InterviewUI;

  const user = await initAppShell('resume');
  if (!user) return;

  const roleSelect = document.getElementById('target-role-select');
  const dropzone = document.getElementById('resume-dropzone');
  const fileInput = document.getElementById('resume-file-input');
  const chooseFileBtn = document.getElementById('choose-file-btn');
  const selectedFileLabel = document.getElementById('selected-file-label');
  const uploadForm = document.getElementById('resume-upload-form');
  const uploadAlert = document.getElementById('resume-upload-alert');
  const analyzeBtn = document.getElementById('analyze-resume-btn');

  if (user.targetCareerTrack && [...roleSelect.options].some((o) => o.value === user.targetCareerTrack)) {
    roleSelect.value = user.targetCareerTrack;
  }

  let selectedFile = null;

  function showUploadError(msg) {
    uploadAlert.className = 'alert-banner alert-error';
    uploadAlert.textContent = msg;
    uploadAlert.hidden = false;
  }

  function handleFileSelection(file) {
    uploadAlert.hidden = true;
    if (!file) return;

    if (!file.name.toLowerCase().endsWith('.pdf') && file.type !== 'application/pdf') {
      showUploadError('Invalid file format. Please select a PDF (.pdf) resume.');
      selectedFile = null;
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showUploadError('File size exceeds the 5 MB limit.');
      selectedFile = null;
      return;
    }

    selectedFile = file;
    selectedFileLabel.textContent = `Selected: ${file.name} (${Math.round(file.size / 1024)} KB)`;
  }

  chooseFileBtn.addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', () => handleFileSelection(fileInput.files?.[0]));

  dropzone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropzone.classList.add('is-dragover');
  });
  dropzone.addEventListener('dragleave', () => dropzone.classList.remove('is-dragover'));
  dropzone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropzone.classList.remove('is-dragover');
    const file = e.dataTransfer?.files?.[0];
    if (file) handleFileSelection(file);
  });

  function renderResult(result) {
    const emptyEl = document.getElementById('resume-empty-state');
    const bodyEl = document.getElementById('resume-results-body');
    const roleBadge = document.getElementById('resume-role-badge');

    if (!result) {
      emptyEl.hidden = false;
      bodyEl.hidden = true;
      roleBadge.hidden = true;
      return;
    }

    emptyEl.hidden = true;
    bodyEl.hidden = false;
    roleBadge.hidden = false;
    roleBadge.textContent = result.targetRole;

    const ringContainer = document.getElementById('resume-score-ring');
    const score = Number(result.resumeScore) || 0;
    ringContainer.replaceChildren(
      createProgressRing(score, {
        size: '108px',
        thickness: '10px',
        fillColor: score >= 75 ? '#10b981' : score >= 45 ? '#3b82f6' : '#f59e0b',
        caption: 'Skill Match',
        ariaLabel: 'Approximate resume skill-match readiness score',
      })
    );
    initProgressRings(ringContainer);

    document.getElementById('resume-file-meta').textContent = `${result.fileName} • Analyzed ${formatDate(result.createdAt)}`;
    document.getElementById('resume-disclaimer').textContent =
      result.disclaimer ||
      'Approximate skill-match indicator based on PDF text extraction; not a guarantee of recruitment outcome.';

    const extractedBox = document.getElementById('extracted-skills-list');
    extractedBox.replaceChildren();
    if ((result.extractedSkills || []).length) {
      result.extractedSkills.forEach((s) =>
        extractedBox.appendChild(el('span', { className: 'badge badge-blue', text: s }))
      );
    } else {
      extractedBox.appendChild(el('span', { className: 'field-hint', text: 'No standard technical skills detected.' }));
    }

    const missingBox = document.getElementById('missing-skills-list');
    missingBox.replaceChildren();
    if ((result.missingSkills || []).length) {
      result.missingSkills.forEach((s) =>
        missingBox.appendChild(el('span', { className: 'badge badge-rose', text: s }))
      );
    } else {
      missingBox.appendChild(el('span', { className: 'badge badge-green', text: 'No core skill gaps detected!' }));
    }

    const recSkillsBox = document.getElementById('recommended-skills-list');
    recSkillsBox.replaceChildren();
    (result.recommendedSkills || []).forEach((s) =>
      recSkillsBox.appendChild(el('span', { className: 'badge badge-purple', text: s }))
    );

    const highlightsSec = document.getElementById('highlights-section');
    const highlightsList = document.getElementById('highlights-list');
    highlightsList.replaceChildren();
    const combinedHighlights = [
      ...(result.experienceHighlights || []).map((h) => `Experience: ${h}`),
      ...(result.projectHighlights || []).map((h) => `Project: ${h}`),
    ];
    if (combinedHighlights.length) {
      highlightsSec.hidden = false;
      combinedHighlights.forEach((h) =>
        highlightsList.appendChild(el('li', {}, [el('span', { className: 'badge badge-blue', text: '•' }), el('span', { text: h })]))
      );
    } else {
      highlightsSec.hidden = true;
    }

    const recList = document.getElementById('resume-recommendations-list');
    recList.replaceChildren();
    (result.recommendations || []).forEach((r) =>
      recList.appendChild(el('li', {}, [el('span', { className: 'badge badge-green', text: '✓' }), el('span', { text: r })]))
    );
  }

  function renderHistory(history) {
    const card = document.getElementById('resume-history-card');
    const list = document.getElementById('resume-history-list');
    if (!history || history.length <= 1) {
      card.hidden = true;
      return;
    }
    card.hidden = false;
    list.replaceChildren();

    history.forEach((item) => {
      const viewBtn = el('button', {
        type: 'button',
        className: 'btn btn-ghost btn-sm',
        text: 'Inspect',
        onClick: () => renderResult(item),
      });
      list.appendChild(
        el(
          'div',
          {
            style:
              'display:flex;justify-content:space-between;align-items:center;gap:0.75rem;padding:0.55rem 0.75rem;background:var(--bg-input);border-radius:var(--radius-sm);border:1px solid var(--border-subtle);',
          },
          [
            el('div', {}, [
              el('div', { style: 'font-weight:600;font-size:0.9rem;', text: `${item.fileName} (${item.targetRole})` }),
              el('div', { className: 'field-hint', text: `${formatDate(item.createdAt)} • Score: ${item.resumeScore}%` }),
            ]),
            viewBtn,
          ]
        )
      );
    });
  }

  uploadForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    uploadAlert.hidden = true;

    if (!selectedFile) {
      showUploadError('Please choose a PDF resume file before clicking Analyze Resume.');
      return;
    }

    const formData = new FormData();
    formData.append('resume', selectedFile);
    formData.append('targetRole', roleSelect.value);

    analyzeBtn.disabled = true;
    analyzeBtn.textContent = 'Analyzing PDF...';

    try {
      const res = await apiRequest('/resume/upload', {
        method: 'POST',
        body: formData,
        isFormData: true,
      });
      renderResult(res.result);
      showToast(`Resume analyzed: ${res.result.resumeScore}% skill match for ${res.result.targetRole}`, 'success');
      const all = await apiRequest('/resume/result');
      renderHistory(all.history);
    } catch (err) {
      showUploadError(err.message || 'Resume analysis failed.');
    } finally {
      analyzeBtn.disabled = false;
      analyzeBtn.textContent = 'Analyze Resume';
    }
  });

  try {
    const res = await apiRequest('/resume/result');
    renderResult(res.latestResult);
    renderHistory(res.history);
  } catch (err) {
    showToast(err.message || 'Could not load previous resume analysis.', 'error');
  }
})();
