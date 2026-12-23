(function initFacebookAdapter(root) {
  'use strict';

  const WORDMARK_ID = 'webera-fb-wordmark';
  const LOGO_ATTR = 'data-webera-fb-logo';
  const HIDDEN_ATTR = 'data-webera-hidden-post';
  const DEBOUNCE_MS = 120;

  const SUGGESTED_LABELS = Object.freeze([
    'suggested for you',
    'reels and short videos',
    'people you may know',
    'sponsored',
    'paid partnership',
  ]);

  let currentSettings = null;
  let observer = null;
  let debounceTimer = null;
  let didRedirectChronological = false;

  function isEraActive(settings) {
    return Boolean(settings && settings.enabled && settings.era !== 'modern');
  }

  function hasActiveFilters(settings) {
    if (!settings || !settings.enabled) {
      return false;
    }
    const config = root.WebEraConfig;
    const keywords =
      config && typeof config.parseMutedKeywords === 'function'
        ? config.parseMutedKeywords(settings.mutedKeywords)
        : [];
    return Boolean(
      settings.chronologicalFeed ||
        settings.hideSuggested ||
        keywords.length > 0
    );
  }

  function disconnectObserver() {
    if (observer) {
      observer.disconnect();
      observer = null;
    }
  }

  function clearDebounce() {
    if (debounceTimer !== null) {
      window.clearTimeout(debounceTimer);
      debounceTimer = null;
    }
  }

  function removeWordmark() {
    const existing = document.getElementById(WORDMARK_ID);
    if (existing && existing.parentNode) {
      existing.parentNode.removeChild(existing);
    }
    if (document.documentElement) {
      document.documentElement.removeAttribute(LOGO_ATTR);
    }
  }

  function maybeRedirectChronological(settings) {
    if (didRedirectChronological) {
      return false;
    }
    if (!settings || !settings.enabled || !settings.chronologicalFeed) {
      return false;
    }
    if (window.location.protocol !== 'https:') {
      return false;
    }
    const config = root.WebEraConfig;
    if (
      !config ||
      typeof config.shouldRedirectToFacebookChronological !== 'function' ||
      !config.shouldRedirectToFacebookChronological(
        window.location.hostname,
        window.location.pathname,
        window.location.search
      )
    ) {
      return false;
    }

    const host = window.location.hostname.trim().toLowerCase();
    if (host !== 'www.facebook.com' && host !== 'web.facebook.com') {
      return false;
    }

    didRedirectChronological = true;
    window.location.replace('https://' + host + '/?filter=friends&sk=h_chr');
    return true;
  }

  function ensureWordmark(settings) {
    if (!isEraActive(settings) || !settings.classicHeader) {
      removeWordmark();
      return;
    }

    const logoLink =
      document.querySelector('[role="banner"] a[aria-label="Facebook"]') ||
      document.querySelector('[role="banner"] a[href="/"]');
    if (!logoLink) {
      if (document.documentElement) {
        document.documentElement.removeAttribute(LOGO_ATTR);
      }
      return;
    }

    let wordmark = document.getElementById(WORDMARK_ID);
    if (!wordmark) {
      wordmark = document.createElement('span');
      wordmark.id = WORDMARK_ID;
      wordmark.setAttribute('aria-hidden', 'true');
      wordmark.textContent = 'facebook';
    }

    if (wordmark.parentElement !== logoLink) {
      logoLink.appendChild(wordmark);
    }

    if (document.documentElement) {
      document.documentElement.setAttribute(LOGO_ATTR, 'true');
    }
  }

  function isSuggestedOrSponsored(card) {
    if (card.querySelector('a[href*="/ads/about"]')) {
      return true;
    }
    if (card.querySelector('[aria-label="Sponsored"]')) {
      return true;
    }

    const labels = card.querySelectorAll('span, h3, h4');
    for (let i = 0; i < labels.length; i += 1) {
      const el = labels[i];
      if (el.children.length > 0) {
        continue;
      }
      const text = (el.textContent || '').trim().toLowerCase();
      if (!text || text.length > 40) {
        continue;
      }
      for (let j = 0; j < SUGGESTED_LABELS.length; j += 1) {
        if (text === SUGGESTED_LABELS[j]) {
          return true;
        }
      }
    }
    return false;
  }

  function clearHiddenPosts() {
    const hidden = document.querySelectorAll('[' + HIDDEN_ATTR + ']');
    for (let i = 0; i < hidden.length; i += 1) {
      hidden[i].removeAttribute(HIDDEN_ATTR);
    }
  }

  function filterFeed(settings) {
    const config = root.WebEraConfig;
    const keywords =
      config && typeof config.parseMutedKeywords === 'function'
        ? config.parseMutedKeywords(settings.mutedKeywords)
        : [];
    const hideSuggested = Boolean(settings.enabled && settings.hideSuggested);

    if (!hideSuggested && keywords.length === 0) {
      clearHiddenPosts();
      return;
    }

    const articles = document.querySelectorAll('[role="main"] [role="article"]');
    for (let i = 0; i < articles.length; i += 1) {
      const article = articles[i];
      // Skip nested comment articles inside a post.
      if (article.parentElement && article.parentElement.closest('[role="article"]')) {
        continue;
      }

      let shouldHide = false;
      if (hideSuggested && isSuggestedOrSponsored(article)) {
        shouldHide = true;
      }

      if (!shouldHide && keywords.length > 0) {
        const lower = (article.textContent || '').toLowerCase();
        for (let k = 0; k < keywords.length; k += 1) {
          if (lower.includes(keywords[k])) {
            shouldHide = true;
            break;
          }
        }
      }

      if (shouldHide) {
        article.setAttribute(HIDDEN_ATTR, 'true');
      } else if (article.hasAttribute(HIDDEN_ATTR)) {
        article.removeAttribute(HIDDEN_ATTR);
      }
    }
  }

  function syncDom(settings) {
    if (!settings || !settings.enabled) {
      cleanup();
      return;
    }

    if (isEraActive(settings)) {
      ensureWordmark(settings);
    } else {
      removeWordmark();
    }

    filterFeed(settings);
  }

  function scheduleSync() {
    if (debounceTimer !== null) {
      return;
    }
    debounceTimer = window.setTimeout(() => {
      debounceTimer = null;
      if (currentSettings) {
        syncDom(currentSettings);
      }
    }, DEBOUNCE_MS);
  }

  function observeDom() {
    disconnectObserver();
    if (typeof MutationObserver !== 'function') {
      return;
    }
    const target = document.body || document.documentElement;
    if (!target) {
      return;
    }
    observer = new MutationObserver(() => {
      if (
        !currentSettings ||
        (!isEraActive(currentSettings) && !hasActiveFilters(currentSettings))
      ) {
        disconnectObserver();
        return;
      }
      scheduleSync();
    });
    observer.observe(target, {
      childList: true,
      subtree: true,
    });
  }

  function onEarlySettings(settings) {
    currentSettings = settings;
    maybeRedirectChronological(settings);
  }

  function apply(settings) {
    currentSettings = settings;
    if (!settings || !settings.enabled) {
      cleanup();
      return;
    }
    if (!isEraActive(settings) && !hasActiveFilters(settings)) {
      cleanup();
      return;
    }
    if (maybeRedirectChronological(settings)) {
      return;
    }
    syncDom(settings);
    observeDom();
  }

  function cleanup() {
    disconnectObserver();
    clearDebounce();
    removeWordmark();
    clearHiddenPosts();
    currentSettings = null;
  }

  if (!root.WebEraAdapters || typeof root.WebEraAdapters !== 'object') {
    root.WebEraAdapters = {};
  }

  root.WebEraAdapters.facebook = Object.freeze({
    onEarlySettings,
    apply,
    cleanup,
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
