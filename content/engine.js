(function initWebEraEngine(root) {
  'use strict';

  const config = root.WebEraConfig;
  if (!config) {
    return;
  }

  const site = config.resolveSiteFromHostname(window.location.hostname);
  if (!site) {
    return;
  }

  const storageKey = config.getStorageKey(site.id);
  const adapter =
    root.WebEraAdapters && root.WebEraAdapters[site.id]
      ? root.WebEraAdapters[site.id]
      : null;

  let latestSettings = config.sanitizeSiteSettings(site.id, site.defaultSettings);

  function setBoolAttr(el, name, active) {
    if (active) {
      el.setAttribute(name, 'true');
    } else {
      el.removeAttribute(name);
    }
  }

  function applyRootAttributes(settings) {
    const html = document.documentElement;
    if (!html) {
      return;
    }

    html.setAttribute('data-webera-site', site.id);
    // Remove legacy v0.1 attribute if present.
    html.removeAttribute('data-webera-force-light');

    const attrMap = site.attributeMap || {};
    const mapKeys = Object.keys(attrMap);
    const eraActive = Boolean(settings.enabled && settings.era !== 'modern');

    if (!eraActive) {
      html.removeAttribute('data-webera-era');
      html.removeAttribute('data-webera-theme');
      html.removeAttribute('data-webera-grid-cols');
      html.style.removeProperty('--webera-grid-cols');

      for (let i = 0; i < mapKeys.length; i += 1) {
        const key = mapKeys[i];
        const attrName = attrMap[key];
        // Allow YouTube Dislike counts even when user stays in Modern mode.
        if (site.id === 'youtube' && key === 'restoreDislikes') {
          setBoolAttr(html, attrName, Boolean(settings.enabled && settings.restoreDislikes));
        } else {
          html.removeAttribute(attrName);
        }
      }
      return;
    }

    html.setAttribute('data-webera-era', settings.era);
    html.setAttribute('data-webera-theme', settings.themeMode);

    for (let i = 0; i < mapKeys.length; i += 1) {
      const key = mapKeys[i];
      setBoolAttr(html, attrMap[key], Boolean(settings[key]));
    }

    if (site.allowedGridColumns) {
      if (settings.compactGrid && settings.gridColumns !== 'auto') {
        html.setAttribute('data-webera-grid-cols', settings.gridColumns);
        html.style.setProperty('--webera-grid-cols', settings.gridColumns);
      } else {
        html.removeAttribute('data-webera-grid-cols');
        html.style.removeProperty('--webera-grid-cols');
      }
    }
  }

  function hasActiveModernFeature(settings) {
    if (!settings || !settings.enabled) {
      return false;
    }
    if (
      settings.restoreDislikes ||
      settings.chronologicalFeed ||
      settings.hidePromoted ||
      settings.hideSuggested
    ) {
      return true;
    }
    if (typeof config.parseMutedKeywords === 'function') {
      return config.parseMutedKeywords(settings.mutedKeywords).length > 0;
    }
    return false;
  }

  function applyAdapter(settings) {
    if (!adapter) {
      return;
    }
    const shouldRun =
      settings.enabled &&
      (settings.era !== 'modern' || hasActiveModernFeature(settings));
    if (!shouldRun) {
      adapter.cleanup();
      return;
    }
    adapter.apply(settings);
  }

  function applySettings(rawSettings) {
    latestSettings = config.sanitizeSiteSettings(site.id, rawSettings);
    applyRootAttributes(latestSettings);

    if (document.readyState === 'loading') {
      // Allow safe pre-DOM redirects (e.g., optional old.reddit.com redirect)
      if (
        adapter &&
        typeof adapter.onEarlySettings === 'function'
      ) {
        adapter.onEarlySettings(latestSettings);
      }
      return;
    }
    applyAdapter(latestSettings);
  }

  // Apply defaults immediately at document_start to minimize flash of modern UI.
  applyRootAttributes(latestSettings);

  if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.sync) {
    chrome.storage.sync.get([storageKey], (result) => {
      if (chrome.runtime && chrome.runtime.lastError) {
        return;
      }
      const stored =
        result && Object.prototype.hasOwnProperty.call(result, storageKey)
          ? result[storageKey]
          : site.defaultSettings;
      applySettings(stored);
    });

    chrome.storage.onChanged.addListener((changes, areaName) => {
      if (areaName !== 'sync') {
        return;
      }
      if (Object.prototype.hasOwnProperty.call(changes, storageKey)) {
        applySettings(changes[storageKey].newValue);
      }
    });
  }

  if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.onMessage) {
    chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
      if (
        !message ||
        typeof message !== 'object' ||
        message.type !== 'WEBERA_UPDATE_SETTINGS' ||
        message.siteId !== site.id
      ) {
        return false;
      }
      applySettings(message.settings);
      if (typeof sendResponse === 'function') {
        sendResponse({ ok: true });
      }
      return false;
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener(
      'DOMContentLoaded',
      () => {
        applyRootAttributes(latestSettings);
        applyAdapter(latestSettings);
      },
      { once: true }
    );
  } else {
    applyAdapter(latestSettings);
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
