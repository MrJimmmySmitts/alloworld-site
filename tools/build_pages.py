"""Make the site's document pages from Number Go Up's own docs, so each says one thing in one place.

Usage:
    python tools/build_pages.py [path to the number-go-up checkout]

The checkout defaults to ``../NumberGoUp/number-go-up`` beside this repository. It writes:

- ``privacy/number-go-up/index.html`` from ``docs/privacy.md``
- ``licence/number-go-up/index.html`` from ``LICENSE``
- ``install/windows-linux/index.html`` from ``docs/install-desktop.md`` (installing only)
- ``install/android/index.html`` from ``docs/install-android.md`` (installing, linking, using)
- ``support/index.html``, whose words are here (``SUPPORT``)

Change the words in the app's repository, then run this and commit the pages here. It reads
only the plain Markdown those files use: headings, paragraphs, lists, code, bold, italics
and links. A link to another file in the app's repository becomes a link to it on GitHub.
"""

from __future__ import annotations

import html
import re
import sys
from pathlib import Path

SITE = Path(__file__).resolve().parent.parent
REPO = "https://github.com/MrJimmmySmitts/number-go-up/blob/main/"

# The sections of each guide that are for people installing the app, by heading. A section
# brings the ones under it unless they're named in SKIP.
DESKTOP_KEEP = ("Installing",)
ANDROID_KEEP = ("1. Install the app", "2. Link the phone to your computer",
                "Or start on the phone", "4. Using it")
SKIP = ("A build of your own", "macOS")
# Sentences for people building from source, which the site's readers don't need.
DROP = ("From the source, `task linux` builds it and installs it for you, with a launcher and an\n"
        "entry in your apps menu (see the README's Desktop builds).\n",)

SUPPORT = """
<h2>Something not working?</h2>
<p>Ask on <a href="https://github.com/MrJimmmySmitts/number-go-up/issues">the app's GitHub
Issues</a> (it needs a free GitHub account). Say what you did, what you expected and what
happened instead, and which device and version you have: the version is in the app's
<strong>About</strong>. Issues are public, so never post a password, a recovery code, a
licence key or anything from your journal or notes.</p>
<h2>Installing and linking</h2>
<ul>
  <li><a href="../install/windows-linux/">Installing on Windows and Linux</a>, including the
    warning Windows shows the first time.</li>
  <li><a href="../install/android/">Installing on Android</a>, and linking the phone to your
    computer.</li>
</ul>
<h2>Forgotten your password?</h2>
<p>Open the profile with the recovery code you saved when you made it. AlloWorld never has
your data, your password or your code, so we can't open a profile for you: without both
the password and the code, it stays locked.</p>
<h2>The full version</h2>
<p>A licence key, bought once, unlocks the full version on every device you link. Keys
aren't on sale yet; this page will say where once they are.</p>
"""


def inline(text: str, folder: str) -> str:
    """Return one line of Markdown as HTML: code, bold, italics and links."""
    parts = re.split(r"(`[^`]+`)", text)
    out = []
    for part in parts:
        if part.startswith("`") and part.endswith("`") and len(part) > 1:
            out.append(f"<code>{html.escape(part[1:-1], quote=False)}</code>")
            continue
        part = html.escape(part, quote=False)
        part = re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", part)
        part = re.sub(r"(?<![\w*])\*([^*]+)\*(?![\w*])", r"<em>\1</em>", part)
        part = re.sub(r"&lt;(https?://[^&\s]+)&gt;", r'<a href="\1">\1</a>', part)
        part = re.sub(r"\[([^\]]+)\]\(([^)\s]+)\)",
                      lambda m: f'<a href="{target(m.group(2), folder)}">{m.group(1)}</a>', part)
        out.append(part)
    return "".join(out)


def target(link: str, folder: str) -> str:
    """Return where a link in the app's docs should lead from the site."""
    if re.match(r"https?://", link):
        return link
    if link.startswith("#"):
        return "#"  # a section of the full guide, which the site's page may leave out
    path = Path(folder, link.split("#")[0]).as_posix()
    while "/../" in f"/{path}":
        path = re.sub(r"(^|/)[^/]+/\.\./", r"\1", path, count=1)
        path = re.sub(r"^\.\./", "", path)
    return REPO + path


