import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const WebEraConfig = require('../shared/config.js');

const ALL_SITE_IDS = [
  'youtube',
  'reddit',
  'github',
  'stackoverflow',
  'arstechnica',
  'lifehacker',
  'xda',
  'hackernews',
];

test('all 8 classic sites are registered with valid storage keys', () => {
  const sites = WebEraConfig.getAllSites();
  assert.equal(sites.length, 8);
  for (const id of ALL_SITE_IDS) {
    const cfg = WebEraConfig.getSiteConfig(id);
    assert.ok(cfg, 'missing site config for ' + id);
    assert.equal(WebEraConfig.getStorageKey(id), 'webera_site_' + id);
  }
});

test('resolveSiteFromHostname matches all 8 sites and rejects spoofed hostnames', () => {
  const cases = [
    ['www.youtube.com', 'youtube'],
    ['  WWW.YOUTUBE.COM ', 'youtube'],
    ['www.reddit.com', 'reddit'],
    ['old.reddit.com', 'reddit'],
    ['github.com', 'github'],
    ['stackoverflow.com', 'stackoverflow'],
    ['arstechnica.com', 'arstechnica'],
    ['www.arstechnica.com', 'arstechnica'],
    ['lifehacker.com', 'lifehacker'],
    ['www.lifehacker.com', 'lifehacker'],
    ['xdaforums.com', 'xda'],
    ['www.xdaforums.com', 'xda'],
    ['news.ycombinator.com', 'hackernews'],
  ];
  for (const [host, expected] of cases) {
    const resolved = WebEraConfig.resolveSiteFromHostname(host);
    assert.ok(resolved, 'failed to resolve ' + host);
    assert.equal(resolved.id, expected);
  }

  for (const bad of [
    'evil-youtube.com',
    'www.youtube.com.evil.com',
    'evil-reddit.com',
    'github.com.evil.com',
    'fake-stackoverflow.com',
    '',
    null,
    undefined,
  ]) {
    assert.equal(WebEraConfig.resolveSiteFromHostname(bad), null);
  }
});

test('getStorageKey rejects unknown and prototype keys', () => {
  assert.equal(WebEraConfig.getStorageKey('unknown'), null);
  assert.equal(WebEraConfig.getStorageKey('__proto__'), null);
  assert.equal(WebEraConfig.getStorageKey('constructor'), null);
});

test('sanitizeSiteSettings validates every site and strips unknown/prototype keys', () => {
  for (const id of ALL_SITE_IDS) {
    const cfg = WebEraConfig.getSiteConfig(id);
    const malicious = JSON.parse(
      '{"era":"<script>","themeMode":"neon","__proto__":{"polluted":true},"constructor":"bad","extra":"nope"}'
    );
    const clean = WebEraConfig.sanitizeSiteSettings(id, malicious);
    assert.equal(clean.era, cfg.defaultSettings.era);
    assert.equal(clean.themeMode, cfg.defaultSettings.themeMode);
    assert.equal(Object.prototype.hasOwnProperty.call(clean, 'extra'), false);
    assert.equal(Object.prototype.hasOwnProperty.call(clean, 'constructor'), false);
    assert.equal(({}).polluted, undefined);
  }
});

test('sanitizeSiteSettings validates YouTube, Reddit, and GitHub eras', () => {
  for (const era of ['modern', '2009', '2013', '2016']) {
    assert.equal(WebEraConfig.sanitizeSiteSettings('youtube', { era }).era, era);
  }
  for (const era of ['modern', '2008', '2013']) {
    assert.equal(WebEraConfig.sanitizeSiteSettings('reddit', { era }).era, era);
    assert.equal(WebEraConfig.sanitizeSiteSettings('github', { era }).era, era);
  }
  assert.equal(WebEraConfig.sanitizeSiteSettings('stackoverflow', { era: '2008' }).era, '2008');
  assert.equal(WebEraConfig.sanitizeSiteSettings('arstechnica', { era: '2008' }).era, '2008');
  assert.equal(WebEraConfig.sanitizeSiteSettings('lifehacker', { era: '2005' }).era, '2005');
  assert.equal(WebEraConfig.sanitizeSiteSettings('xda', { era: '2003' }).era, '2003');
  assert.equal(WebEraConfig.sanitizeSiteSettings('hackernews', { era: '2007' }).era, '2007');
});

