(function initTwitterAdapter(root) {
  'use strict';

  const WORDMARK_ID = 'webera-tw-wordmark';
  const LOGO_ATTR = 'data-webera-tw-logo';
  const PROMPT_ID = 'webera-tw-prompt';
  const HIDDEN_ATTR = 'data-webera-hidden-post';
  const ORIG_LABEL_ATTR = 'data-webera-orig-label';
  const DEBOUNCE_MS = 100;

  const ERA_PROMPTS = Object.freeze({
    '2009': 'What are you doing?',
    '2013': "What's happening?",
  });

  const ERA_BUTTON_LABELS = Object.freeze({
    '2009': 'Update',
    '2013': 'Tweet',
  });

  let currentSettings = null;
  let observer = null;
  let debounceTimer = null;
  let lastPath = window.location.pathname;
  let chronologicalSwitchedForVisit = false;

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
        settings.hidePromoted ||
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

  function removeElementById(id) {
    const existing = document.getElementById(id);
    if (existing && existing.parentNode) {
      existing.parentNode.removeChild(existing);
    }
  }

  function removeWordmark() {
    removeElementById(WORDMARK_ID);
    if (document.documentElement) {
      document.documentElement.removeAttribute(LOGO_ATTR);
    }
  }

  function ensureWordmark(settings) {
    if (!isEraActive(settings) || !settings.classicBlue) {
      removeWordmark();
      return;
    }

    const logoLink =
      document.querySelector('header h1 a[href="/home"]') ||
      document.querySelector('header h1 a[role="link"]');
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
      wordmark.textContent = 'twitter';
    }

    if (wordmark.parentElement !== logoLink) {
      logoLink.appendChild(wordmark);
    }

    if (document.documentElement) {
      document.documentElement.setAttribute(LOGO_ATTR, 'true');
    }
  }

  function ensureComposerPrompt(settings) {
    const promptText =
      isEraActive(settings) && ERA_PROMPTS[settings.era]
        ? ERA_PROMPTS[settings.era]
        : '';

    if (!promptText) {
      removeElementById(PROMPT_ID);
      return;
    }

    const editor = document.querySelector(
      '[data-testid="primaryColumn"] [data-testid="tweetTextarea_0"]'
    );
    if (!editor) {
      removeElementById(PROMPT_ID);
      return;
    }

    // Walk up outside any contenteditable container to place the prompt safely.
    let anchor = editor;
    while (
      anchor &&
      anchor.parentElement &&
      anchor.getAttribute('data-testid') !== 'primaryColumn'
    ) {
      if (anchor.querySelector('[data-testid="tweetButtonInline"]')) {
        break;
      }
      anchor = anchor.parentElement;
    }

    if (
      !anchor ||
      anchor.getAttribute('data-testid') === 'primaryColumn' ||
      !anchor.parentElement ||
      anchor.closest('[contenteditable="true"]')
    ) {
      return;
    }

    let promptEl = document.getElementById(PROMPT_ID);
    if (!promptEl) {
      promptEl = document.createElement('div');
      promptEl.id = PROMPT_ID;
      promptEl.setAttribute('aria-hidden', 'true');
    }

    if (promptEl.textContent !== promptText) {
      promptEl.textContent = promptText;
    }

    if (anchor.firstElementChild !== promptEl) {
      anchor.insertBefore(promptEl, anchor.firstElementChild);
    }
  }

  function restoreButtonLabels() {
    const labeled = document.querySelectorAll('[' + ORIG_LABEL_ATTR + ']');
    for (let i = 0; i < labeled.length; i += 1) {
      const span = labeled[i];
      const original = span.getAttribute(ORIG_LABEL_ATTR);
      if (original !== null) {
        span.textContent = original;
      }
      span.removeAttribute(ORIG_LABEL_ATTR);
    }
  }

  function relabelLeafText(container, targetLabel) {
    if (!container) {
      return;
    }
    const spans = container.querySelectorAll('span');
    for (let i = 0; i < spans.length; i += 1) {
      const span = spans[i];
      if (span.children.length > 0) {
        continue;
      }
      const saved = span.getAttribute(ORIG_LABEL_ATTR);
      const text = (span.textContent || '').trim();
      if (saved === null && text === 'Post') {
        span.setAttribute(ORIG_LABEL_ATTR, span.textContent);
        span.textContent = targetLabel;
      } else if (saved !== null && text !== targetLabel) {
        span.textContent = targetLabel;
      }
    }
  }

  function applyButtonLabels(settings) {
    const targetLabel =
      isEraActive(settings) && ERA_BUTTON_LABELS[settings.era]
        ? ERA_BUTTON_LABELS[settings.era]
        : '';

    if (!targetLabel) {
      restoreButtonLabels();
      return;
    }

    const selectors = [
      '[data-testid="tweetButtonInline"]',
      '[data-testid="tweetButton"]',
      '[data-testid="SideNav_NewTweet_Button"]',
    ];
    for (let i = 0; i < selectors.length; i += 1) {
      const buttons = document.querySelectorAll(selectors[i]);
      for (let j = 0; j < buttons.length; j += 1) {
        relabelLeafText(buttons[j], targetLabel);
      }
    }
  }

  function isHomePath(pathname) {
    return pathname === '/home' || pathname === '/home/';
  }

  function maybeSwitchToFollowing(settings) {
    if (!settings || !settings.enabled || !settings.chronologicalFeed) {
      return;
    }
    if (!isHomePath(window.location.pathname)) {
      return;
    }
    if (chronologicalSwitchedForVisit) {
      return;
    }

    const tabs = document.querySelectorAll(
      '[data-testid="primaryColumn"] [role="tablist"] [role="tab"]'
    );
    if (!tabs || tabs.length < 2) {
      return;
    }

    let forYouTab = null;
    let followingTab = null;
    for (let i = 0; i < tabs.length; i += 1) {
      const tab = tabs[i];
      const text = (tab.textContent || '').trim().toLowerCase();
      if (text === 'for you') {
        forYouTab = tab;
      } else if (text === 'following') {
        followingTab = tab;
      }
    }

    if (!followingTab) {
      return;
    }

    if (followingTab.getAttribute('aria-selected') === 'true') {
      chronologicalSwitchedForVisit = true;
      return;
    }

    if (forYouTab && forYouTab.getAttribute('aria-selected') === 'true') {
      chronologicalSwitchedForVisit = true;
      followingTab.click();
    }
  }

  function isPromotedTweet(article) {
    const spans = article.querySelectorAll('span');
    for (let i = 0; i < spans.length; i += 1) {
      const span = spans[i];
      if (span.children.length > 0) {
        continue;
      }
      if (
        span.closest('[data-testid="tweetText"]') ||
        span.closest('[data-testid="User-Name"]')
      ) {
        continue;
      }
      const label = (span.textContent || '').trim();
      if (label === 'Ad' || label === 'Promoted') {
        return true;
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

  function filterTweets(settings) {
    const config = root.WebEraConfig;
    const keywords =
      config && typeof config.parseMutedKeywords === 'function'
        ? config.parseMutedKeywords(settings.mutedKeywords)
        : [];
    const hidePromoted = Boolean(settings.enabled && settings.hidePromoted);

    if (!hidePromoted && keywords.length === 0) {
      clearHiddenPosts();
      return;
    }

    const articles = document.querySelectorAll('article[data-testid="tweet"]');
    for (let i = 0; i < articles.length; i += 1) {
      const article = articles[i];
      const target = article.closest('[data-testid="cellInnerDiv"]') || article;
      let shouldHide = false;

      if (hidePromoted && isPromotedTweet(article)) {
        shouldHide = true;
      }

      if (!shouldHide && keywords.length > 0) {
        const textNodes = article.querySelectorAll('[data-testid="tweetText"]');
        let combined = '';
        for (let t = 0; t < textNodes.length; t += 1) {
          combined += ' ' + (textNodes[t].textContent || '').toLowerCase();
        }
        for (let k = 0; k < keywords.length; k += 1) {
          if (combined.includes(keywords[k])) {
            shouldHide = true;
            break;
          }
        }
      }

      if (shouldHide) {
        target.setAttribute(HIDDEN_ATTR, 'true');
      } else if (target.hasAttribute(HIDDEN_ATTR)) {
        target.removeAttribute(HIDDEN_ATTR);
      }
    }
  }

  function syncDom(settings) {
    if (!settings || !settings.enabled) {
      cleanup();
      return;
    }

    if (window.location.pathname !== lastPath) {
      lastPath = window.location.pathname;
      if (!isHomePath(lastPath)) {
        chronologicalSwitchedForVisit = false;
      }
    }

    if (isEraActive(settings)) {
      ensureWordmark(settings);
      ensureComposerPrompt(settings);
      applyButtonLabels(settings);
    } else {
      removeWordmark();
      removeElementById(PROMPT_ID);
      restoreButtonLabels();
    }

    maybeSwitchToFollowing(settings);
    filterTweets(settings);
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
    syncDom(settings);
    observeDom();
  }

  function cleanup() {
    disconnectObserver();
    clearDebounce();
    removeWordmark();
    removeElementById(PROMPT_ID);
    restoreButtonLabels();
    clearHiddenPosts();
    chronologicalSwitchedForVisit = false;
    currentSettings = null;
  }

  if (!root.WebEraAdapters || typeof root.WebEraAdapters !== 'object') {
    root.WebEraAdapters = {};
  }

  root.WebEraAdapters.twitter = Object.freeze({
    apply,
    cleanup,
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
