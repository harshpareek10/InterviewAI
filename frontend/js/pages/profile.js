(async function initProfilePage() {
  const { apiRequest, updateCachedUser } = window.InterviewAPI;
  const { initAppShell, getInitials, el, showToast } = window.InterviewUI;

  const initialKey = window.location.hash === '#settings' ? 'settings' : 'profile';
  const user = await initAppShell(initialKey);
  if (!user) return;

  let currentUser = user;

  const summaryView = document.getElementById('profile-summary-view');
  const editForm = document.getElementById('profile-edit-form');
  const toggleEditBtn = document.getElementById('toggle-edit-profile-btn');
  const cancelEditBtn = document.getElementById('cancel-edit-btn');
  const profileAlert = document.getElementById('profile-alert');

  function renderProfile(u) {
    currentUser = u;
    const avatarEl = document.getElementById('profile-avatar-lg');
    if (u.profileImage) {
      avatarEl.replaceChildren(el('img', { src: u.profileImage, alt: u.name }));
    } else {
      avatarEl.replaceChildren(el('span', { text: getInitials(u.name) }));
    }

    document.getElementById('profile-display-name').textContent = u.name;
    document.getElementById('profile-display-track').textContent = u.targetCareerTrack || 'Candidate';
    document.getElementById('profile-display-location').textContent = u.location || u.collegeName || '';
    document.getElementById('profile-provider-badge').textContent =
      u.authProvider === 'google'
        ? 'Google Account'
        : u.authProvider === 'github'
        ? 'GitHub Account'
        : 'Standard Account';

    document.getElementById('view-name').textContent = u.name || '—';
    document.getElementById('view-email').textContent = u.email || '—';
    document.getElementById('view-roll').textContent = u.rollNumber || 'Not set';
    document.getElementById('view-college').textContent = u.collegeName || 'Not set';
    document.getElementById('view-phone').textContent = u.phoneNumber || 'Not set';
    document.getElementById('view-track').textContent = u.targetCareerTrack || 'Frontend Developer';

    const interestsBox = document.getElementById('view-interests');
    interestsBox.replaceChildren();
    const interests = u.technicalInterests || [];
    if (interests.length) {
      interests.forEach((tag) => interestsBox.appendChild(el('span', { className: 'badge badge-blue', text: tag })));
    } else {
      interestsBox.appendChild(el('span', { className: 'field-hint', text: 'No technical interests added yet.' }));
    }

    // Populate edit inputs
    document.getElementById('prof-name').value = u.name || '';
    document.getElementById('prof-email').value = u.email || '';
    document.getElementById('prof-roll').value = u.rollNumber || '';
    document.getElementById('prof-college').value = u.collegeName || '';
    document.getElementById('prof-phone').value = u.phoneNumber || '';
    document.getElementById('prof-location').value = u.location || '';
    document.getElementById('prof-track').value = u.targetCareerTrack || 'Frontend Developer';
    document.getElementById('prof-avatar-url').value = u.profileImage || '';
    document.getElementById('prof-interests').value = interests.join(', ');

    // Populate settings inputs
    const prefs = u.preferences || {};
    document.getElementById('pref-timer').value = String(prefs.timerSeconds || 150);
    document.getElementById('pref-qcount').value = String(prefs.questionsPerSession || 10);
    document.getElementById('pref-email-notif').checked = prefs.emailNotifications !== false;

    // Update topbar live
    const topName = document.getElementById('topbar-user-name');
    const topTrack = document.getElementById('topbar-user-track');
    const topAvatar = document.getElementById('topbar-user-avatar');
    if (topName) topName.textContent = u.name;
    if (topTrack) topTrack.textContent = u.targetCareerTrack || 'Candidate';
    if (topAvatar) {
      if (u.profileImage) {
        topAvatar.replaceChildren(el('img', { src: u.profileImage, alt: u.name }));
      } else {
        topAvatar.replaceChildren(el('span', { text: getInitials(u.name) }));
      }
    }
  }

  function setEditing(editing) {
    summaryView.hidden = editing;
    editForm.hidden = !editing;
    toggleEditBtn.textContent = editing ? 'View Profile' : 'Edit Profile';
    profileAlert.hidden = true;
  }

  toggleEditBtn.addEventListener('click', () => setEditing(editForm.hidden));
  cancelEditBtn.addEventListener('click', () => {
    renderProfile(currentUser);
    setEditing(false);
  });

  editForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!editForm.reportValidity()) return;

    const btn = document.getElementById('save-profile-btn');
    btn.disabled = true;
    btn.textContent = 'Saving...';

    try {
      const res = await apiRequest('/profile/update', {
        method: 'PUT',
        body: {
          name: document.getElementById('prof-name').value.trim(),
          rollNumber: document.getElementById('prof-roll').value.trim(),
          collegeName: document.getElementById('prof-college').value.trim(),
          phoneNumber: document.getElementById('prof-phone').value.trim(),
          location: document.getElementById('prof-location').value.trim(),
          targetCareerTrack: document.getElementById('prof-track').value,
          profileImage: document.getElementById('prof-avatar-url').value.trim(),
          technicalInterests: document.getElementById('prof-interests').value,
        },
      });
      updateCachedUser(res.user);
      renderProfile(res.user);
      setEditing(false);
      showToast('Profile saved successfully.', 'success');
    } catch (err) {
      profileAlert.className = 'alert-banner alert-error';
      profileAlert.textContent = err.message || 'Could not update profile.';
      profileAlert.hidden = false;
    } finally {
      btn.disabled = false;
      btn.textContent = 'Save Changes';
    }
  });

  document.getElementById('settings-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const res = await apiRequest('/profile/update', {
        method: 'PUT',
        body: {
          preferences: {
            timerSeconds: Number(document.getElementById('pref-timer').value),
            questionsPerSession: Number(document.getElementById('pref-qcount').value),
            emailNotifications: document.getElementById('pref-email-notif').checked,
          },
        },
      });
      updateCachedUser(res.user);
      renderProfile(res.user);
      showToast('Interview preferences updated.', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to save preferences.', 'error');
    }
  });

  const pwdForm = document.getElementById('password-form');
  const pwdAlert = document.getElementById('password-alert');
  pwdForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    pwdAlert.hidden = true;
    const currentPassword = document.getElementById('curr-password').value;
    const newPassword = document.getElementById('new-password').value;
    const confirmPassword = document.getElementById('confirm-new-password').value;

    if (newPassword !== confirmPassword) {
      pwdAlert.className = 'alert-banner alert-error';
      pwdAlert.textContent = 'New password and confirmation do not match.';
      pwdAlert.hidden = false;
      return;
    }

    try {
      const res = await apiRequest('/profile/password', {
        method: 'PUT',
        body: { currentPassword, newPassword, confirmPassword },
      });
      pwdForm.reset();
      pwdAlert.className = 'alert-banner alert-success';
      pwdAlert.textContent = res.message;
      pwdAlert.hidden = false;
      showToast('Password updated.', 'success');
    } catch (err) {
      pwdAlert.className = 'alert-banner alert-error';
      pwdAlert.textContent = err.message || 'Could not update password.';
      pwdAlert.hidden = false;
    }
  });

  renderProfile(user);
})();
