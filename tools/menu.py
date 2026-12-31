"""Put the same menu and foot on every page, and check that they're still the same.

Usage:
    python tools/menu.py            put them on every page
    python tools/menu.py --check    change nothing; fail if a page differs or a link is broken
    python tools/menu.py --publish  the same check, and fail if a page is still to be written

The menu is ``MENU`` and each page's own links, for its second row, are in ``PAGES``. Change
them here, then run this: never edit what's between a page's ``menu`` and ``foot`` marks.
How it looks is ``menu.css`` and how it opens ``menu.js``; both are copied into the pages
that people can save to use offline (``offline`` in ``PAGES``).
"""

from __future__ import annotations

import html
import sys
from dataclasses import dataclass
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit

SITE = Path(__file__).resolve().parent.parent
ADDRESS = "https://alloworld.com.au/"
STUB = "data-stub"  # on the <main> of a page that's still to be written

Links = tuple[tuple[str, str], ...]

# What the menu holds, in order: a name and its page, or a name and the pages in its group.
MENU: tuple[tuple[str, str | Links], ...] = (
    ("AlloEngine", (("AlloEngine", "alloengine/"), ("Pixallo", "pixallo/"),
                    ("Echallo", "echallo/"), ("Modallo", "modallo/"))),
    ("Games", (("All games", "games/"), ("Number Go Up", "number-go-up/"),
               ("Magical Locks", "magical-locks/"), ("Plop", "plop/"),
               ("Softlock Sorcerer", "softlock-sorcerer/"))),
    ("AlloSecure", "allosecure/"),
    ("News", "news/"),
    ("Guilds", "#guilds"),
    ("How we use AI", "ai/"),
    ("About", "#about"),
    ("Support", "support/"),
)
FOOT: Links = (
    ("News", "news/"), ("Number Go Up", "number-go-up/"), ("Magical Locks", "magical-locks/"),
    ("Plop", "plop/"), ("Privacy policy", "privacy/number-go-up/"),
    ("Licence", "licence/number-go-up/"), ("Support", "support/"), ("How we use AI", "ai/"),
)


@dataclass(frozen=True)
class Page:
    """What a page adds to the menu: its own links, and where it belongs."""

    name: str = ""  # the second row's name; no second row without one
    icon: str = ""  # an emoji, or a picture's path from the site's root
    links: Links = ()  # "#part" of the page, or a page from the site's root
    within: str = ""  # the menu's page this one belongs to, if it isn't in the menu itself
    offline: bool = False  # it can be saved: it carries its own menu.css and menu.js
    row: str = ""  # the second row's own HTML, for the portal


_APP_ICON = "images/icon.png"
_APP_PAGES: Links = (("Windows and Linux", "install/windows-linux/"), ("Android", "install/android/"),
                     ("Download", "number-go-up/#download"))
_APP = Page("Number Go Up", _APP_ICON, _APP_PAGES, within="number-go-up/")

PAGES: dict[str, Page] = {
    "": Page(),
    "alloengine/": Page("AlloEngine", "", (
        ("The window", "#window"), ("Modules", "#modules"), ("How a game is made", "#making"),
        ("Where it's going", "#vision"), ("Tools", "#tools"), ("Get in touch", "#contact"))),
    "pixallo/": Page("Pixallo", "", (
        ("Drawing", "#drawing"), ("Animating", "#moving"), ("The course", "#course"))),
    "echallo/": Page("Echallo", "", (
        ("Making sounds", "#making"), ("Changing sounds", "#changing"), ("Music", "#music"))),
    "modallo/": Page(),
    "games/": Page(),
    "softlock-sorcerer/": Page("Softlock Sorcerer", "🧙", (
        ("Theories", "#theories"), ("The tower", "#tower"), ("Figures", "#figures"), ("Witnesses", "#witnesses"),
        ("The game", "#game"), ("What to do", "#advice"), ("Notes", "#notes"))),
    "allosecure/": Page(), "ai/": Page(),
    "number-go-up/": Page("Number Go Up", _APP_ICON, (
        ("Features", "#features"), ("Side Quests", "#side-quests"), ("Free and full", "#editions"),
        ("Guilds", "#guilds"), ("Privacy", "#privacy"), ("Progress", "#updates"), ("Download", "#download"))),
    "magical-locks/": Page("Magical Locks", "🔐", (
        ("The Vault", "#vault"), ("The Hourglass", "#hourglass"), ("Tutorials", "#learn"),
        ("Progress", "#updates"), ("Where to play", "#where"))),
    "plop/": Page("Plop", "🫧", (
        ("The story", "#story"), ("How it plays", "#play"), ("Bodies", "#bodies"),
        ("Jellyfish", "#jellyfish"), ("Progress", "#updates"))),
    "news/": Page("News", "", (("Latest", "#latest"), ("The games", "#games"))),
    "support/": Page("Number Go Up", _APP_ICON, _APP_PAGES),
    "install/windows-linux/": _APP, "install/android/": _APP,
    "privacy/number-go-up/": _APP, "licence/number-go-up/": _APP,
    "night-watch/report/": Page(offline=True),
    "explorers-guild/survey/": Page(offline=True),
    # portal.js fills this row in, once a member's code has opened the portal.
    "portal/": Page(row='<nav aria-label="Brief" id="portal-nav" hidden></nav>'),
}
# Pages with no menu: the brief's old address, which only sends visitors on, and the sealed
# study guide, which isn't AlloWorld's to show.
APART = ("brief/", "guides/")


