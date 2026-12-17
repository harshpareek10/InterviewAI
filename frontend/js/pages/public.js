(function initPublicPages() {
  const { initPublicNavbar, initDialogs, initValidation, el } = window.InterviewUI;
  const { getToken } = window.InterviewAPI;

  initPublicNavbar();
  initDialogs();
  initValidation();

  // If already logged in, offer quick Dashboard navigation
  const authActions = document.getElementById('public-auth-actions');
  if (authActions && getToken()) {
    authActions.replaceChildren(
      el('a', { href: 'dashboard.html', className: 'btn btn-primary btn-sm', text: 'Go to Dashboard →' })
    );
    const heroBtn = document.getElementById('hero-get-started');
    if (heroBtn) {
      heroBtn.setAttribute('href', 'categories.html');
      heroBtn.textContent = 'Start Mock Interview →';
    }
  }

  // Landing Demo dialog
  const demoDialog = document.getElementById('demo-dialog');
  const watchDemoBtn = document.getElementById('watch-demo-btn');
  const demoCloseBtn = document.getElementById('demo-close-btn');
  if (demoDialog && watchDemoBtn) {
    watchDemoBtn.addEventListener('click', () => {
      if (!demoDialog.open) demoDialog.showModal();
    });
    demoCloseBtn?.addEventListener('click', () => demoDialog.close());
  }

  // Pricing informational plan dialog
  const planDialog = document.getElementById('plan-info-dialog');
  const planMsg = document.getElementById('plan-dialog-message');
  const planClose = document.getElementById('plan-dialog-close');
  if (planDialog && planMsg) {
    document.querySelectorAll('[data-plan]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const planName = btn.getAttribute('data-plan');
        planMsg.textContent = `${planName} is displayed for reference as part of this academic InterviewAI project. No online billing or payment gateway is attached—register a free student account to practice interviews and analyze resumes immediately.`;
        planDialog.showModal();
      });
    });
    planClose?.addEventListener('click', () => planDialog.close());
  }
})();
