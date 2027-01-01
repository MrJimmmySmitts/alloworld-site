# alloworld-site

AlloWorld's website: AlloWorld's own home page, with what it makes and its guilds, the news,
and the pages for [Number Go Up](https://github.com/MrJimmmySmitts/number-go-up), where the app
is downloaded, Magical Locks and Plop. Plain static files (HTML, CSS, a few small scripts), no build
step, served by GitHub Pages; any static host (Cloudflare Pages, Netlify) serves it as is.

© 2026 AlloWorld (ABN 74 158 953 936), all rights reserved.

## Layout

| Path | What it is |
| --- | --- |
| `index.html` | AlloWorld's home page, in this order: welcome, with a short word on AI beside it (`#ai`), AlloEngine with how a game is made and its tools, Number Go Up (`#made`), Magical Locks and Plop (`#games`), AlloSecure, the three latest pieces of news, the guilds (Night Watch, Explorers', Artists') and about. Old links to Number Go Up's sections (`/#download`, `/#features`...) are sent on to its page |
| `ai/` | How AlloWorld uses AI, in full. The home page has a short version: change them together |
| `allosecure/` | What AlloSecure does, and that AlloWorld keeps its own passwords and keys in it. Never which keys, and no promise of how safe it is |
| `alloengine/` | AlloEngine: its window, its modules by name (and the game each is in), how a game is made today, and the aim of making them without generative AI. It's AlloWorld's own and isn't sold, so there's no download or price here. Say what's true today, and mark an aim as an aim: investors read it |
| `pixallo/`, `echallo/`, `modallo/` | AlloEngine's tools: what the first two do, with whole pictures of them, and Modallo, which is only planned. They say they're part of AlloEngine, and nothing about buying them |
| `games/` | Everything to play: Number Go Up, Magical Locks, Plop and Softlock Sorcerer in a panel each, with a way to their pages, then the other seven (`#side-quests`), each with a picture |
| `softlock-sorcerer/` | The Committee's findings on Softlock Sorcerer: a very long report, all of it made up, with a great many notes. The game's real downloads are in it somewhere, and where isn't said here. Notes are numbered in order: add one at the end, or renumber them all, and keep every number leading somewhere. No real people or companies in it |
| `news/` | The news (`#latest`), newest first, and where each game has got to (`#games`). The newest three are on the home page too: change both together |
| `magical-locks/` | Magical Locks' page: the Vault of the Ancients, The Hourglass, the tutorials and the Compendium, Classic, where to play it (`#where`), and its updates (`#updates`). Like every Side Quest, it isn't a free download: it's to be a one-off payment, and its repository is private, so never link its releases here |
| `plop/` | Plop's page: the story, how it plays, the six bodies, the jellyfish and bosses, and its updates (`#updates`). It says what's built, not what's planned. The story's turns and how Meso is unlocked are kept secret, and there are no downloads: its repository is private |
| `number-go-up/` | Number Go Up's page: features (each card opens a pop-out with screenshots and more), a fanfare demo, phone and computer, free and full, privacy, downloads, and its progress (`#updates`): the line of stages, then each release newest first. Its Side Quests (`#side-quests`) say what your level does in each of the seven; the Games page says what each is |
| `install/windows-linux/`, `install/android/` | How to install the app, and link a phone to a computer |
| `support/` | Where to get help, forgotten passwords, the full version |
| `licence/number-go-up/` | The app's end-user licence |
| `privacy/number-go-up/` | The app's privacy policy, at an address that never changes (stores link to it) |
| `night-watch/report/` | The Night Watch's report form: one self-contained page (it offers itself as a download, to use offline). **Save report** downloads a `.report.md` file for the tester to email; nothing is sent anywhere. The private `night-watch` repository imports those files into a workbook, so keep its format in step with `tools/night_watch.py` there |
| `explorers-guild/survey/` | The Explorers' Guild's survey: built like the Night Watch's form (one self-contained page, offered as a download too). **Save survey** downloads a `.survey.md` file for the explorer to email; the private `night-watch` repository imports it beside the reports |
| `portal/` | The artists' portal (not linked from the site): the art and audio brief, encrypted with a shared code. `portal.bin` is made by the private `alloworld-portal` repository's `tools/portal.py`, never edited here; `portal.js` decrypts it in the visitor's browser. Artists ask studio@alloworld.com.au for the code |
| `brief/number-go-up/` | The brief's old address: sends visitors on to `portal/` |
| `tools/build_pages.py` | Makes the pages above from the app's own docs |
| `tools/menu.py` | The menu and the foot, in one place: it puts them on every page, with each long page's own links in a second row, and checks them (below) |
| `menu.css`, `menu.js` | How the menu looks, and how it opens: groups by a press, by pointing or from the keyboard, and one Menu button on a narrow window. Without the script every link still shows |
| `styles.css` | The app's design system in CSS: Midnight and Gold, the 4 px grid, type scale and corners |
| `downloads.js` | Points each download link at the newest of its product's releases that has its file in the public AlloWorld-Releases repository (`data-product` on a link names the product; Number Go Up by default) |
| `goo.js` | The button that stops Plop's goo moving, and lets it go again. Anything that moves for more than five seconds needs one |
| `tools/standards.js` | Measures every page against what a script can check of WCAG 2.2 AA: run it as its first lines say after changing how a page looks, and add new pages to its list |
| `fanfare.js` | A small Bounty Board to press and hold: the app's XP and coin chips, coin bursts, combo, critical, level-up and board-cleared pop-ups, with the app's numbers and words. Still under reduced motion |
| `popouts.js` | Cards with `data-pop` open a `<dialog>` with screenshots and more about them |
| `images/` | The app's icon and screenshots of the Town Square and Mini view; `images/inside/` holds each panel's screenshot for the pop-outs, and `images/magical-locks/` and `images/plop/` those games' |

## How it follows the app

- **Colours, sizes and fonts** are the app's tokens (`numbergoup/design.py` and
  `numbergoup/palette.py`, the default theme), listed at the top of `styles.css`. Change
  them there, never as a number in a rule.
