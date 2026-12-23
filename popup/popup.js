(function initWebEraPopup() {
  'use strict';

  const config = globalThis.WebEraConfig;
  if (!config) {
    return;
  }

  const allSites = config.getAllSites();

  const toggleEnabled = document.getElementById('toggle-enabled');
  const siteSwitcher = document.getElementById('site-switcher');
  const statusBar = document.getElementById('site-status');
  const statusText = document.getElementById('status-text');
  const controlsBody = document.getElementById('controls-body');
  const eraSectionTitle = document.getElementById('era-section-title');
  const eraGrid = document.getElementById('era-grid');
  const themeButtons = Array.from(document.querySelectorAll('.theme-btn'));
  const settingsList = document.getElementById('settings-list');
  const resetBtn = document.getElementById('btn-reset');
  const saveFeedback = document.getElementById('save-feedback');

  let activeTabId = null;
  let activeTabSiteId = null;
  let selectedSiteId = 'youtube';
  const settingsBySite = {};
  let feedbackTimer = null;

  for (let i = 0; i < allSites.length; i += 1) {
    const s = allSites[i];
    settingsBySite[s.id] = config.sanitizeSiteSettings(s.id, s.defaultSettings);
  }

  function getSelectedSite() {
    return config.getSiteConfig(selectedSiteId) || allSites[0];
  }

  function getCurrentSettings() {
    const site = getSelectedSite();
    if (!settingsBySite[site.id]) {
      settingsBySite[site.id] = config.sanitizeSiteSettings(site.id, site.defaultSettings);
    }
    return settingsBySite[site.id];
  }

  function showFeedback(text) {
    if (!saveFeedback) {
      return;
    }
    saveFeedback.textContent = text;
    if (feedbackTimer !== null) {
      window.clearTimeout(feedbackTimer);
    }
    feedbackTimer = window.setTimeout(() => {
      saveFeedback.textContent = 'Saved automatically';
      feedbackTimer = null;
    }, 1500);
  }

  function updateStatusBanner() {
    if (!statusBar || !statusText) {
      return;
    }
    const site = getSelectedSite();
    const settings = getCurrentSettings();

    statusBar.classList.remove('is-active', 'is-disabled');

    if (!settings.enabled) {
      statusBar.classList.add('is-disabled');
      statusText.textContent = 'WebEra paused — ' + site.name + ' shows stock layout';
      return;
    }

    if (activeTabSiteId === site.id) {
      statusBar.classList.add('is-active');
      statusText.textContent =
        settings.era === 'modern'
          ? site.name + ' detected — Modern view active'
          : site.name + ' active — showing ' + settings.era + ' era live';
    } else {
      statusText.textContent =
        'Open ' + site.sampleUrl + ' to preview — settings still save';
    }
  }

  function pushToActiveTab(siteId, sanitized) {
    if (activeTabSiteId !== siteId || activeTabId === null) {
      return;
    }
    if (typeof chrome === 'undefined' || !chrome.tabs || !chrome.tabs.sendMessage) {
      return;
    }
    try {
      chrome.tabs.sendMessage(
        activeTabId,
        {
          type: 'WEBERA_UPDATE_SETTINGS',
          siteId,
          settings: sanitized,
        },
        () => {
          void chrome.runtime.lastError;
        }
      );
    } catch (_err) {
      // Safe fallback; storage.onChanged still syncs open tabs.
    }
  }

  function saveSiteSettings(siteId, nextRaw, feedbackText) {
    const sanitized = config.sanitizeSiteSettings(siteId, nextRaw);
    settingsBySite[siteId] = sanitized;
    renderAll();

    const storageKey = config.getStorageKey(siteId);
    if (
      storageKey &&
      typeof chrome !== 'undefined' &&
      chrome.storage &&
      chrome.storage.sync
    ) {
      const payload = {};
      payload[storageKey] = sanitized;
      chrome.storage.sync.set(payload, () => {
        if (chrome.runtime && chrome.runtime.lastError) {
          showFeedback('Could not save');
          return;
        }
        pushToActiveTab(siteId, sanitized);
        showFeedback(feedbackText || 'Applied!');
      });
    } else {
      showFeedback(feedbackText || 'Updated');
    }
  }

  function renderSiteSwitcher() {
    if (!siteSwitcher) {
      return;
    }
    siteSwitcher.replaceChildren();

    for (let i = 0; i < allSites.length; i += 1) {
      const site = allSites[i];
      const pill = document.createElement('button');
      pill.type = 'button';
      pill.className = 'site-pill is-' + site.id;
      if (site.id === selectedSiteId) {
        pill.classList.add('is-selected');
      }
      pill.setAttribute('role', 'tab');
      pill.setAttribute('aria-selected', site.id === selectedSiteId ? 'true' : 'false');
      pill.textContent = site.shortName || site.name;
      pill.addEventListener('click', () => {
        selectedSiteId = site.id;
        renderAll();
      });
      siteSwitcher.appendChild(pill);
    }
  }

  function renderEraCards() {
    if (!eraGrid) {
      return;
    }
    const site = getSelectedSite();
    const settings = getCurrentSettings();

    if (eraSectionTitle) {
      eraSectionTitle.textContent = 'Choose ' + site.name + ' Era';
    }

    eraGrid.replaceChildren();
    for (let i = 0; i < site.eras.length; i += 1) {
      const era = site.eras[i];
      const isSelected = settings.era === era.id;

      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'era-card';
      if (isSelected) {
        card.classList.add('is-selected');
      }
      card.setAttribute('role', 'radio');
      card.setAttribute('aria-checked', isSelected ? 'true' : 'false');

      const badge = document.createElement('span');
      badge.className = 'era-badge era-badge-' + era.id;
      badge.textContent = era.badge;

      const title = document.createElement('span');
      title.className = 'era-title';
      title.textContent = era.label;

      const desc = document.createElement('span');
      desc.className = 'era-desc';
      desc.textContent = era.subtitle;

      card.appendChild(badge);
      card.appendChild(title);
      card.appendChild(desc);

      card.addEventListener('click', () => {
        const preset = config.getEraPreset(site.id, era.id);
        if (!preset) {
          return;
        }
        saveSiteSettings(
          site.id,
          Object.assign({}, preset, { enabled: true }),
          era.id === 'modern'
            ? site.name + ': Modern'
            : site.name + ': ' + era.id + ' era'
        );
      });

      eraGrid.appendChild(card);
    }
  }

  function renderSettingsList() {
    if (!settingsList) {
      return;
    }
    const site = getSelectedSite();
    const settings = getCurrentSettings();
    const options = site.settingOptions || [];

    settingsList.replaceChildren();
    for (let i = 0; i < options.length; i += 1) {
      const opt = options[i];
      const isSelect = opt.type === 'select';
      const isText = opt.type === 'text';
      const row = document.createElement(isSelect || isText ? 'div' : 'label');
      row.className = isText ? 'setting-row setting-row-text' : 'setting-row';

      const copy = document.createElement('span');
      copy.className = 'setting-copy';

      const nameEl = document.createElement('span');
      nameEl.className = 'setting-name';
      nameEl.textContent = opt.label;

      const hintEl = document.createElement('span');
      hintEl.className = 'setting-hint';
      hintEl.textContent = opt.hint;

      copy.appendChild(nameEl);
      copy.appendChild(hintEl);
      row.appendChild(copy);

      if (isSelect) {
        const select = document.createElement('select');
        select.className = 'select-input';
        select.setAttribute('aria-label', opt.label);
        for (let j = 0; j < opt.choices.length; j += 1) {
          const choice = opt.choices[j];
          const optionEl = document.createElement('option');
          optionEl.value = choice.value;
          optionEl.textContent = choice.label;
          select.appendChild(optionEl);
        }
        select.value = settings[opt.key];
        select.disabled = Boolean(opt.dependsOn && !settings[opt.dependsOn]);
        select.addEventListener('change', () => {
          const patch = {};
          patch[opt.key] = select.value;
          saveSiteSettings(
            site.id,
            Object.assign({}, getCurrentSettings(), patch),
            'Updated'
          );
        });
        row.appendChild(select);
      } else if (isText) {
        const textInput = document.createElement('input');
        textInput.type = 'text';
        textInput.className = 'text-input';
        textInput.setAttribute('aria-label', opt.label);
        textInput.maxLength = 300;
        if (opt.placeholder) {
          textInput.placeholder = opt.placeholder;
        }
        textInput.value = typeof settings[opt.key] === 'string' ? settings[opt.key] : '';
        const commitText = () => {
          const patch = {};
          patch[opt.key] = textInput.value;
          saveSiteSettings(
            site.id,
            Object.assign({}, getCurrentSettings(), patch),
            'Filter saved'
          );
        };
        textInput.addEventListener('change', commitText);
        textInput.addEventListener('keydown', (evt) => {
          if (evt.key === 'Enter') {
            evt.preventDefault();
            commitText();
          }
        });
        row.appendChild(textInput);
      } else {
        const check = document.createElement('input');
        check.type = 'checkbox';
        check.className = 'mini-check';
        check.checked = Boolean(settings[opt.key]);
        check.addEventListener('change', () => {
          const patch = {};
          patch[opt.key] = check.checked;
          saveSiteSettings(
            site.id,
            Object.assign({}, getCurrentSettings(), patch),
            'Updated'
          );
        });
        row.appendChild(check);
      }

      settingsList.appendChild(row);
    }
  }

  function renderAll() {
    const settings = getCurrentSettings();

    renderSiteSwitcher();

    if (toggleEnabled) {
      toggleEnabled.checked = settings.enabled;
    }

    if (controlsBody) {
      controlsBody.classList.toggle('is-dimmed', !settings.enabled);
    }

    renderEraCards();

    const themeDisabled = settings.era === 'modern';
    for (let i = 0; i < themeButtons.length; i += 1) {
      const btn = themeButtons[i];
      const isSelected = btn.dataset.theme === settings.themeMode;
      btn.classList.toggle('is-selected', isSelected);
      btn.setAttribute('aria-checked', isSelected ? 'true' : 'false');
      btn.disabled = themeDisabled;
    }

    renderSettingsList();
    updateStatusBanner();
  }

  function wireStaticControls() {
    if (toggleEnabled) {
      toggleEnabled.addEventListener('change', () => {
        const site = getSelectedSite();
        saveSiteSettings(
          site.id,
          Object.assign({}, getCurrentSettings(), { enabled: toggleEnabled.checked }),
          toggleEnabled.checked ? site.name + ' enabled' : site.name + ' paused'
        );
      });
    }

    for (let i = 0; i < themeButtons.length; i += 1) {
      const btn = themeButtons[i];
      btn.addEventListener('click', () => {
        const themeMode = btn.dataset.theme;
        if (!config.ALLOWED_THEME_MODES.includes(themeMode)) {
          return;
        }
        const site = getSelectedSite();
        saveSiteSettings(
          site.id,
          Object.assign({}, getCurrentSettings(), { themeMode }),
          themeMode === 'auto' ? 'Matching site theme' : 'Switched to ' + themeMode
        );
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        const site = getSelectedSite();
        const settings = getCurrentSettings();
        const preset =
          config.getEraPreset(site.id, settings.era) || site.defaultSettings;
        saveSiteSettings(
          site.id,
          Object.assign({}, preset, { enabled: settings.enabled }),
          'Reset to era defaults'
        );
      });
    }
  }

  function loadAllSettings() {
    const keys = [];
    for (let i = 0; i < allSites.length; i += 1) {
      keys.push(config.getStorageKey(allSites[i].id));
    }

    if (typeof chrome === 'undefined' || !chrome.storage || !chrome.storage.sync) {
      renderAll();
      return;
    }

    chrome.storage.sync.get(keys, (result) => {
      if (chrome.runtime && chrome.runtime.lastError) {
        renderAll();
        return;
      }
      for (let i = 0; i < allSites.length; i += 1) {
        const site = allSites[i];
        const key = config.getStorageKey(site.id);
        const raw =
          result && Object.prototype.hasOwnProperty.call(result, key)
            ? result[key]
            : site.defaultSettings;
        settingsBySite[site.id] = config.sanitizeSiteSettings(site.id, raw);
      }
      renderAll();
    });
  }

  function detectActiveTab() {
    if (typeof chrome === 'undefined' || !chrome.tabs || !chrome.tabs.query) {
      renderAll();
      return;
    }

    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (chrome.runtime && chrome.runtime.lastError) {
        renderAll();
        return;
      }
      const tab = Array.isArray(tabs) && tabs.length > 0 ? tabs[0] : null;
      if (tab && typeof tab.id === 'number') {
        activeTabId = tab.id;
      }
      if (tab && typeof tab.url === 'string') {
        try {
          const parsed = new URL(tab.url);
          const matched = config.resolveSiteFromHostname(parsed.hostname);
          if (matched) {
            activeTabSiteId = matched.id;
            selectedSiteId = matched.id;
          }
        } catch (_err) {
          activeTabSiteId = null;
        }
      }
      renderAll();
    });
  }

  wireStaticControls();
  renderAll();
  loadAllSettings();
  detectActiveTab();
})();