def _up(path: str) -> str:
    """Return the way from a page to the site's root."""
    return "../" * path.count("/")


def _href(path: str, to: str) -> str:
    """Return a link from a page to an address given from the site's root."""
    return (_up(path) + to) or "./"


def _current(path: str, to: str) -> str:
    """Mark a link to this page, or to the page this one belongs to."""
    if to == path:
        return ' aria-current="page"'
    return ' aria-current="true"' if to and to == PAGES[path].within else ""


def _entry(path: str, name: str, to: str | Links) -> str:
    """Return one of the menu's entries: a link, or a group's button and its links."""
    if isinstance(to, str):
        return f'        <li><a href="{_href(path, to)}"{_current(path, to)}>{html.escape(name)}</a></li>'
    ident = "menu-" + name.lower()
    here = ' aria-current="true"' if any(_current(path, page) for _, page in to) else ""
    inside = "\n".join(f'            <li><a href="{_href(path, page)}"{_current(path, page)}>'
                       f"{html.escape(title)}</a></li>" for title, page in to)
    return (f'        <li>\n          <button type="button" aria-expanded="false" aria-controls="{ident}"'
            f'{here}>{html.escape(name)}</button>\n          <ul id="{ident}">\n{inside}\n'
            "          </ul>\n        </li>")


def _second(path: str) -> str:
    """Return the page's own links, in a row under the menu."""
    page = PAGES[path]
    if page.row:
        return f'\n  <div class="second">{page.row}</div>'
    if not page.name:
        return ""
    icon = ""
    if page.icon.endswith(".png"):
        icon = f'<img src="{_up(path)}{page.icon}" alt="" width="24" height="24"> '
    elif page.icon:
        icon = f'<span aria-hidden="true">{page.icon}</span> '
    home = page.within or ("number-go-up/" if page.icon == _APP_ICON and path != "number-go-up/" else "")
    name = (f'<a class="name" href="{_href(path, home)}">{icon}{page.name}</a>' if home
            else f'<span class="name">{icon}{page.name}</span>')
    links = "\n".join(
        f'      <li><a href="{to if to.startswith("#") else _href(path, to)}"{_current(path, to)}>'
        f"{html.escape(title)}</a></li>" for title, to in page.links)
    return (f'\n  <div class="second"><nav aria-label="{page.name}">\n    {name}\n    <ul>\n{links}\n'
            "    </ul>\n  </nav></div>")


def menu(path: str) -> str:
    """Return a page's skip link and header."""
    entries = "\n".join(_entry(path, name, to) for name, to in MENU)
    address = f' data-address="{ADDRESS}{path}"' if PAGES[path].offline else ""
    return f"""<script>document.documentElement.classList.add("js")</script>
<a class="skip" href="#main">Skip to the content</a>
<header class="top"{address}>
  <div class="bar">
    <a class="brand" href="{_href(path, "")}" aria-label="AlloWorld, home"{_current(path, "")}>\
<span class="mark" aria-hidden="true">◆</span> AlloWorld</a>
    <button class="menu-button" type="button" aria-expanded="false" aria-controls="main-menu">Menu</button>
    <nav class="main-menu" id="main-menu" aria-label="Main">
      <ul class="menu">
{entries}
      </ul>
    </nav>
  </div>{_second(path)}
</header>"""


