# WebEra — Classic Web Time Machine (v1.1.0)

WebEra is a lightweight, zero-tracking Chrome / Edge / Brave browser extension (Manifest V3) that lets you browse **10 iconic websites** in authentic classic historical eras while keeping today's live content, logins, videos, and discussions working.

---

## Supported Sites (10 Total)

| Site | Eras | Signature Classic Touches |
| --- | --- | --- |
| **YouTube** (`www.youtube.com`) | 2009, 2013, 2016, Modern | Arial/Roboto fonts, 2009 top nav (no left sidebar), brushed-silver & flat-charcoal player skins, no Shorts/PiP, restored Dislike counts |
| **Reddit** (`www.reddit.com`, `old.reddit.com`) | 2008, 2013, Modern | Verdana font, `#CEE3F8` pale-blue header, sharp flat rows, compact feed thumbnails, blue/purple visited links, optional real `old.reddit.com` redirect |
| **X / Classic Twitter** (`x.com`, `twitter.com`) | 2009, 2013, Modern | 2009 sky-blue `"What are you doing?"` + glossy `"Update"` button & 2013 `"What's happening?"` + flat `"Tweet"` button, square `4px` avatars, gold Favorite star, classic Share/Quote modals, Dim dark mode, hides Grok/Premium/Views, auto-Following chronological feed, promoted-tweet hiding & muted keywords |
| **Facebook** (`www.facebook.com`, `web.facebook.com`) | 2008–09, Modern | Classic `#3B5998` header, `"Lucida Grande"` font, `#EDEFF4` Wall/comment boxes, `#5B74A8` Share/Post buttons, sharp `2px` corners, hides Reels & Meta AI, optional `?filter=friends&sk=h_chr` chronological Friends feed, Suggested/Sponsored hiding & muted keywords |
| **GitHub** (`github.com`) | 2008, 2013, Modern | Helvetica/freesans & Monaco/Courier code, `#4183C4` links, `#E6F1F6` commit bar, green gradient primary buttons, `1012px` centered repo layout, hides Copilot prompts |
| **Stack Overflow** (`stackoverflow.com`) | 2008, Modern | Removes post-2018 left sidebar, `#F0F0F0` backdrop, beveled `#E0EAEF` blue tags, `#758A49` accepted-answer badge, `#FFFFCC` watched tags, hides OverflowAI |
| **Ars Technica** (`arstechnica.com`) | 1998–2008, Modern | Dark charcoal header with `#FF4E00` orange bar, Georgia serif headlines, centered `1020px` white column on `#E6E6E6` gray |
| **Lifehacker** (`lifehacker.com`) | 2005–2008, Modern | Classic `#82B541`/`#4E8A1D` green header, `#E86F1F` orange CTA accents, Verdana blog typography, boxed post cards |
| **XDA Developers** (`xdaforums.com`) | 2003 vBulletin, Modern | Steel-blue (`#2B4C7E`) & light-blue (`#D1DCEB`) vBulletin bars, `#E87C22` orange accents, Tahoma/Verdana dense thread rows |
| **Hacker News** (`news.ycombinator.com`) | 2007, Modern | Timeless Verdana density with classic cream (`#F6F6EF`) & retro dark mode |

---

## Install from GitHub Releases (For Users)

1. Go to this repository's **Releases** page and download `webera-v1.1.0.zip`.
2. Unzip the file to a permanent folder on your computer.
3. Open `chrome://extensions` in Chrome (or Edge / Brave) and turn on **Developer mode** (top-right).
4. Click **Load unpacked** and select the unzipped folder.
5. Click the **WebEra** toolbar icon on any supported site!

---

## Contributing a New Website

See [CONTRIBUTING.md](./CONTRIBUTING.md) for a plain-English 4-step guide to adding new websites or eras.

---

## Publishing to the Chrome Web Store

Everything is pre-packaged inside [`chrome-web-store/`](./chrome-web-store):
- `webera-v1.1.0.zip` — clean extension zip ready to upload
- `promo-440x280.png` — Small Promo Tile graphic
- `STORE_LISTING.md` — copy-paste title, summary, description, permission justifications & 5-step guide
- `docs/privacy.html` — standalone privacy policy page ready for free **GitHub Pages** hosting (enable **Settings → Pages → Source: `main` / `/docs`**)

---

## Automated Checks

```bash
node --test tests/config.test.mjs
```