def sections(text: str) -> list[tuple[int, str, list[str]]]:
    """Split Markdown into (level, heading, lines) sections; level 0 is what comes first."""
    found: list[tuple[int, str, list[str]]] = [(0, "", [])]
    fenced = False
    for line in text.splitlines():
        if line.lstrip().startswith("```"):
            fenced = not fenced
        heading = None if fenced else re.match(r"(#{1,6}) (.+)", line)
        if heading:
            found.append((len(heading.group(1)), heading.group(2).strip(), []))
        else:
            found[-1][2].append(line)
    return found


def chosen(text: str, keep: tuple[str, ...]) -> list[tuple[int, str, list[str]]]:
    """Return the sections named in ``keep``, with those under them, less any in SKIP."""
    out, inside, skipping = [], 0, 0
    for level, title, lines in sections(text):
        if inside and level <= inside:
            inside = 0
        if skipping and level <= skipping:
            skipping = 0
        if title in keep:
            inside = level
        if title in SKIP:
            skipping = level
        if inside and not skipping:
            out.append((level, title, lines))
    return out


def blocks(lines: list[str], folder: str) -> str:
    """Return a section's lines as HTML paragraphs, lists and code."""
    out: list[str] = []
    para: list[str] = []
    items: list[list[str]] = []
    kind = ""
    i = 0

    def flush() -> None:
        nonlocal para, items, kind
        if para:
            out.append(f"<p>{inline(' '.join(para), folder)}</p>")
            para = []
        if items:
            tag = "ol" if kind == "ol" else "ul"
            body = "\n".join(f"  <li>{item_html(item, folder)}</li>" for item in items)
            out.append(f"<{tag}>\n{body}\n</{tag}>")
            items, kind = [], ""

    while i < len(lines):
        line = lines[i]
        stripped = line.strip()
        bullet = re.match(r"(\s*)(-|\d+\.) (.*)", line)
        if stripped.startswith("```") and not items:
            flush()
            code, i = [], i + 1
            while i < len(lines) and not lines[i].strip().startswith("```"):
                code.append(lines[i])
                i += 1
            out.append(f"<pre><code>{html.escape(chr(10).join(code), quote=False)}</code></pre>")
        elif bullet and not bullet.group(1):
            if para:
                flush()
            this = "ol" if bullet.group(2)[0].isdigit() else "ul"
            if items and kind != this:
                flush()
            kind = this
            items.append([bullet.group(3)])
        elif not stripped:
            if items and i + 1 < len(lines) and lines[i + 1].startswith("   "):
                items[-1].append("")
            else:
                flush()
        elif items and (line.startswith("  ") or not para):
            items[-1].append(line)
        else:
            para.append(stripped)
        i += 1
    flush()
    return "\n".join(out)


def item_html(item: list[str], folder: str) -> str:
    """Return one list item, whose later lines may hold a paragraph, code or a sub-list."""
    first, rest = item[0], [line[3:] if line.startswith("   ") else line.strip() for line in item[1:]]
    if not any(r.strip() == "" or r.lstrip().startswith(("```", "- ")) for r in rest):
        return inline(" ".join([first, *(r.strip() for r in rest)]), folder)
    return blocks([first, "", *rest], folder) if rest else inline(first, folder)


def page(title: str, kicker: str, intro: str, body: str, depth: int, description: str) -> str:
    """Return a whole page in the site's frame."""
    up = "../" * depth
    lead = f'<p class="lead">{intro}</p>\n' if intro else ""
    return f"""<!DOCTYPE html>
<html lang="en-AU">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(title)}: Number Go Up | AlloWorld</title>
<meta name="description" content="{html.escape(description)}">
<meta name="theme-color" content="#05070D">
<link rel="icon" type="image/png" href="{up}images/favicon.png">
<link rel="stylesheet" href="{up}styles.css">
</head>
<body>
<a class="skip" href="#main">Skip to the content</a>

<header class="top">
  <div class="wrap">
    <div class="crumbs">
      <a class="home" href="{up}" aria-label="AlloWorld, home"><span class="mark" aria-hidden="true">◆</span><span class="word">AlloWorld</span></a>
      <span class="sep" aria-hidden="true">/</span
    ><a class="brand" href="{up}number-go-up/" aria-label="Number Go Up">
      <img src="{up}images/icon.png" alt="" width="32" height="32">
      Number Go Up
    </a>
    </div>
    <nav aria-label="Main">
      <a href="{up}install/windows-linux/">Windows and Linux</a>
      <a href="{up}install/android/">Android</a>
      <a href="{up}support/">Support</a>
      <a class="keep" href="{up}number-go-up/#download">Download</a>
    </nav>
  </div>
</header>

<main id="main" class="wrap">
<article class="prose">
<p class="kicker">{html.escape(kicker)}</p>
<h1>{html.escape(title)}</h1>
{lead}{body}
</article>
</main>

<footer>
  <div class="wrap">
    <span>© 2026 <a href="{up}">AlloWorld</a> (ABN 74 158 953 936). All rights reserved.</span>
    <nav aria-label="Footer">
      <a href="{up}privacy/number-go-up/">Privacy policy</a>
      <a href="{up}licence/number-go-up/">Licence</a>
      <a href="{up}support/">Support</a>
    </nav>
  </div>
</footer>
</body>
</html>
"""


