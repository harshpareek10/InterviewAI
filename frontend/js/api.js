(function initApi() {
  const TOKEN_KEY = 'interviewai_token';
  const USER_KEY = 'interviewai_user';
  const REMEMBER_KEY = 'interviewai_remember';

  function getApiBaseUrl() {
    return window.INTERVIEWAI_ENV?.API_BASE_URL || '/api';
  }

  function getToken() {
    return localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY) || '';
  }

  function getCachedUser() {
    const raw = localStorage.getItem(USER_KEY) || sessionStorage.getItem(USER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch (_) {
      return null;
    }
  }

  function setAuthSession(token, user, remember = true) {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);

    const store = remember ? localStorage : sessionStorage;
    if (token) store.setItem(TOKEN_KEY, token);
    if (user) store.setItem(USER_KEY, JSON.stringify(user));
    localStorage.setItem(REMEMBER_KEY, remember ? '1' : '0');
  }

  function updateCachedUser(user) {
    const useLocal =
      Boolean(localStorage.getItem(TOKEN_KEY)) || localStorage.getItem(REMEMBER_KEY) !== '0';
    const store = useLocal ? localStorage : sessionStorage;
    store.setItem(USER_KEY, JSON.stringify(user));
  }

  function clearAuthSession() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);
  }

  async function apiRequest(path, options = {}) {
    const { method = 'GET', body = null, isFormData = false, skipAuthRedirect = false } = options;
    const headers = {};
    const token = getToken();

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
    if (body && !isFormData) {
      headers['Content-Type'] = 'application/json';
    }

    const fetchOptions = {
      method,
      headers,
    };

    if (body) {
      fetchOptions.body = isFormData ? body : JSON.stringify(body);
    }

    const url = `${getApiBaseUrl()}${path.startsWith('/') ? path : `/${path}`}`;
    const response = await fetch(url, fetchOptions);

    let data = {};
    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      data = await response.json();
    } else {
      const text = await response.text();
      data = { success: response.ok, message: text || response.statusText };
    }

    if (!response.ok) {
      if (response.status === 401 && !skipAuthRedirect) {
        clearAuthSession();
        window.location.replace('login.html?reason=expired');
      }
      const err = new Error(data.message || `Request failed (${response.status})`);
      err.status = response.status;
      err.data = data;
      throw err;
    }

    return data;
  }

  async function requireAuth() {
    const token = getToken();
    if (!token) {
      window.location.replace('login.html');
      return null;
    }
    try {
      const res = await apiRequest('/auth/me');
      if (res?.user) {
        updateCachedUser(res.user);
        return res.user;
      }
    } catch (_) {
      clearAuthSession();
      window.location.replace('login.html');
      return null;
    }
    return null;
  }

  window.InterviewAPI = {
    getApiBaseUrl,
    getToken,
    getCachedUser,
    setAuthSession,
    updateCachedUser,
    clearAuthSession,
    apiRequest,
    requireAuth,
  };
})();
