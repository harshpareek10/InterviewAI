(function initContactPage() {
  const { apiRequest } = window.InterviewAPI;
  const { initPublicNavbar, initValidation, el } = window.InterviewUI;

  initPublicNavbar();
  initValidation();

  const configBox = document.getElementById('contact-config-details');
  const contactForm = document.getElementById('contact-form');
  const contactAlert = document.getElementById('contact-alert');

  async function loadSupportConfig() {
    try {
      const res = await apiRequest('/contact/config', { skipAuthRedirect: true });
      configBox.replaceChildren();

      if (res.configured && res.support) {
        if (res.support.email) {
          configBox.appendChild(
            el('div', { className: 'card' }, [
              el('strong', { text: 'Email' }),
              el('p', { className: 'page-subtitle', text: res.support.email }),
            ])
          );
        }
        if (res.support.phone) {
          configBox.appendChild(
            el('div', { className: 'card' }, [
              el('strong', { text: 'Phone' }),
              el('p', { className: 'page-subtitle', text: res.support.phone }),
            ])
          );
        }
        if (res.support.location) {
          configBox.appendChild(
            el('div', { className: 'card' }, [
              el('strong', { text: 'Location' }),
              el('p', { className: 'page-subtitle', text: res.support.location }),
            ])
          );
        }
      } else {
        configBox.appendChild(
          el('div', { className: 'alert-banner alert-info' }, [
            el('span', {
              text: 'Direct support email, phone, and office details are not currently configured in backend environment variables (SUPPORT_EMAIL, SUPPORT_PHONE, SUPPORT_LOCATION). All messages submitted through the form are stored directly in MongoDB.',
            }),
          ])
        );
      }

      configBox.appendChild(
        el('div', { className: 'card' }, [
          el('strong', { text: 'Email Integration Status' }),
          el('p', {
            className: 'page-subtitle',
            text: res.smtpConfigured
              ? 'SMTP email notifications are enabled alongside MongoDB inquiry storage.'
              : 'SMTP email relay is optional and currently unconfigured; inquiries are safely stored in MongoDB.',
          }),
        ])
      );
    } catch (_) {
      configBox.replaceChildren(
        el('p', {
          className: 'page-subtitle',
          text: 'Could not load contact configuration. Use the form to submit your inquiry.',
        })
      );
    }
  }

  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!contactForm.reportValidity()) return;

    const btn = document.getElementById('contact-submit-btn');
    btn.disabled = true;
    btn.textContent = 'Sending...';
    contactAlert.hidden = true;

    try {
      const res = await apiRequest('/contact', {
        method: 'POST',
        body: {
          name: document.getElementById('contact-name').value.trim(),
          email: document.getElementById('contact-email').value.trim(),
          subject: document.getElementById('contact-subject').value,
          message: document.getElementById('contact-message').value.trim(),
        },
        skipAuthRedirect: true,
      });

      contactAlert.className = 'alert-banner alert-success';
      contactAlert.textContent = `${res.message} Reference ID: ${res.inquiry.id}`;
      contactAlert.hidden = false;
      contactForm.reset();
    } catch (err) {
      contactAlert.className = 'alert-banner alert-error';
      contactAlert.textContent = err.message || 'Could not submit inquiry.';
      contactAlert.hidden = false;
    } finally {
      btn.disabled = false;
      btn.textContent = 'Send Message';
    }
  });

  loadSupportConfig();
})();
