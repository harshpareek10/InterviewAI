(function initAuthPages() {
  const { apiRequest, setAuthSession, getToken } = window.InterviewAPI;
  const { initValidation, initDialogs } = window.InterviewUI;

  initValidation();
  initDialogs();

  const alertBox = document.getElementById('auth-alert');

  function showAuthAlert(message, type = 'error') {
    if (!alertBox) return;
    alertBox.className = `alert-banner alert-${type}`;
    alertBox.textContent = message;
    alertBox.hidden = false;
  }

  // Handle OAuth redirect callback token or error
  if (window.location.hash.includes('oauthToken=')) {
    const hashParams = new URLSearchParams(window.location.hash.slice(1));
    const oauthToken = hashParams.get('oauthToken');
    if (oauthToken) {
      setAuthSession(oauthToken, null, true);
      apiRequest('/auth/me', { skipAuthRedirect: true })
        .then((res) => {
          setAuthSession(oauthToken, res.user, true);
          window.location.replace('dashboard.html');
        })
        .catch(() => {
          showAuthAlert('Could not verify OAuth session. Please log in with email and password.');
        });
      return;
    }
  }

  const queryParams = new URLSearchParams(window.location.search);
  if (queryParams.get('reason') === 'expired') {
    showAuthAlert('Your session has expired. Please log in again.', 'warning');
  } else if (queryParams.get('oauthError')) {
    showAuthAlert(`OAuth sign-in did not complete (${queryParams.get('oauthError')}).`, 'error');
  }

  // If already logged in, redirect to dashboard
  if (getToken() && !queryParams.get('reason')) {
    apiRequest('/auth/me', { skipAuthRedirect: true })
      .then((res) => {
        if (res?.user) window.location.replace('dashboard.html');
      })
      .catch(() => {});
  }

  // Accessible Password Show/Hide Toggles
  function wirePasswordToggle(buttonId, inputId) {
    const btn = document.getElementById(buttonId);
    const input = document.getElementById(inputId);
    if (!btn || !input) return;

    btn.addEventListener('click', () => {
      const showing = input.type === 'text';
      input.type = showing ? 'password' : 'text';
      btn.setAttribute('aria-pressed', showing ? 'false' : 'true');
      btn.setAttribute('aria-label', showing ? 'Show password' : 'Hide password');
      btn.textContent = showing ? '👁' : '🙈';
    });
  }

  wirePasswordToggle('toggle-login-password', 'login-password');
  wirePasswordToggle('toggle-reg-password', 'reg-password');
  wirePasswordToggle('toggle-reg-confirm', 'reg-confirm');

  // Login Form
  const loginForm = document.getElementById('login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!loginForm.reportValidity()) return;

      const submitBtn = document.getElementById('login-submit-btn');
      const email = document.getElementById('login-email').value.trim();
      const password = document.getElementById('login-password').value;
      const rememberMe = document.getElementById('remember-me').checked;

      submitBtn.disabled = true;
      submitBtn.textContent = 'Logging in...';
      alertBox.hidden = true;

      try {
        const res = await apiRequest('/auth/login', {
          method: 'POST',
          body: { email, password, rememberMe },
          skipAuthRedirect: true,
        });
        setAuthSession(res.token, res.user, rememberMe);
        window.location.replace('dashboard.html');
      } catch (err) {
        showAuthAlert(err.message || 'Login failed. Please check your credentials.');
        submitBtn.disabled = false;
        submitBtn.textContent = 'Login';
      }
    });
  }

  // Registration Form
  const registerForm = document.getElementById('register-form');
  if (registerForm) {
    const pwdInput = document.getElementById('reg-password');
    const confirmInput = document.getElementById('reg-confirm');

    const syncConfirmMatch = () => {
      if (confirmInput.value && pwdInput.value !== confirmInput.value) {
        confirmInput.setCustomValidity('Passwords do not match.');
      } else {
        confirmInput.setCustomValidity('');
      }
    };
    pwdInput.addEventListener('input', syncConfirmMatch);
    confirmInput.addEventListener('input', syncConfirmMatch);

    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      syncConfirmMatch();
      if (!registerForm.reportValidity()) return;

      const submitBtn = document.getElementById('register-submit-btn');
      const payload = {
        name: document.getElementById('reg-name').value.trim(),
        email: document.getElementById('reg-email').value.trim(),
        rollNumber: document.getElementById('reg-roll').value.trim(),
        phoneNumber: document.getElementById('reg-phone').value.trim(),
        collegeName: document.getElementById('reg-college').value.trim(),
        targetCareerTrack: document.getElementById('reg-track').value,
        password: pwdInput.value,
        confirmPassword: confirmInput.value,
      };

      submitBtn.disabled = true;
      submitBtn.textContent = 'Creating Account...';
      alertBox.hidden = true;

      try {
        const res = await apiRequest('/auth/register', {
          method: 'POST',
          body: payload,
          skipAuthRedirect: true,
        });
        setAuthSession(res.token, res.user, true);
        window.location.replace('dashboard.html');
      } catch (err) {
        showAuthAlert(err.message || 'Registration failed.');
        submitBtn.disabled = false;
        submitBtn.textContent = 'Create Account';
      }
    });
  }

  // OAuth Buttons (Google / GitHub) — uses actual server OAuth config
  let oauthStatus = null;
  apiRequest('/auth/oauth/status', { skipAuthRedirect: true })
    .then((res) => {
      oauthStatus = res?.providers || null;
    })
    .catch(() => {});

  async function handleOAuthClick(provider) {
    const label = provider === 'google' ? 'Google' : 'GitHub';
    const envVars =
      provider === 'google'
        ? 'GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, and GOOGLE_CALLBACK_URL'
        : 'GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET, and GITHUB_CALLBACK_URL';

    if (oauthStatus && oauthStatus[provider] && !oauthStatus[provider].configured) {
      showAuthAlert(
        `${label} OAuth is not configured on this server. Set ${envVars} in backend/.env to enable ${label} sign-in.`,
        'warning'
      );
      return;
    }

    try {
      const res = await apiRequest(`/auth/${provider}`, {
        method: 'POST',
        body: {},
        skipAuthRedirect: true,
      });
      if (res?.redirectUrl) {
        const base = window.InterviewAPI.getApiBaseUrl().replace(/\/api$/, '');
        window.location.href = `${base}${res.redirectUrl}`;
      }
    } catch (err) {
      showAuthAlert(
        err.message ||
          `${label} OAuth is not configured. Configure OAuth client credentials in backend/.env.`,
        'warning'
      );
    }
  }

  document.getElementById('google-auth-btn')?.addEventListener('click', () => handleOAuthClick('google'));
  document.getElementById('github-auth-btn')?.addEventListener('click', () => handleOAuthClick('github'));

  // Forgot Password Dialog
  const forgotTrigger = document.getElementById('forgot-password-trigger');
  const forgotDialog = document.getElementById('forgot-dialog');
  const forgotForm = document.getElementById('forgot-form');
  const forgotAlert = document.getElementById('forgot-alert');
  if (forgotTrigger && forgotDialog) {
    forgotTrigger.addEventListener('click', () => {
      if (forgotAlert) forgotAlert.hidden = true;
      forgotDialog.showModal();
    });
    document.getElementById('forgot-close-btn')?.addEventListener('click', () => forgotDialog.close());
    document.getElementById('forgot-cancel-btn')?.addEventListener('click', () => forgotDialog.close());

    forgotForm?.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!forgotForm.reportValidity()) return;
      const email = document.getElementById('forgot-email').value.trim();
      try {
        const res = await apiRequest('/auth/forgot-password', {
          method: 'POST',
          body: { email },
          skipAuthRedirect: true,
        });
        forgotAlert.className = 'alert-banner alert-success';
        forgotAlert.textContent = res.message;
        forgotAlert.hidden = false;
      } catch (err) {
        forgotAlert.className = 'alert-banner alert-warning';
        forgotAlert.textContent = err.message;
        forgotAlert.hidden = false;
      }
    });
  }
})();