def guide(source: Path, keep: tuple[str, ...], folder: str) -> str:
    """Return the chosen sections of a guide as HTML, headings one level up from the file's."""
    text = source.read_text(encoding="utf-8")
    for sentence in DROP:
        text = text.replace(sentence, "")
    parts = []
    shift = 1 if len(keep) == 1 else 0  # one kept section: its subsections move up a level
    for level, title, lines in chosen(text, keep):
        tag = min(max(level - shift, 2), 3)
        if title in keep and len(keep) == 1:
            parts.append(blocks(lines, folder))  # the page's title already says it
            continue
        parts.append(f"<h{tag}>{inline(re.sub(r'^\d+\. ', '', title), folder)}</h{tag}>")
        parts.append(blocks(lines, folder))
    return "\n".join(part for part in parts if part)


def licence(source: Path) -> str:
    """Return the licence's numbered clauses as HTML, keeping its words exactly."""
    text = source.read_text(encoding="utf-8")
    paras = [" ".join(line.strip() for line in chunk.splitlines())
             for chunk in re.split(r"\n\s*\n", text.strip())][1:]
    out = []
    for para in paras:
        clause = re.match(r"(\d+)\. ([^.]+)\. (.*)", para)
        if clause:
            out.append(f"<h2>{clause.group(1)}. {html.escape(clause.group(2))}</h2>")
            out.append(f"<p>{html.escape(clause.group(3), quote=False)}</p>")
        else:
            out.append(f"<p>{html.escape(para, quote=False)}</p>")
    return "\n".join(out)


def write(path: str, text: str) -> None:
    """Write a page under the site, in UTF-8 with LF line ends."""
    target_file = SITE / path / "index.html"
    target_file.parent.mkdir(parents=True, exist_ok=True)
    target_file.write_bytes(text.encode("utf-8"))
    print(f"wrote {target_file.relative_to(SITE).as_posix()}")


def main(app: Path) -> None:
    """Make every page from the app's checkout at ``app``."""
    docs = app / "docs"
    privacy = docs / "privacy.md"
    first = privacy.read_text(encoding="utf-8").split("\n## ")[0].splitlines()[1:]
    write("privacy/number-go-up", page(
        "Privacy policy", "Number Go Up", "",
        blocks(first, "docs") + "\n" + guide(privacy, tuple(
            title for level, title, _ in sections(privacy.read_text(encoding="utf-8"))
            if level == 2), "docs"),
        2, "Number Go Up collects nothing: no accounts, servers, ads, analytics or tracking."))
    write("licence/number-go-up", page(
        "End-user licence", "Number Go Up", "",
        licence(app / "LICENSE"), 2, "The licence Number Go Up is used under."))
    write("install/windows-linux", page(
        "Installing on Windows and Linux", "Install",
        "The downloads don't need Python or anything else installed first.",
        guide(docs / "install-desktop.md", DESKTOP_KEEP, "docs"), 2,
        "How to install Number Go Up on Windows and Linux."))
    write("install/android", page(
        "Installing on Android", "Install",
        "The phone app works on its own, or with the computer: the two sync over your own "
        "Wi-Fi whenever both are open.",
        guide(docs / "install-android.md", ANDROID_KEEP, "docs"), 2,
        "How to install Number Go Up on an Android phone and link it to your computer."))
    write("support", page(
        "Support", "Number Go Up", "Help with installing, linking and using the app.",
        SUPPORT.strip(), 1, "Help with Number Go Up: installing, linking, passwords and the full version."))


if __name__ == "__main__":
    main(Path(sys.argv[1]) if len(sys.argv) > 1 else SITE.parent / "NumberGoUp" / "number-go-up")