test('sanitizeSiteSettings migrates legacy v0.1 YouTube forceLight boolean to themeMode', () => {
  assert.equal(WebEraConfig.sanitizeSiteSettings('youtube', { forceLight: true }).themeMode, 'light');
  assert.equal(WebEraConfig.sanitizeSiteSettings('youtube', { forceLight: false }).themeMode, 'auto');
  assert.equal(WebEraConfig.sanitizeSiteSettings('youtube', { themeMode: 'dark', forceLight: true }).themeMode, 'dark');
});

test('shouldRedirectToOldReddit allows safe browsing paths and blocks auth/media/modern flows', () => {
  assert.equal(WebEraConfig.shouldRedirectToOldReddit('www.reddit.com', '/'), true);
  assert.equal(WebEraConfig.shouldRedirectToOldReddit('www.reddit.com', '/r/programming'), true);
  assert.equal(WebEraConfig.shouldRedirectToOldReddit('www.reddit.com', '/r/linux/comments/abc/title'), true);
  assert.equal(WebEraConfig.shouldRedirectToOldReddit('old.reddit.com', '/r/linux'), false);
  assert.equal(WebEraConfig.shouldRedirectToOldReddit('evil.com', '/'), false);
  for (const blocked of ['/login', '/register', '/account', '/media', '/gallery/123', '/poll', '/chat', '/settings', '/submit']) {
    assert.equal(WebEraConfig.shouldRedirectToOldReddit('www.reddit.com', blocked), false);
  }
});

test('getEraPreset returns sanitized presets and null for invalid requests', () => {
  assert.equal(WebEraConfig.getEraPreset('youtube', '2009').classicTagline, true);
  assert.equal(WebEraConfig.getEraPreset('youtube', 'modern').restoreDislikes, false);
  assert.equal(WebEraConfig.getEraPreset('reddit', '2008').compactPosts, true);
  assert.equal(WebEraConfig.getEraPreset('github', '2008').classicLinks, true);
  assert.equal(WebEraConfig.getEraPreset('stackoverflow', '2008').hideLeftSidebar, true);
  assert.equal(WebEraConfig.getEraPreset('reddit', '1999'), null);
  assert.equal(WebEraConfig.getEraPreset('nonexistent', '2009'), null);
});

test('isValidVideoId validates standard 11-character YouTube IDs only', () => {
  assert.equal(WebEraConfig.isValidVideoId('dQw4w9WgXcQ'), true);
  assert.equal(WebEraConfig.isValidVideoId('abc_123-XYZ'), true);
  assert.equal(WebEraConfig.isValidVideoId('short'), false);
  assert.equal(WebEraConfig.isValidVideoId('tooLongVideoId123'), false);
  assert.equal(WebEraConfig.isValidVideoId('bad&id=1234'), false);
  assert.equal(WebEraConfig.isValidVideoId('../etc/pass'), false);
  assert.equal(WebEraConfig.isValidVideoId(null), false);
});

test('formatCompactCount formats numbers cleanly and guards bad input', () => {
  assert.equal(WebEraConfig.formatCompactCount(0), '0');
  assert.equal(WebEraConfig.formatCompactCount(412), '412');
  assert.equal(WebEraConfig.formatCompactCount(1000), '1K');
  assert.equal(WebEraConfig.formatCompactCount(1450), '1.5K');
  assert.equal(WebEraConfig.formatCompactCount(12400), '12K');
  assert.equal(WebEraConfig.formatCompactCount(2300000), '2.3M');
  assert.equal(WebEraConfig.formatCompactCount(1100000000), '1.1B');
  assert.equal(WebEraConfig.formatCompactCount(-5), '0');
  assert.equal(WebEraConfig.formatCompactCount(NaN), '0');
  assert.equal(WebEraConfig.formatCompactCount('42'), '0');
});
