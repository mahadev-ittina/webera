/*
 * WebEra Background Service Worker
 * Fetches and caches public Return YouTube Dislike vote counts over HTTPS
 * so content scripts stay lightweight and avoid direct cross-origin CORS issues.
 */
importScripts('../shared/config.js');

const CACHE_TTL_MS = 5 * 60 * 1000;
const MAX_CACHE_ENTRIES = 200;
const FETCH_TIMEOUT_MS = 6000;
const RYD_ENDPOINT = 'https://returnyoutubedislikeapi.com/votes?videoId=';

const voteCache = new Map();

function getCachedVotes(videoId) {
  const entry = voteCache.get(videoId);
  if (!entry) {
    return null;
  }
  if (Date.now() - entry.timestamp > CACHE_TTL_MS) {
    voteCache.delete(videoId);
    return null;
  }
  return entry.data;
}

function setCachedVotes(videoId, data) {
  if (voteCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = voteCache.keys().next().value;
    if (oldestKey !== undefined) {
      voteCache.delete(oldestKey);
    }
  }
  voteCache.set(videoId, {
    timestamp: Date.now(),
    data,
  });
}

async function fetchDislikeVotes(videoId) {
  const cached = getCachedVotes(videoId);
  if (cached) {
    return cached;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const response = await fetch(RYD_ENDPOINT + encodeURIComponent(videoId), {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
      signal: controller.signal,
    });

    if (!response.ok) {
      return { ok: false };
    }

    const payload = await response.json();
    if (
      !payload ||
      typeof payload !== 'object' ||
      !Number.isFinite(payload.dislikes) ||
      payload.dislikes < 0 ||
      !Number.isFinite(payload.likes) ||
      payload.likes < 0
    ) {
      return { ok: false };
    }

    const result = {
      ok: true,
      likes: Math.round(payload.likes),
      dislikes: Math.round(payload.dislikes),
    };
    setCachedVotes(videoId, result);
    return result;
  } catch (_err) {
    return { ok: false };
  } finally {
    clearTimeout(timer);
  }
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (
    !message ||
    typeof message !== 'object' ||
    message.type !== 'WEBERA_FETCH_DISLIKES'
  ) {
    return false;
  }

  const config = globalThis.WebEraConfig;
  if (!config || !config.isValidVideoId(message.videoId)) {
    sendResponse({ ok: false });
    return false;
  }

  fetchDislikeVotes(message.videoId).then((result) => {
    sendResponse(result);
  });

  // Keep message channel open for async fetch response.
  return true;
});
