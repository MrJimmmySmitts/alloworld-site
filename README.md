# alloworld-site

AlloWorld's website: the landing page for [Number Go Up](https://github.com/MrJimmmySmitts/number-go-up),
where the app is downloaded. Plain static files (HTML, CSS, one small script), no build
step, served by GitHub Pages; any static host (Cloudflare Pages, Netlify) serves it as is.

© 2026 AlloWorld (ABN 74 158 953 936), all rights reserved.

## Layout

| Path | What it is |
| --- | --- |
| `index.html` | The landing page: features, free and full, privacy, downloads |
| `install/windows-linux/`, `install/android/` | How to install the app, and link a phone to a computer |
| `support/` | Where to get help, forgotten passwords, the full version |
| `licence/number-go-up/` | The app's end-user licence |
| `privacy/number-go-up/` | The app's privacy policy, at an address that never changes (stores link to it) |
| `brief/number-go-up/` | The art and audio brief for the app's artist (not linked from the site). Its panels are fixed text; each item's description, status and notes and each panel's comments are filled in with its **Fill in** button; **Save answers file** downloads `brief.json`, and replacing `brief/number-go-up/brief.json` with it publishes the answers |
| `tools/build_pages.py` | Makes the pages above from the app's own docs |
| `styles.css` | The app's design system in CSS: Midnight and Gold, the 4 px grid, type scale and corners |
| `downloads.js` | Points the download links at the files of the app's latest GitHub release |
| `images/` | The app's icon and screenshots of the Town Square and Mini view |

## How it follows the app

- **Colours, sizes and fonts** are the app's tokens (`numbergoup/design.py` and
  `numbergoup/palette.py`, the default theme), listed at the top of `styles.css`. Change
  them there, never as a number in a rule.
- **Downloads** need no edit for a new release: `downloads.js` asks GitHub for the latest
  published release and links its files by their endings (`-setup.exe`,
  `-android.apk`, ...). Without the script every link opens the latest release's page.
  A draft release isn't "latest" until it's published.
- **The document pages** (install guides, licence, privacy policy) are made from the
  app's own files (`docs/install-desktop.md`, `docs/install-android.md`, `LICENSE`,
  `docs/privacy.md`) by `tools/build_pages.py`, so the words live in one place. Change
  them in the app's repository, then run `python tools/build_pages.py` here (it finds the
  app's checkout beside this one) and commit the pages. The install pages keep only the
  sections for people installing, not building; the support page's words are in the
  script.
- **Screenshots** come from the app's `task shots` (on a real screen,
  `QT_QPA_PLATFORM=windows`), saved as WebP.

## Trying it

```
python -m http.server 8000
```

then open <http://localhost:8000>.

## The domain

The site is served at the repository's github.io address until the domain is ready. To
move it to the domain: add a `CNAME` file holding the domain (for example
`alloworld.com.au`), set the custom domain in the repository's Pages settings, and point
the domain's DNS at GitHub Pages (`A` records for the bare domain, a `CNAME` for `www`),
then turn on "Enforce HTTPS".
