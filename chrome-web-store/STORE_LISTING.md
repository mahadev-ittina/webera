# WebEra — Chrome Web Store Listing Kit (v1.1.0)

Everything below is ready to **copy and paste** straight into the Chrome Web Store Developer Dashboard under your own Google account.

---

## 1. Ready-to-Upload Files
- **Extension Package (`.zip`):** `chrome-web-store/webera-v1.1.0.zip`
- **Store Icon (`128×128`):** `icons/icon128.png`
- **Small Promo Tile (`440×280`):** `chrome-web-store/promo-440x280.png`
- **Privacy Policy:** `chrome-web-store/PRIVACY_POLICY.md` *(host this free on GitHub Pages or Google Sites and paste its URL into the Privacy tab)*

---

## 2. Listing Copy (Copy & Paste)

- **Name:** `WebEra — Classic Web Time Machine`
- **Short Summary (125 / 132 chars):**
  `Browse YouTube, Reddit, X/Twitter, Facebook, GitHub, Stack Overflow, Ars, Lifehacker, XDA & HN in authentic classic web eras.`
- **Category:** `Make Chrome Yours` *(or `Fun`)*
- **Language:** `English`

### Detailed Description
```text
Travel back to the golden age of the web — while keeping today's live content, logins, videos, and discussions working normally.

WebEra lets you switch 10 iconic websites between classic historical eras, complete with era-accurate fonts, classic Light/Dark palettes, sharp corners, and clutter removal:

• YouTube (2009 Classic, 2013 Hitchhiker, 2016 Classic) — Arial/Roboto era fonts, classic 2009 brushed-silver & 2013 flat-charcoal video players, no Shorts or PiP, and optional Return YouTube Dislike counts with a classic ratio bar.
• Reddit (2008 Classic, 2013 Classic) — Verdana typography, #CEE3F8 pale-blue header, compact feed thumbnails, blue/purple visited links, plus an optional safe redirect to real old.reddit.com.
• X / Classic Twitter (2009 Classic, 2013 Classic) — Sky-blue 2009 ("What are you doing?" / "Update") and flat 2013 ("What's happening?" / "Tweet") themes, square 4px avatars, gold Favorite star, classic Share/Quote modals, Dim dark mode, hides Grok/Premium/Views, auto-switches to chronological Following feed, hides promoted tweets, and supports custom muted keywords.
• Facebook (2008–09 Classic) — Classic #3B5998 navy header, Lucida Grande font, #EDEFF4 Wall & comment boxes, #5B74A8 Share/Post buttons, sharp 2px corners, hides Reels & Meta AI, optional chronological Friends feed, hides Suggested/Sponsored cards, and supports custom muted keywords.
• GitHub (2008 Classic, 2013 Classic) — Helvetica & Monaco/Consolas fonts, signature #4183C4 links, #E6F1F6 commit bar, hides modern AI/Copilot prompts.
• Stack Overflow (2008 Classic) — Removes the post-2018 left sidebar, restores classic Arial typography & square #E1ECF4 blue tags.
• Ars Technica (1998–2008 Classic) — Georgia serif editorial headlines, centered reading column, signature orange accent bar.
• Lifehacker (2005–2008 Classic) — Classic green header bar, Verdana blog typography, boxed article cards.
• XDA Developers (2003 vBulletin) — Steel-blue & orange forum header bars with compact alternating thread rows.
• Hacker News (2007 Classic) — Timeless Verdana density with both classic cream and retro dark mode.

Every site has its own independent on/off switch, Era picker, and Classic Light / Classic Dark / Match Site theme selector. Zero ads, zero tracking, zero accounts required.

Disclaimer: WebEra is an unofficial, fan-made browser styling extension. It is not affiliated with, endorsed by, or sponsored by YouTube, Google, Reddit, X Corp. (formerly Twitter), Meta Platforms (Facebook), GitHub, Stack Overflow, Ars Technica, Lifehacker, XDA Developers, or Y Combinator. All website names are used solely to identify which sites WebEra styles.
```

---

## 3. Permission Justifications (Privacy Practices Tab)

Paste these directly into the Chrome Web Store **Privacy practices** form:

- **Single Purpose Description:**
  `Restyles supported websites into classic historical layouts chosen by the user, with per-site theme and clutter-removal settings.`
- **`storage` permission:**
  `Saves the user's per-site era, theme mode, and layout toggles locally and syncs them across the user's signed-in Chrome browsers via chrome.storage.sync.`
- **`activeTab` permission:**
  `Detects which supported website is open in the active tab so the popup automatically displays that site's settings and applies live updates without reloading.`
- **Host permissions (`youtube.com`, `reddit.com`, `x.com`, `twitter.com`, `facebook.com`, `github.com`, `stackoverflow.com`, `arstechnica.com`, `lifehacker.com`, `xdaforums.com`, `news.ycombinator.com`):**
  `Required solely to inject WebEra's scoped CSS stylesheets and non-destructive client-side layout/filter scripts on the websites the user chooses to restyle.`
- **Host permission (`returnyoutubedislikeapi.com`):**
  `Used only when the user enables "Restore dislike counts" on YouTube to retrieve public estimated like/dislike vote totals for the currently viewed video ID.`
- **Remote Code:** Select **No, I am not using remote code.**
- **Data Usage checkboxes:** Leave all personal data collection boxes **unchecked** — WebEra collects zero personal or browsing data.

---

## 4. How to Publish Under Your Name (5 Steps)

1. Go to the [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole) and sign in with your Google account.
2. Complete Google's one-time **\$5 developer registration** (if this is your first extension).
3. Click **+ New Item** and upload `chrome-web-store/webera-v1.1.0.zip`.
4. Copy & paste the text from **Section 2** into the **Store Listing** tab, upload `icons/icon128.png` and `chrome-web-store/promo-440x280.png`, and add **2–3 screenshots** (`1280×800`) showing YouTube, Reddit, and GitHub with WebEra enabled!
5. Fill out **Privacy practices** using **Section 3**, paste a link to your hosted `PRIVACY_POLICY.md`, and click **Submit for Review** (Google usually reviews within 1–3 days).
