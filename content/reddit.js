(function initRedditAdapter(root) {
  'use strict';

  const TABBAR_ID = 'webera-reddit-tabbar';
  const SUBREDDIT_RE = /^\/r\/([a-zA-Z0-9_]{1,50})(?:\/|$)/;
  const SORT_TABS = Object.freeze(['hot', 'new', 'rising', 'top']);

  let currentSettings = null;
  let observer = null;
  let lastHref = window.location.href;

  function isOldReddit() {
    return window.location.hostname.toLowerCase() === 'old.reddit.com';
  }

  function removeTabBar() {
    const existing = document.getElementById(TABBAR_ID);
    if (existing && existing.parentNode) {
      existing.parentNode.removeChild(existing);
    }
  }

  function disconnectObserver() {
    if (observer) {
      observer.disconnect();
      observer = null;
    }
  }

  function maybeRedirectOldReddit(settings) {
    if (!settings || !settings.enabled || settings.era === 'modern') {
      return false;
    }
    if (!settings.redirectOldReddit) {
      return false;
    }
    if (window.location.protocol !== 'https:') {
      return false;
    }
    const config = root.WebEraConfig;
    if (
      !config ||
      !config.shouldRedirectToOldReddit(
        window.location.hostname,
        window.location.pathname
      )
    ) {
      return false;
    }

    const target =
      'https://old.reddit.com' +
      window.location.pathname +
      window.location.search +
      window.location.hash;
    window.location.replace(target);
    return true;
  }

  function getTabBasePrefix() {
    const match = SUBREDDIT_RE.exec(window.location.pathname);
    if (match && match[1]) {
      return '/r/' + match[1] + '/';
    }
    return '/';
  }

  function getActiveSort() {
    const path = window.location.pathname.toLowerCase();
    for (let i = 0; i < SORT_TABS.length; i += 1) {
      const sort = SORT_TABS[i];
      if (
        path === '/' + sort ||
        path === '/' + sort + '/' ||
        path.endsWith('/' + sort) ||
        path.endsWith('/' + sort + '/')
      ) {
        return sort;
      }
    }
    // Home or subreddit root defaults to "hot".
    const match = SUBREDDIT_RE.exec(window.location.pathname);
    if (
      path === '/' ||
      (match &&
        (path === '/r/' + match[1].toLowerCase() ||
          path === '/r/' + match[1].toLowerCase() + '/'))
    ) {
      return 'hot';
    }
    return '';
  }

  function ensureTabBar(settings) {
    if (
      isOldReddit() ||
      !settings ||
      !settings.enabled ||
      settings.era === 'modern'
    ) {
      removeTabBar();
      return true;
    }

    const mountTarget =
      document.getElementById('main-content') || document.querySelector('main');
    if (!mountTarget) {
      return false;
    }

    const basePrefix = getTabBasePrefix();
    const activeSort = getActiveSort();

    let bar = document.getElementById(TABBAR_ID);
    if (!bar) {
      bar = document.createElement('nav');
      bar.id = TABBAR_ID;
      bar.setAttribute('aria-label', 'Classic Reddit sort tabs');
    }

    bar.replaceChildren();
    for (let i = 0; i < SORT_TABS.length; i += 1) {
      const sort = SORT_TABS[i];
      const link = document.createElement('a');
      link.className = 'webera-reddit-tab';
      if (sort === activeSort) {
        link.classList.add('is-active');
      }
      link.setAttribute('href', basePrefix + sort + '/');
      link.textContent = sort;
      bar.appendChild(link);
    }

    if (bar.parentElement !== mountTarget || mountTarget.firstElementChild !== bar) {
      mountTarget.insertBefore(bar, mountTarget.firstChild);
    }
    return true;
  }

  function observeSpaNavigation() {
    disconnectObserver();
    if (isOldReddit() || typeof MutationObserver !== 'function') {
      return;
    }
    const target = document.body || document.documentElement;
    if (!target) {
      return;
    }
    observer = new MutationObserver(() => {
      if (!currentSettings || !currentSettings.enabled || currentSettings.era === 'modern') {
        disconnectObserver();
        return;
      }
      if (window.location.href !== lastHref) {
        lastHref = window.location.href;
        if (maybeRedirectOldReddit(currentSettings)) {
          return;
        }
        ensureTabBar(currentSettings);
      } else if (!document.getElementById(TABBAR_ID)) {
        ensureTabBar(currentSettings);
      }
    });
    observer.observe(target, {
      childList: true,
      subtree: true,
    });
  }

  function onEarlySettings(settings) {
    currentSettings = settings;
    maybeRedirectOldReddit(settings);
  }

  function apply(settings) {
    currentSettings = settings;
    if (!settings || !settings.enabled || settings.era === 'modern') {
      cleanup();
      return;
    }
    if (maybeRedirectOldReddit(settings)) {
      return;
    }
    ensureTabBar(settings);
    observeSpaNavigation();
  }

  function cleanup() {
    disconnectObserver();
    removeTabBar();
    currentSettings = null;
  }

  if (!root.WebEraAdapters || typeof root.WebEraAdapters !== 'object') {
    root.WebEraAdapters = {};
  }

  root.WebEraAdapters.reddit = Object.freeze({
    onEarlySettings,
    apply,
    cleanup,
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