- **Downloads** need no edit for a new release: every product's releases are in
  [AlloWorld-Releases](https://github.com/MrJimmmySmitts/AlloWorld-Releases), tagged
  `<product>-v<version>`, and `downloads.js` links each button to the
  newest published one with that file, by its ending (`-setup.exe`, `-android.apk`, ...), so a
  version can come out for Windows first. Keep an older release up while a button needs it. Without the script every
  link opens that product's releases. A draft isn't found until it's published.
- **The document pages** (install guides, licence, privacy policy) are made from the
  app's own files (`docs/install-desktop.md`, `docs/install-android.md`, `LICENSE`,
  `docs/privacy.md`) by `tools/build_pages.py`, so the words live in one place. Change
  them in the app's repository, then run `python tools/build_pages.py` here (it finds the
  app's checkout beside this one) and commit the pages. The install pages keep only the
  sections for people installing, not building; the support page's words are in the
  script.
- **Screenshots** come from the app's `task shots` (on a real screen,
  `QT_QPA_PLATFORM=windows`), saved as WebP. The pop-outs' panel shots are each panel
  alone in a two-column window, from a throwaway profile with sample data.
- **The two games' screenshots** are drawn by the games themselves: Plop's from its test
  profiles, played by `tools/traveller.py` there (1440 by 810), and Magical Locks' from its window
  with a throwaway save, played by `tools/players.py` (1120 by 820, cut to 716 tall).
- **AlloEngine's and its tools' pictures** are their own windows: Pixallo's and Echallo's `task shots`,
  and AlloEngine's with its example, Slime Invaders, being played. Their captions say what's a stand-in made in code.
- **The seven games' pictures** (`images/games/`) are drawn by each game's own code, played by its `tools/scenes.py`
  or `tools/shots.py`. Draw them with `QT_QPA_PLATFORM=windows`: offscreen, Windows has no fonts and words come out as boxes.
- **A product's stage** (Idea, Building, Testing, On sale) is the user's to say. It's in the `stages` list on its page, and on
  its badge on the Games page and the point under its name at the top of its page: change them together.
- **A release of a game** gets a piece of news and a line in its page's updates.
- **The fanfare demo** uses the app's numbers and words (rarity XP and hold times, coin,
  the combo from three, the pop-ups' headings); change them together.

## The menu

Every page has the same menu, in the same order, and marks the page you're on (WCAG 2.2, level
AA; W3C's menu tutorials). Never edit it in a page: change `MENU` or `PAGES` in `tools/menu.py`,
or `menu.css` and `menu.js`, then

```
python tools/menu.py            puts it on every page
python tools/menu.py --check    fails if a page differs, or a link on the site is broken
python tools/menu.py --publish  the same, and fails if a page is still to be written
```

A new page needs its line in `PAGES` and the four `menu` and `foot` marks. The report and the
survey can be saved to use offline, so they carry copies of `menu.css` and `menu.js`, which
the tool keeps up to date. Run `--publish` before any change goes to `main`, which is the live site.

## Trying it

```
python -m http.server 8000
```

then open <http://localhost:8000>.

## The domain

The site is served at <https://alloworld.com.au>: the `CNAME` file holds the domain, and
the repository's Pages settings use it, with HTTPS enforced. The domain's DNS (at
VentraIP) points at GitHub Pages: four `A` records for the bare domain (185.199.108.153,
185.199.109.153, 185.199.110.153, 185.199.111.153) and a `CNAME` record sending `www` to
`mrjimmmysmitts.github.io`. The domain is verified in the GitHub account's Pages
settings, so no one else's Pages site can claim it.

`alloworld.au` and `alloworld.online` are AlloWorld's too: VentraIP forwards both to
`https://alloworld.com.au`.
