(function initYouTubeAdapter(root) {
  'use strict';

  const TAGLINE_ID = 'webera-yt-tagline';
  const WORDMARK_ID = 'webera-classic-wordmark';
  const CLASSIC_LOGO_ATTR = 'data-webera-classic-logo';
  const TOPNAV_ID = 'webera-2009-topnav';
  const TOPNAV_ATTR = 'data-webera-2009-nav';
  const DISLIKE_COUNT_ID = 'webera-dislike-count';
  const RATIO_BAR_ID = 'webera-ratio-bar';
  const RATIO_FILL_ID = 'webera-ratio-fill';

  const TOPNAV_ITEMS = Object.freeze([
    Object.freeze({ label: 'Home', href: '/' }),
    Object.freeze({ label: 'Subscriptions', href: '/feed/subscriptions' }),
    Object.freeze({ label: 'History', href: '/feed/history' }),
    Object.freeze({ label: 'Watch Later', href: '/playlist?list=WL' }),
    Object.freeze({ label: 'Playlists', href: '/feed/playlists' }),
    Object.freeze({ label: 'Liked Videos', href: '/playlist?list=LL' }),
  ]);

  const ERA_TAGLINES = Object.freeze({
    '2009': 'Broadcast Yourself',
    '2013': 'Classic 2013',
    '2016': 'Classic 2016',
  });

  let currentSettings = null;
  let mastheadObserver = null;
  let watchObserver = null;
  let listenersAttached = false;
  let syncTimer = null;

  let lastVideoId = null;
  let lastVotes = null;
  let inFlightVideoId = null;

  function removeElementById(id) {
    const existing = document.getElementById(id);
    if (existing && existing.parentNode) {
      existing.parentNode.removeChild(existing);
    }
  }

  function removeDislikeUI() {
    removeElementById(DISLIKE_COUNT_ID);
    removeElementById(RATIO_BAR_ID);
  }

  function disconnectMastheadObserver() {
    if (mastheadObserver) {
      mastheadObserver.disconnect();
      mastheadObserver = null;
    }
  }

  function disconnectWatchObserver() {
    if (watchObserver) {
      watchObserver.disconnect();
      watchObserver = null;
    }
  }

  function clearPendingTimer() {
    if (syncTimer !== null) {
      window.clearTimeout(syncTimer);
      syncTimer = null;
    }
  }

  function shouldShowTagline(settings) {
    if (!settings || !settings.enabled || settings.era === 'modern') {
      return false;
    }
    return Boolean(settings.classicTagline && ERA_TAGLINES[settings.era]);
  }

  function shouldShowClassicWordmark(settings) {
    if (!settings || !settings.enabled || settings.era === 'modern') {
      return false;
    }
    return Boolean(settings.hideModernClutter);
  }

  function removeClassicWordmark() {
    removeElementById(WORDMARK_ID);
    if (document.documentElement) {
      document.documentElement.removeAttribute(CLASSIC_LOGO_ATTR);
    }
  }

  function ensureClassicWordmark(settings) {
    if (!shouldShowClassicWordmark(settings)) {
      removeClassicWordmark();
      return true;
    }

    const logoLink = document.querySelector('ytd-topbar-logo-renderer a#logo');
    if (!logoLink) {
      if (document.documentElement) {
        document.documentElement.removeAttribute(CLASSIC_LOGO_ATTR);
      }
      return false;
    }

    let wordmark = document.getElementById(WORDMARK_ID);
    if (!wordmark) {
      wordmark = document.createElement('span');
      wordmark.id = WORDMARK_ID;
      wordmark.setAttribute('aria-hidden', 'true');

      const youSpan = document.createElement('span');
      youSpan.className = 'webera-word-you';
      youSpan.textContent = 'You';

      const tubeSpan = document.createElement('span');
      tubeSpan.className = 'webera-word-tube';
      tubeSpan.textContent = 'Tube';

      wordmark.appendChild(youSpan);
      wordmark.appendChild(tubeSpan);
      logoLink.appendChild(wordmark);
    } else if (wordmark.parentElement !== logoLink) {
      logoLink.appendChild(wordmark);
    }

    // Only hide YouTube's built-in/Premium logo AFTER our classic wordmark mounts.
    if (document.documentElement) {
      document.documentElement.setAttribute(CLASSIC_LOGO_ATTR, 'true');
    }
    return true;
  }

  function shouldShow2009TopNav(settings) {
    if (!settings || !settings.enabled) {
      return false;
    }
    return settings.era === '2009' && Boolean(settings.hideModernClutter);
  }

  function remove2009TopNav() {
    removeElementById(TOPNAV_ID);
    if (document.documentElement) {
      document.documentElement.removeAttribute(TOPNAV_ATTR);
    }
  }

  function update2009TopNavActive(nav) {
    const current = window.location.pathname + window.location.search;
    const links = nav.querySelectorAll('a.webera-nav-link');
    for (let i = 0; i < links.length; i += 1) {
      const link = links[i];
      const href = link.getAttribute('href');
      const isActive =
        href === '/'
          ? window.location.pathname === '/'
          : current.startsWith(href);
      link.classList.toggle('is-active', isActive);
    }
  }

  function ensure2009TopNav(settings) {
    if (!shouldShow2009TopNav(settings)) {
      remove2009TopNav();
      return true;
    }

    const container = document.getElementById('masthead-container');
    if (!container) {
      if (document.documentElement) {
        document.documentElement.removeAttribute(TOPNAV_ATTR);
      }
      return false;
    }

    let nav = document.getElementById(TOPNAV_ID);
    if (!nav) {
      nav = document.createElement('nav');
      nav.id = TOPNAV_ID;
      nav.setAttribute('aria-label', 'Classic YouTube navigation');

      for (let i = 0; i < TOPNAV_ITEMS.length; i += 1) {
        const item = TOPNAV_ITEMS[i];
        const link = document.createElement('a');
        link.className = 'webera-nav-link';
        link.setAttribute('href', item.href);
        link.textContent = item.label;
        nav.appendChild(link);
      }

      container.appendChild(nav);
    } else if (nav.parentElement !== container) {
      container.appendChild(nav);
    }

    update2009TopNavActive(nav);
    // Only hide the dead hamburger button and shift content AFTER the nav mounts.
    if (document.documentElement) {
      document.documentElement.setAttribute(TOPNAV_ATTR, 'true');
    }
    return true;
  }

  function syncVideoPiP(settings) {
    const videos = document.querySelectorAll('video.html5-main-video, #movie_player video');
    const shouldDisable = Boolean(
      settings &&
        settings.enabled &&
        settings.era !== 'modern' &&
        settings.classicPlayer &&
        settings.hideModernClutter
    );
    for (let i = 0; i < videos.length; i += 1) {
      try {
        videos[i].disablePictureInPicture = shouldDisable;
      } catch (_err) {
        // Ignore browsers/elements that disallow setting PiP flag.
      }
    }
  }

  function ensureTagline(settings) {
    if (!shouldShowTagline(settings)) {
      removeElementById(TAGLINE_ID);
      return true;
    }

    const logoRenderer = document.querySelector('ytd-topbar-logo-renderer');
    if (!logoRenderer) {
      return false;
    }

    const text = ERA_TAGLINES[settings.era];
    let badge = document.getElementById(TAGLINE_ID);

    if (!badge) {
      badge = document.createElement('span');
      badge.id = TAGLINE_ID;
      badge.setAttribute('aria-hidden', 'true');
      badge.setAttribute('data-webera-tagline-era', settings.era);
      badge.textContent = text;
      logoRenderer.appendChild(badge);
    } else {
      if (badge.textContent !== text) {
        badge.textContent = text;
      }
      badge.setAttribute('data-webera-tagline-era', settings.era);
      if (badge.parentElement !== logoRenderer) {
        logoRenderer.appendChild(badge);
      }
    }

    return true;
  }

  function extractWatchVideoId() {
    if (window.location.pathname !== '/watch') {
      return null;
    }
    const config = root.WebEraConfig;
    const params = new URLSearchParams(window.location.search);
    const id = params.get('v');
    if (config && config.isValidVideoId(id)) {
      return id;
    }
    return null;
  }

  function findDislikeButton() {
    const selectors = [
      'ytd-watch-metadata dislike-button-view-model button',
      'ytd-watch-metadata ytd-segmented-like-dislike-button-renderer #segmented-dislike-button button',
      'ytd-watch-metadata button[aria-label*="Dislike" i]',
    ];
    for (let i = 0; i < selectors.length; i += 1) {
      const btn = document.querySelector(selectors[i]);
      if (btn) {
        return btn;
      }
    }
    return null;
  }

  function findSegmentedWrapper() {
    const selectors = [
      'ytd-watch-metadata segmented-like-dislike-button-view-model',
      'ytd-watch-metadata ytd-segmented-like-dislike-button-renderer',
    ];
    for (let i = 0; i < selectors.length; i += 1) {
      const el = document.querySelector(selectors[i]);
      if (el) {
        return el;
      }
    }
    const likeView = document.querySelector('ytd-watch-metadata like-button-view-model');
    if (likeView && likeView.parentElement) {
      return likeView.parentElement;
    }
    return null;
  }

  function renderDislikeUI(votes) {
    if (!votes || !votes.ok) {
      removeDislikeUI();
      return false;
    }

    const config = root.WebEraConfig;
    const dislikeBtn = findDislikeButton();
    if (!dislikeBtn) {
      return false;
    }

    const formattedDislikes = config.formatCompactCount(votes.dislikes);
    const formattedLikes = config.formatCompactCount(votes.likes);

    let countEl = document.getElementById(DISLIKE_COUNT_ID);
    if (!countEl) {
      countEl = document.createElement('span');
      countEl.id = DISLIKE_COUNT_ID;
      countEl.setAttribute('aria-hidden', 'true');
      dislikeBtn.appendChild(countEl);
    } else if (countEl.parentElement !== dislikeBtn) {
      dislikeBtn.appendChild(countEl);
    }
    countEl.textContent = formattedDislikes;

    const total = votes.likes + votes.dislikes;
    const ratioPct = total > 0 ? (votes.likes / total) * 100 : 100;
    const ratioLabel =
      formattedLikes +
      ' likes / ' +
      formattedDislikes +
      ' dislikes (' +
      ratioPct.toFixed(1) +
      '%)';

    const wrapper = findSegmentedWrapper();
    if (wrapper) {
      let bar = document.getElementById(RATIO_BAR_ID);
      let fill = document.getElementById(RATIO_FILL_ID);

      if (!bar) {
        bar = document.createElement('div');
        bar.id = RATIO_BAR_ID;
        bar.setAttribute('role', 'img');
        fill = document.createElement('div');
        fill.id = RATIO_FILL_ID;
        bar.appendChild(fill);
        wrapper.appendChild(bar);
      } else {
        if (!fill) {
          fill = document.createElement('div');
          fill.id = RATIO_FILL_ID;
          bar.appendChild(fill);
        }
        if (bar.parentElement !== wrapper) {
          wrapper.appendChild(bar);
        }
      }

      bar.setAttribute('title', ratioLabel);
      bar.setAttribute('aria-label', ratioLabel);
      fill.style.width = ratioPct.toFixed(2) + '%';
    }

    return true;
  }

  function observeWatchUntilMounted() {
    disconnectWatchObserver();
    if (!currentSettings || !currentSettings.enabled || !currentSettings.restoreDislikes) {
      return;
    }

    const watchRoot = document.querySelector('ytd-watch-metadata') || document.body;
    if (!watchRoot || typeof MutationObserver !== 'function') {
      return;
    }

    watchObserver = new MutationObserver(() => {
      if (!lastVotes || !lastVotes.ok) {
        return;
      }
      if (renderDislikeUI(lastVotes)) {
        disconnectWatchObserver();
      }
    });

    watchObserver.observe(watchRoot, {
      childList: true,
      subtree: true,
    });
  }

  function syncDislikes() {
    if (!currentSettings || !currentSettings.enabled || !currentSettings.restoreDislikes) {
      disconnectWatchObserver();
      removeDislikeUI();
      lastVideoId = null;
      lastVotes = null;
      inFlightVideoId = null;
      return;
    }

    const videoId = extractWatchVideoId();
    if (!videoId) {
      disconnectWatchObserver();
      removeDislikeUI();
      lastVideoId = null;
      lastVotes = null;
      inFlightVideoId = null;
      return;
    }

    if (videoId === lastVideoId && lastVotes && lastVotes.ok) {
      const mounted = renderDislikeUI(lastVotes);
      if (!mounted) {
        observeWatchUntilMounted();
      } else {
        disconnectWatchObserver();
      }
      return;
    }

    if (videoId === inFlightVideoId) {
      return;
    }

    if (typeof chrome === 'undefined' || !chrome.runtime || !chrome.runtime.sendMessage) {
      return;
    }

    removeDislikeUI();
    inFlightVideoId = videoId;

    chrome.runtime.sendMessage(
      { type: 'WEBERA_FETCH_DISLIKES', videoId },
      (response) => {
        if (chrome.runtime && chrome.runtime.lastError) {
          if (inFlightVideoId === videoId) {
            inFlightVideoId = null;
          }
          return;
        }
        if (inFlightVideoId !== videoId) {
          return;
        }
        inFlightVideoId = null;

        // Ignore stale response if the user navigated away.
        if (extractWatchVideoId() !== videoId) {
          return;
        }
        if (!currentSettings || !currentSettings.enabled || !currentSettings.restoreDislikes) {
          return;
        }

        if (response && response.ok) {
          lastVideoId = videoId;
          lastVotes = response;
          const mounted = renderDislikeUI(response);
          if (!mounted) {
            observeWatchUntilMounted();
          }
        } else {
          lastVideoId = videoId;
          lastVotes = null;
          removeDislikeUI();
        }
      }
    );
  }

  function scheduleSync() {
    clearPendingTimer();
    syncTimer = window.setTimeout(() => {
      syncTimer = null;
      if (!currentSettings) {
        return;
      }
      const wordmarkOk = ensureClassicWordmark(currentSettings);
      const taglineOk = ensureTagline(currentSettings);
      const topNavOk = ensure2009TopNav(currentSettings);
      if (wordmarkOk && taglineOk && topNavOk) {
        disconnectMastheadObserver();
      }
      syncDislikes();
      syncVideoPiP(currentSettings);
    }, 100);
  }

  function observeUntilLogoMounts() {
    disconnectMastheadObserver();
    if (
      !shouldShowTagline(currentSettings) &&
      !shouldShowClassicWordmark(currentSettings) &&
      !shouldShow2009TopNav(currentSettings)
    ) {
      return;
    }

    const rootNode = document.getElementById('masthead-container') || document.querySelector('#masthead') || document.body;
    if (!rootNode || typeof MutationObserver !== 'function') {
      return;
    }

    mastheadObserver = new MutationObserver(() => {
      const wordmarkOk = ensureClassicWordmark(currentSettings);
      const taglineOk = ensureTagline(currentSettings);
      const topNavOk = ensure2009TopNav(currentSettings);
      if (wordmarkOk && taglineOk && topNavOk) {
        disconnectMastheadObserver();
      }
    });

    mastheadObserver.observe(rootNode, {
      childList: true,
      subtree: true,
    });
  }

  function handleSpaNavigate() {
    if (!currentSettings) {
      return;
    }
    const wordmarkOk = ensureClassicWordmark(currentSettings);
    const taglineOk = ensureTagline(currentSettings);
    const topNavOk = ensure2009TopNav(currentSettings);
    if (!wordmarkOk || !taglineOk || !topNavOk) {
      observeUntilLogoMounts();
    }
    syncDislikes();
    syncVideoPiP(currentSettings);
    scheduleSync();
  }

  function attachListeners() {
    if (listenersAttached) {
      return;
    }
    window.addEventListener('yt-navigate-finish', handleSpaNavigate);
    window.addEventListener('yt-page-data-updated', handleSpaNavigate);
    listenersAttached = true;
  }

  function detachListeners() {
    if (!listenersAttached) {
      return;
    }
    window.removeEventListener('yt-navigate-finish', handleSpaNavigate);
    window.removeEventListener('yt-page-data-updated', handleSpaNavigate);
    listenersAttached = false;
  }

  function apply(settings) {
    currentSettings = settings;
    const shouldRun =
      settings &&
      settings.enabled &&
      (settings.era !== 'modern' || settings.restoreDislikes);
    if (!shouldRun) {
      cleanup();
      return;
    }

    attachListeners();
    const wordmarkOk = ensureClassicWordmark(settings);
    const taglineOk = ensureTagline(settings);
    const topNavOk = ensure2009TopNav(settings);
    if (!wordmarkOk || !taglineOk || !topNavOk) {
      observeUntilLogoMounts();
    } else {
      disconnectMastheadObserver();
    }
    syncDislikes();
    syncVideoPiP(settings);
    scheduleSync();
  }

  function cleanup() {
    clearPendingTimer();
    disconnectMastheadObserver();
    disconnectWatchObserver();
    detachListeners();
    removeClassicWordmark();
    remove2009TopNav();
    removeElementById(TAGLINE_ID);
    removeDislikeUI();
    syncVideoPiP(null);
    currentSettings = null;
    lastVideoId = null;
    lastVotes = null;
    inFlightVideoId = null;
  }

  if (!root.WebEraAdapters || typeof root.WebEraAdapters !== 'object') {
    root.WebEraAdapters = {};
  }

  root.WebEraAdapters.youtube = Object.freeze({
    apply,
    cleanup,
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
