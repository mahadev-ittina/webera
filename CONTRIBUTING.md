# Contributing to WebEra

Want to add another classic website or polish an existing era? Thanks for helping bring back the golden age of the web!

## Adding a New Classic Website (4 Easy Steps)

1. **Create the site stylesheet**
   - Add `content/styles/<site>-classic.css`.
   - Scope **every** selector to `html[data-webera-site="<site>"][data-webera-era]` so nothing leaks to other pages.
   - Support `[data-webera-theme="light"]`, `[data-webera-theme="dark"]`, and `[data-webera-theme="auto"]`.

2. **Register the site in `shared/config.js`**
   - Add a new entry inside `SITE_REGISTRY` with `id`, `name`, `shortName`, `hostnames`, `sampleUrl`, `eras`, `allowedEras`, `allowedThemeModes`, `booleanKeys`, `attributeMap`, `settingOptions`, `defaultSettings`, and `eraPresets`.

3. **Register the script entry in `manifest.json`**
   - Add the site's exact hostname(s) to `host_permissions`.
   - Add a dedicated object to `content_scripts` with `run_at: "document_start"`, `css: ["content/styles/<site>-classic.css"]`, and `js: ["shared/config.js", "content/engine.js"]`.

4. **Add tests and verify**
   - Add hostname and settings validation tests to `tests/config.test.mjs`.
   - Run:
     ```bash
     node --test tests/config.test.mjs
     ```

## Coding Rules

- Keep it dependency-free plain HTML, CSS, and JavaScript (no build step required).
- Never use `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`, or inline scripts/event handlers.
- Do not bundle trademarked official logos from third-party websites.
- Use 2-space indentation, LF line endings, and a trailing newline at the end of every file.
