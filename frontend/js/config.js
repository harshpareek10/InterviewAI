(function initConfig() {
  const metaUrl = document.querySelector('meta[name="api-base-url"]')?.content?.trim();
  const explicitUrl = window.INTERVIEWAI_CONFIG?.API_BASE_URL || metaUrl;

  let apiBaseUrl = '/api';
  if (explicitUrl) {
    apiBaseUrl = explicitUrl.replace(/\/+$/, '');
  } else if (
    window.location.protocol === 'file:' ||
    (window.location.hostname === 'localhost' && window.location.port && window.location.port !== '5000') ||
    (window.location.hostname === '127.0.0.1' && window.location.port && window.location.port !== '5000')
  ) {
    apiBaseUrl = 'http://localhost:5000/api';
  }

  window.INTERVIEWAI_ENV = {
    API_BASE_URL: apiBaseUrl,
  };
})();