def foot(path: str) -> str:
    """Return a page's foot."""
    base = ADDRESS if PAGES[path].offline else ""
    links = "\n".join(f'      <a href="{base + to if base else _href(path, to)}">{html.escape(name)}</a>'
                      for name, to in FOOT)
    return f"""<footer>
  <div class="wrap">
    <span>© 2026 AlloWorld (ABN 74 158 953 936). All rights reserved.</span>
    <nav aria-label="Footer">
{links}
    </nav>
  </div>
</footer>"""


def _between(text: str, start: str, end: str, inside: str) -> str:
    """Replace what's between two marks, which must each be there once."""
    if text.count(start) != 1 or text.count(end) != 1:
        raise ValueError(f"needs {start} and {end}, once each")
    before, rest = text.split(start)
    return f"{before}{start}\n{inside}\n{end}{rest.split(end)[1]}"


def fill(path: str, text: str) -> str:
    """Return a page with today's menu and foot between its marks."""
    text = _between(text, "<!-- menu: made by tools/menu.py -->", "<!-- /menu -->", menu(path))
    text = _between(text, "<!-- foot: made by tools/menu.py -->", "<!-- /foot -->", foot(path))
    if PAGES[path].offline:
        for name in ("menu.css", "menu.js"):
            own = (SITE / name).read_text(encoding="utf-8").strip()
            text = _between(text, f"/* {name}: copied by tools/menu.py */", f"/* end of {name} */", own)
    return text


class _Anchors(HTMLParser):
    """Collects a page's links and the ids they can point at."""

    def __init__(self) -> None:
        """Start with none."""
        super().__init__()
        self.links: list[str] = []
        self.ids: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        """Keep the tag's id, and where it leads."""
        for name, value in attrs:
            if name == "id" and value:
                self.ids.append(value)
            elif name in ("href", "src") and value:
                self.links.append(value)


def broken(pages: dict[str, str]) -> list[str]:
    """Return the links that lead nowhere on the site, and any id a page uses twice."""
    read: dict[str, _Anchors] = {}
    for path, text in pages.items():
        read[path] = _Anchors()
        read[path].feed(text)
    found = []
    for path, page in read.items():
        found += [f"{path or 'home'}: the id {i} is used twice" for i in set(page.ids) if page.ids.count(i) > 1]
        for link in page.links:
            whole = urlsplit(urljoin(ADDRESS + path, link))
            if whole.scheme not in ("http", "https") or whole.netloc != urlsplit(ADDRESS).netloc:
                continue
            to = unquote(whole.path).lstrip("/")
            file = SITE / to / "index.html" if not to or to.endswith("/") else SITE / to
            if not file.is_file():
                found.append(f"{path or 'home'}: {link} isn't there")
            elif whole.fragment and to in read and whole.fragment not in read[to].ids:
                found.append(f"{path or 'home'}: {link} has no such part")
    return found


def main(arguments: list[str]) -> int:
    """Write or check every page; return how it went, for the command line."""
    publish = "--publish" in arguments
    checking = publish or "--check" in arguments
    there = {file.parent.relative_to(SITE).as_posix() + "/" for file in SITE.rglob("index.html")}
    there = {"" if path == "./" else path for path in there}
    wrong = [f"{path}: isn't in PAGES" for path in sorted(there - set(PAGES)) if not path.startswith(APART)]
    wrong += [f"{path}: in PAGES, but there's no such page" for path in sorted(set(PAGES) - there)]
    pages = {}
    for path in sorted(set(PAGES) & there):
        file = SITE / path / "index.html"
        text = file.read_bytes().decode("utf-8").replace("\r\n", "\n")
        try:
            pages[path] = fill(path, text)
        except ValueError as problem:
            wrong.append(f"{path or 'home'}: {problem}")
            continue
        if checking and pages[path] != text:
            wrong.append(f"{path or 'home'}: its menu or foot isn't today's; run python tools/menu.py")
        elif not checking and pages[path] != text:
            file.write_bytes(pages[path].encode("utf-8"))
            print(f"wrote {path or 'home'}")
        if publish and STUB in text:
            wrong.append(f"{path}: still to be written")
    wrong += broken(pages)
    print("\n".join(wrong) if wrong else f"{len(pages)} pages, one menu, no broken links")
    return 1 if wrong else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
