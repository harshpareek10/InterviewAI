(function initUI() {
  const SVG_NS = 'http://www.w3.org/2000/svg';

  const ICON_PATHS = {
    dashboard: [
      { tag: 'path', d: 'M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5Z' },
    ],
    interview: [
      { tag: 'rect', x: '3', y: '4', width: '18', height: '16', rx: '2' },
      { tag: 'path', d: 'M8 10h8M8 14h5' },
    ],
    resume: [
      { tag: 'path', d: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6Z' },
      { tag: 'path', d: 'M14 2v6h6M8 13h8M8 17h6' },
    ],
    history: [
      { tag: 'circle', cx: '12', cy: '12', r: '9' },
      { tag: 'path', d: 'M12 7v5l3 2' },
    ],
    profile: [
      { tag: 'circle', cx: '12', cy: '8', r: '4' },
      { tag: 'path', d: 'M4 20c0-4 3.6-6 8-6s8 2 8 6' },
    ],
    settings: [
      { tag: 'circle', cx: '12', cy: '12', r: '3' },
      {
        tag: 'path',
        d: 'M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z',
      },
    ],
    logout: [
      { tag: 'path', d: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4' },
      { tag: 'path', d: 'M16 17l5-5-5-5M21 12H9' },
    ],
    search: [
      { tag: 'circle', cx: '11', cy: '11', r: '7' },
      { tag: 'path', d: 'M21 21l-4.35-4.35' },
    ],
    bell: [
      { tag: 'path', d: 'M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9' },
      { tag: 'path', d: 'M13.73 21a2 2 0 0 1-3.46 0' },
    ],
    menu: [
      { tag: 'path', d: 'M3 6h18M3 12h18M3 18h18' },
    ],
    close: [
      { tag: 'path', d: 'M18 6L6 18M6 6l12 12' },
    ],
    check: [
      { tag: 'path', d: 'M20 6L9 17l-5-5' },
    ],
    alert: [
      { tag: 'circle', cx: '12', cy: '12', r: '9' },
      { tag: 'path', d: 'M12 8v5M12 16h.01' },
    ],
    chart: [
      { tag: 'path', d: 'M3 3v18h18' },
      { tag: 'path', d: 'M7 14l4-4 4 3 5-6' },
    ],
    code: [
      { tag: 'path', d: 'M16 18l6-6-6-6M8 6l-6 6 6 6' },
    ],
    server: [
      { tag: 'rect', x: '3', y: '4', width: '18', height: '6', rx: '2' },
      { tag: 'rect', x: '3', y: '14', width: '18', height: '6', rx: '2' },
      { tag: 'path', d: 'M7 7h.01M7 17h.01' },
    ],
    python: [
      { tag: 'path', d: 'M12 3c-3 0-4 1.3-4 3.5V9h5v1H6.5C4.5 10 3 11.4 3 14s1.5 4 3.5 4H8v-2.5c0-1.9 1.5-3.5 3.5-3.5h5c1.7 0 3-1.3 3-3V6.5C19.5 4.3 17 3 12 3Z' },
      { tag: 'path', d: 'M12 21c3 0 4-1.3 4-3.5V15h-5v-1h6.5c2 0 3.5-1.4 3.5-4s-1.5-4-3.5-4H16v2.5c0 1.9-1.5 3.5-3.5 3.5h-5c-1.7 0-3 1.3-3 3v2.5C4.5 19.7 7 21 12 21Z' },
    ],
    brain: [
      { tag: 'path', d: 'M9.5 3a3.5 3.5 0 0 0-3.5 3.5c0 .5.1 1 .3 1.4A3.5 3.5 0 0 0 4 11.2a3.5 3.5 0 0 0 1.5 2.9A3.5 3.5 0 0 0 9 20a2.5 2.5 0 0 0 3-2.4V5.5A2.5 2.5 0 0 0 9.5 3Z' },
      { tag: 'path', d: 'M14.5 3A3.5 3.5 0 0 1 18 6.5c0 .5-.1 1-.3 1.4A3.5 3.5 0 0 1 20 11.2a3.5 3.5 0 0 1-1.5 2.9A3.5 3.5 0 0 1 15 20a2.5 2.5 0 0 1-3-2.4V5.5A2.5 2.5 0 0 1 14.5 3Z' },
    ],
    shield: [
      { tag: 'path', d: 'M12 2l8 4v6c0 5-3.5 9.2-8 10-4.5-.8-8-5-8-10V6l8-4Z' },
    ],
    bulb: [
      { tag: 'path', d: 'M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7c.7.6 1 1.3 1 2.3h6c0-1 .3-1.7 1-2.3A7 7 0 0 0 12 2Z' },
    ],
    clock: [
      { tag: 'circle', cx: '12', cy: '12', r: '9' },
      { tag: 'path', d: 'M12 7v5l3 3' },
    ],
    upload: [
      { tag: 'path', d: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12' },
    ],
  };

  function svgIcon(name, className = 'nav-link-icon') {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    if (className) svg.setAttribute('class', className);

    const shapes = ICON_PATHS[name] || ICON_PATHS.check;
    for (const shape of shapes) {
      const node = document.createElementNS(SVG_NS, shape.tag);
      for (const [k, v] of Object.entries(shape)) {
        if (k !== 'tag') node.setAttribute(k, v);
      }
      svg.appendChild(node);
    }
    return svg;
  }

  function el(tag, attrs = {}, children = []) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v === null || v === undefined || v === false) continue;
      if (k === 'className') {
        node.className = v;
      } else if (k === 'text') {
        node.textContent = v;
      } else if (k === 'dataset') {
        for (const [dk, dv] of Object.entries(v)) {
          node.dataset[dk] = dv;
        }
      } else if (k.startsWith('on') && typeof v === 'function') {
        node.addEventListener(k.slice(2).toLowerCase(), v);
      } else if (v === true) {
        node.setAttribute(k, '');
      } else {
        node.setAttribute(k, String(v));
      }
    }
    const list = Array.isArray(children) ? children : [children];
    for (const child of list) {
      if (child === null || child === undefined || child === false) continue;
      if (typeof child === 'string' || typeof child === 'number') {
        node.appendChild(document.createTextNode(String(child)));
      } else {
        node.appendChild(child);
      }
    }
    return node;
  }

  function getToastContainer() {
    let region = document.getElementById('toast-region');
    if (!region) {
      region = el('div', {
        id: 'toast-region',
        className: 'toast-region',
        'aria-live': 'polite',
      });
      document.body.appendChild(region);
    }
    return region;
  }

  function showToast(message, type = 'info') {
    const region = getToastContainer();
    const iconName = type === 'success' ? 'check' : type === 'error' ? 'alert' : 'bulb';
    const item = el(
      'div',
      {
        className: 'toast-item',
        role: 'status',
        dataset: { type },
      },
      [svgIcon(iconName, 'nav-link-icon'), el('span', { text: message })]
    );
    region.appendChild(item);
    setTimeout(() => {
      item.remove();
    }, 4500);
  }

  function createProgressRing(percent, opts = {}) {
    const safeVal = Math.max(0, Math.min(100, Number(percent) || 0));
    const {
      size = '112px',
      thickness = '11px',
      fillColor = '#10b981',
      caption = '',
      ariaLabel = 'Progress score',
    } = opts;

    const wrapper = el('div', {
      className: 'progress-ring-wrapper',
      style: `--ring-size:${size};--ring-thickness:${thickness};`,
    });

    const prog = el('progress', {
      className: 'progress-ring',
      value: safeVal,
      max: 100,
      'aria-label': ariaLabel,
      'aria-valuetext': `${safeVal}%`,
      style: `--fill-color:${fillColor};--value:${safeVal};`,
    });

    const content = el('div', { className: 'progress-ring-content', 'aria-hidden': 'true' }, [
      el('span', { className: 'progress-ring-percent', text: `${safeVal}%` }),
      caption ? el('span', { className: 'progress-ring-caption', text: caption }) : null,
    ]);

    wrapper.append(prog, content);
    return wrapper;
  }

  function initProgressRings(root = document) {
    if (CSS.supports('width: attr(value type(<number>))')) return;
    root.querySelectorAll('progress.progress-ring').forEach((progress) => {
      progress.style.setProperty('--value', progress.getAttribute('value') || '0');
      const observer = new MutationObserver(() => {
        progress.style.setProperty('--value', progress.getAttribute('value') || '0');
      });
      observer.observe(progress, { attributes: true, attributeFilter: ['value'] });
    });
  }

  function initDialogs(root = document) {
    root.querySelectorAll('dialog').forEach((dialog) => {
      dialog.addEventListener('close', () => {
        dialog.returnValue = '';
      });
    });

    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const isOutside = (e, dialog) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      root.querySelectorAll('dialog[closedby="any"]').forEach((dialog) => {
        let pressedOutside = false;
        dialog.addEventListener('pointerdown', (e) => {
          pressedOutside = isOutside(e, dialog);
        });
        dialog.addEventListener('pointerup', (e) => {
          if (pressedOutside && isOutside(e, dialog)) {
            dialog.close();
          }
        });
      });
    }
  }

  // Accessible validation & :user-invalid fallback (from modern-web-guidance)
  function initValidation(root = document) {
    const supportsUserInvalid = CSS.supports('selector(:user-invalid)');
    const dirtyState = new WeakMap();
    const flagged = new WeakSet();
    const announced = new WeakSet();

    let announcer = document.getElementById('form-aria-announcer');
    if (!announcer) {
      announcer = el('div', {
        id: 'form-aria-announcer',
        className: 'visually-hidden',
        'aria-live': 'polite',
      });
      document.body.appendChild(announcer);
    }

    let announceTimer;
    let announcedField;

    const linkError = (input, shown) => {
      const errorId = input.dataset?.error;
      if (!errorId) return;
      const ids = (input.getAttribute('aria-describedby') || '')
        .split(/\s+/)
        .filter((id) => id && id !== errorId);
      if (shown) ids.push(errorId);
      if (ids.length) input.setAttribute('aria-describedby', ids.join(' '));
      else input.removeAttribute('aria-describedby');
    };

    const announceError = (input) => {
      const errorEl = document.getElementById(input.dataset?.error);
      if (!errorEl) return;
      const labelText = input.labels?.[0]?.textContent?.trim() || '';
      clearTimeout(announceTimer);
      announcer.textContent = '';
      announcedField = input;
      announceTimer = setTimeout(() => {
        announcer.textContent = `${labelText ? `${labelText}: ` : ''}${errorEl.textContent.trim()}`;
      }, 500);
    };

    const syncField = (input, shouldAnnounce = false) => {
      if (!input?.matches?.('input, select, textarea')) return;
      const isInvalid = supportsUserInvalid
        ? input.matches(':user-invalid')
        : input.classList.contains('user-invalid-fallback');

      if (isInvalid) {
        if (shouldAnnounce && !announced.has(input)) {
          announceError(input);
          announced.add(input);
        }
        input.setAttribute('aria-invalid', 'true');
        linkError(input, true);
        flagged.add(input);
      } else if (flagged.has(input) || input.getAttribute('aria-invalid') !== 'true') {
        input.setAttribute('aria-invalid', 'false');
        linkError(input, false);
        flagged.delete(input);
        announced.delete(input);
        if (announcedField === input) {
          clearTimeout(announceTimer);
          announcer.textContent = '';
        }
      }
    };

    root.querySelectorAll('input, select, textarea').forEach((node) => {
      if (!node.hasAttribute('aria-invalid')) node.setAttribute('aria-invalid', 'false');
    });

    if (!supportsUserInvalid) {
      const updateFallback = (input) => {
        const valid = input.validity.valid;
        input.classList.toggle('user-invalid-fallback', !valid);
        input.classList.toggle('user-valid-fallback', valid);
        syncField(input, !valid);
      };

      root.addEventListener(
        'invalid',
        (e) => {
          if (!e.target.checkValidity) return;
          dirtyState.set(e.target, { hasInteracted: true, hasBlurred: true });
          updateFallback(e.target);
        },
        true
      );
      root.addEventListener('input', (e) => {
        if (!e.target.checkValidity) return;
        const st = dirtyState.get(e.target) || { hasInteracted: false, hasBlurred: false };
        st.hasInteracted = true;
        dirtyState.set(e.target, st);
        if (st.hasBlurred) updateFallback(e.target);
      });
      root.addEventListener(
        'blur',
        (e) => {
          if (!e.target.checkValidity) return;
          const st = dirtyState.get(e.target) || { hasInteracted: false, hasBlurred: false };
          st.hasBlurred = true;
          dirtyState.set(e.target, st);
          if (st.hasInteracted) updateFallback(e.target);
        },
        true
      );
    } else {
      root.addEventListener('blur', (e) => syncField(e.target, true), true);
      root.addEventListener('input', (e) => {
        if (e.target.hasAttribute?.('aria-invalid')) syncField(e.target);
      });
      root.addEventListener('change', (e) => syncField(e.target, true), true);
      root.addEventListener(
        'invalid',
        (e) => {
          announced.add(e.target);
          syncField(e.target);
        },
        true
      );
    }
  }

  function initPublicNavbar() {
    const header = document.querySelector('.site-header');
    const inner = header?.querySelector('.header-inner');
    const menu = document.getElementById('site-menu');
    const menuBtn = header?.querySelector('.menu-button');
    if (!header || !inner || !menu || !menuBtn) return;

    if (!Object.hasOwn(HTMLElement.prototype, 'popover')) {
      import('https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js').catch(() => {});
    }

    let lastWidth = header.clientWidth;

    const measure = () => {
      const wasWide = header.classList.contains('is-wide');
      const wasOpen = !wasWide && menu.matches(':popover-open');
      if (wasOpen) menu.hidePopover();

      header.classList.add('is-measuring', 'is-wide');
      menu.removeAttribute('popover');

      const fits = inner.scrollWidth <= inner.clientWidth + 1;
      header.classList.toggle('is-wide', fits);
      if (!fits) {
        menu.setAttribute('popover', 'auto');
        if (wasOpen) menu.showPopover();
      }
      requestAnimationFrame(() => header.classList.remove('is-measuring'));
    };

    const ro = new ResizeObserver((entries) => {
      const width = entries[0]?.contentRect?.width || header.clientWidth;
      const isWide = header.classList.contains('is-wide');
      if (isWide || width > lastWidth) {
        measure();
      }
      lastWidth = width;
    });
    ro.observe(header);
    ro.observe(menu);
    measure();
  }

  function getCategoryIconName(cat) {
    const map = {
      'Frontend Developer': 'code',
      'Backend Developer': 'server',
      'Python Developer': 'python',
      'Data Analyst': 'chart',
      'Machine Learning': 'brain',
      Cybersecurity: 'shield',
    };
    return map[cat] || 'interview';
  }

  function getInitials(name = '') {
    const parts = String(name).trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return 'U';
    if (parts.length === 1) return parts[0][0].toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function buildBrandLogo(href = 'dashboard.html') {
    const iconBox = el('span', { className: 'brand-logo-icon' }, [
      el('img', { src: 'assets/favicon.svg', alt: '', width: 28, height: 28 }),
    ]);
    return el('a', { className: 'brand-logo', href }, [
      iconBox,
      el('span', {}, ['Interview', el('span', { className: 'brand-logo-accent', text: 'AI' })]),
    ]);
  }

  async function initAppShell(activeKey) {
    const user = await window.InterviewAPI.requireAuth();
    if (!user) return null;

    const navItems = [
      { key: 'dashboard', label: 'Dashboard', href: 'dashboard.html', icon: 'dashboard' },
      { key: 'interview', label: 'Mock Interview', href: 'categories.html', icon: 'interview' },
      { key: 'resume', label: 'Resume Analysis', href: 'resume-analysis.html', icon: 'resume' },
      { key: 'history', label: 'History', href: 'history.html', icon: 'history' },
      { key: 'profile', label: 'Profile', href: 'profile.html', icon: 'profile' },
      { key: 'settings', label: 'Settings', href: 'profile.html#settings', icon: 'settings' },
    ];

    const renderNavList = () =>
      el(
        'ul',
        { className: 'sidebar-nav' },
        navItems.map((item) =>
          el('li', {}, [
            el(
              'a',
              {
                className: 'nav-link',
                href: item.href,
                'aria-current': item.key === activeKey ? 'page' : null,
              },
              [svgIcon(item.icon), el('span', { text: item.label })]
            ),
          ])
        )
      );

    const handleLogout = async () => {
      try {
        await window.InterviewAPI.apiRequest('/auth/logout', { method: 'POST' });
      } catch (_) {
        // Proceed clearing client token regardless
      }
      window.InterviewAPI.clearAuthSession();
      window.location.replace('login.html');
    };

    const sidebarTarget = document.getElementById('app-sidebar');
    if (sidebarTarget) {
      sidebarTarget.replaceChildren(
        buildBrandLogo('dashboard.html'),
        el('nav', { 'aria-label': 'Primary sidebar' }, [renderNavList()]),
        el('div', { className: 'sidebar-footer' }, [
          el(
            'button',
            {
              type: 'button',
              className: 'nav-link logout-btn',
              onClick: handleLogout,
            },
            [svgIcon('logout'), el('span', { text: 'Logout' })]
          ),
        ])
      );
    }

    // Mobile drawer (<dialog class="Drawer">)
    let mobileDrawer = document.getElementById('mobile-drawer');
    if (!mobileDrawer) {
      const closeBtn = el('button', {
        type: 'button',
        id: 'drawer-close-btn',
        className: 'icon-btn',
        'aria-label': 'Close menu',
        autofocus: true,
      }, [svgIcon('close', 'nav-link-icon')]);

      const sheet = el('nav', { className: 'Drawer-sheet', 'aria-label': 'Mobile navigation' }, [
        el('div', { className: 'drawer-header' }, [buildBrandLogo('dashboard.html'), closeBtn]),
        renderNavList(),
        el('div', { className: 'sidebar-footer' }, [
          el(
            'button',
            {
              type: 'button',
              className: 'nav-link logout-btn',
              onClick: handleLogout,
            },
            [svgIcon('logout'), el('span', { text: 'Logout' })]
          ),
        ]),
      ]);

      const scroller = el('div', { className: 'Drawer-scroller' }, [sheet]);
      mobileDrawer = el('dialog', { className: 'Drawer', id: 'mobile-drawer', 'aria-label': 'Navigation drawer' }, [
        scroller,
      ]);
      document.body.appendChild(mobileDrawer);
    }

    // Topbar
    const topbarTarget = document.getElementById('app-topbar');
    if (topbarTarget) {
      const openDrawerBtn = el(
        'button',
        {
          type: 'button',
          id: 'drawer-open-btn',
          className: 'drawer-toggle-btn',
          'aria-label': 'Open navigation menu',
          'aria-expanded': 'false',
          'aria-controls': 'mobile-drawer',
        },
        [svgIcon('menu')]
      );

      const searchInput = el('input', {
        type: 'search',
        id: 'global-search-input',
        className: 'topbar-search-input',
        placeholder: 'Search categories, pages, or history...',
        'aria-label': 'Search categories, pages, or history',
        autocomplete: 'off',
      });
      const searchDropdown = el('div', {
        id: 'global-search-dropdown',
        className: 'search-results-dropdown',
        hidden: true,
      });

      const searchBox = el('search', { className: 'topbar-search-wrap' }, [
        svgIcon('search', 'topbar-search-icon'),
        searchInput,
        searchDropdown,
      ]);

      const notifDot = el('span', { className: 'notif-dot', id: 'topbar-notif-dot', hidden: true });
      const notifBtn = el(
        'button',
        {
          type: 'button',
          className: 'icon-btn',
          'aria-label': 'Notifications',
          popovertarget: 'notifications-popover',
        },
        [svgIcon('bell'), notifDot]
      );

      const notifPopover = el(
        'div',
        { id: 'notifications-popover', className: 'topbar-popover', popover: 'auto' },
        [
          el('p', { className: 'card-title', style: 'font-size:0.95rem;margin-bottom:0.5rem;', text: 'Recent Activity' }),
          el('div', { id: 'notifications-list', className: 'form-stack', style: 'gap:0.45rem;' }, [
            el('p', { className: 'field-hint', text: 'Loading recent activity...' }),
          ]),
        ]
      );

      const avatarContent = user.profileImage
        ? el('img', { src: user.profileImage, alt: user.name })
        : el('span', { text: getInitials(user.name) });

      const profileBtn = el(
        'button',
        {
          type: 'button',
          className: 'user-pill-btn',
          popovertarget: 'profile-menu-popover',
          'aria-label': 'Open profile menu',
        },
        [
          el('span', { className: 'user-avatar-sm', id: 'topbar-user-avatar' }, [avatarContent]),
          el('span', { className: 'user-pill-meta' }, [
            el('span', { className: 'user-pill-name', id: 'topbar-user-name', text: user.name }),
            el('span', {
              className: 'user-pill-role',
              id: 'topbar-user-track',
              text: user.targetCareerTrack || 'Candidate',
            }),
          ]),
        ]
      );

      const profilePopover = el(
        'div',
        { id: 'profile-menu-popover', className: 'topbar-popover', popover: 'auto' },
        [
          el('ul', { className: 'popover-menu-list' }, [
            el('li', {}, [el('a', { href: 'profile.html' }, [svgIcon('profile'), 'My Profile'])]),
            el('li', {}, [el('a', { href: 'performance.html' }, [svgIcon('chart'), 'Performance Analysis'])]),
            el('li', {}, [el('a', { href: 'profile.html#settings' }, [svgIcon('settings'), 'Account Settings'])]),
            el('li', {}, [el('a', { href: 'pricing.html' }, [svgIcon('bulb'), 'Plans & Pricing'])]),
            el('li', {}, [
              el('button', { type: 'button', className: 'logout-btn', onClick: handleLogout }, [
                svgIcon('logout'),
                'Logout',
              ]),
            ]),
          ]),
        ]
      );

      topbarTarget.replaceChildren(
        el('div', { className: 'topbar-left' }, [openDrawerBtn, searchBox]),
        el('div', { className: 'topbar-right' }, [notifBtn, notifPopover, profileBtn, profilePopover])
      );

      // Wire mobile drawer behavior
      const scroller = mobileDrawer.querySelector('.Drawer-scroller');
      const sheet = mobileDrawer.querySelector('.Drawer-sheet');
      const closeBtn = document.getElementById('drawer-close-btn');

      const openDrawer = async () => {
        mobileDrawer.showModal();
        if (!CSS.supports('scroll-initial-target', 'nearest')) {
          scroller.scrollTo({ left: scroller.offsetWidth, behavior: 'instant' });
          await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        }
        scroller.scrollTo({ left: 0, behavior: 'auto' });
      };

      const closeDrawer = () => {
        scroller.scrollTo({ left: scroller.offsetWidth, behavior: 'auto' });
      };

      if (!CSS.supports('animation-timeline: scroll()')) {
        scroller.addEventListener('scroll', () => {
          const ratio = Math.max(0, Math.min(1, 1 - scroller.scrollLeft / Math.max(1, sheet.offsetWidth)));
          mobileDrawer.style.setProperty('--drawer-backdrop', String(ratio));
        });
      }

      const visibleThreshold = 1 / Math.max(320, window.innerWidth);
      const observer = new IntersectionObserver(
        (entries) => {
          const entry = entries.at(-1);
          if (!entry) return;
          if (entry.intersectionRatio < visibleThreshold && mobileDrawer.open) {
            mobileDrawer.close();
            openDrawerBtn.setAttribute('aria-expanded', 'false');
          }
          if (entry.intersectionRatio === 1) {
            openDrawerBtn.setAttribute('aria-expanded', 'true');
          }
        },
        { root: mobileDrawer, threshold: [visibleThreshold, 1] }
      );
      observer.observe(sheet);

      openDrawerBtn.addEventListener('click', openDrawer);
      closeBtn.addEventListener('click', closeDrawer);
      mobileDrawer.addEventListener('click', (e) => {
        if (!sheet.contains(e.target)) closeDrawer();
      });
      mobileDrawer.addEventListener('cancel', (e) => {
        if (e.cancelable) {
          e.preventDefault();
          closeDrawer();
        }
      });

      // Global Quick Search
      const staticSearchTargets = [
        { title: 'Dashboard', meta: 'Page', href: 'dashboard.html' },
        { title: 'Category Selection', meta: 'Mock Interviews', href: 'categories.html' },
        { title: 'Performance Analysis', meta: 'Analytics', href: 'performance.html' },
        { title: 'Interview History', meta: 'Records', href: 'history.html' },
        { title: 'Resume Analysis', meta: 'PDF Skill Match', href: 'resume-analysis.html' },
        { title: 'Profile & Settings', meta: 'Account', href: 'profile.html' },
        { title: 'Frontend Developer', meta: 'Category', href: 'categories.html?category=Frontend+Developer' },
        { title: 'Backend Developer', meta: 'Category', href: 'categories.html?category=Backend+Developer' },
        { title: 'Python Developer', meta: 'Category', href: 'categories.html?category=Python+Developer' },
        { title: 'Data Analyst', meta: 'Category', href: 'categories.html?category=Data+Analyst' },
        { title: 'Machine Learning', meta: 'Category', href: 'categories.html?category=Machine+Learning' },
        { title: 'Cybersecurity', meta: 'Category', href: 'categories.html?category=Cybersecurity' },
      ];

      searchInput.addEventListener('input', () => {
        const q = searchInput.value.trim().toLowerCase();
        if (!q) {
          searchDropdown.hidden = true;
          return;
        }
        const matches = staticSearchTargets.filter(
          (item) => item.title.toLowerCase().includes(q) || item.meta.toLowerCase().includes(q)
        );
        searchDropdown.replaceChildren();
        if (!matches.length) {
          searchDropdown.appendChild(
            el('div', { className: 'search-result-item', text: 'No matching sections or categories.' })
          );
        } else {
          matches.slice(0, 6).forEach((m) => {
            searchDropdown.appendChild(
              el('a', { className: 'search-result-item', href: m.href }, [
                el('span', { text: m.title }),
                el('span', { className: 'badge badge-blue', text: m.meta }),
              ])
            );
          });
        }
        searchDropdown.hidden = false;
      });

      document.addEventListener('click', (e) => {
        if (!searchBox.contains(e.target)) {
          searchDropdown.hidden = true;
        }
      });

      // Populate Notifications popover lightly from /api/performance
      window.InterviewAPI.apiRequest('/performance')
        .then((perf) => {
          const list = document.getElementById('notifications-list');
          if (!list) return;
          const recent = perf.recentSessions || [];
          list.replaceChildren();
          if (!recent.length) {
            list.appendChild(
              el('p', {
                className: 'field-hint',
                text: 'No interview activity yet. Start your first mock interview!',
              })
            );
            return;
          }
          notifDot.hidden = false;
          recent.slice(0, 4).forEach((s) => {
            list.appendChild(
              el(
                'a',
                {
                  className: 'search-result-item',
                  href: s.status === 'completed' ? `feedback.html?sessionId=${s.id}` : `interview.html?sessionId=${s.id}`,
                },
                [
                  el('span', { text: s.selectedCategory }),
                  el('span', {
                    className: s.status === 'completed' ? 'badge badge-green' : 'badge badge-amber',
                    text: s.status === 'completed' ? `${s.averageScore}%` : 'In Progress',
                  }),
                ]
              )
            );
          });
        })
        .catch(() => {});
    }

    initDialogs();
    initProgressRings();
    initValidation();
    return user;
  }

  function formatDate(iso) {
    if (!iso) return '—';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '—';
    return d.toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' });
  }

  window.InterviewUI = {
    el,
    svgIcon,
    showToast,
    createProgressRing,
    initProgressRings,
    initDialogs,
    initValidation,
    initPublicNavbar,
    initAppShell,
    getCategoryIconName,
    getInitials,
    formatDate,
  };
})();
