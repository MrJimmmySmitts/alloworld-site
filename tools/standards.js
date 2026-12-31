// Measures every page against what a script can check of WCAG 2.2, level AA. Serve the site
// (python -m http.server), open any page of it, and run in the browser's console:
//   await import("/tools/standards.js").then((m) => m.measure())
// An empty list is a pass. It can't judge whether words make sense, and it's no screen reader:
// keyboard use and a real one are still tried by hand.

export const PAGES = ["", "ai/", "alloengine/", "allosecure/", "echallo/", "explorers-guild/survey/", "games/",
  "guides/study/", "install/android/", "install/windows-linux/", "licence/number-go-up/", "magical-locks/",
  "modallo/", "news/", "night-watch/report/", "number-go-up/", "pixallo/", "plop/", "portal/",
  "privacy/number-go-up/", "softlock-sorcerer/", "support/"];
const WIDTHS = [320, 375, 600, 840, 1040, 1280]; // 320 is also 1280 zoomed to 400%
const SPACED = "* { line-height: 1.5 !important; letter-spacing: .12em !important; word-spacing: .16em !important }" +
  " p { margin-bottom: 2em !important }";

const wait = (ms) => new Promise((done) => setTimeout(done, ms));
const colour = (text) => { const c = text.match(/[\d.]+/g).map(Number); return [c[0], c[1], c[2], c[3] ?? 1]; };
const over = (top, under) => [0, 1, 2].map((i) => top[i] * top[3] + under[i] * (1 - top[3])).concat(1);
const light = (c) => {
  const [r, g, b] = c.slice(0, 3).map((v) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => (Math.max(light(a), light(b)) + 0.05) / (Math.min(light(a), light(b)) + 0.05);

function look(doc, win) {
  const found = new Set();
  const say = (what, node) => found.add(what + (node ? `: ${node.tagName.toLowerCase()}.${node.className} "${(node.textContent || "").trim().replace(/\s+/g, " ").slice(0, 40)}"` : ""));
  const style = (node) => win.getComputedStyle(node);
  const seen = (node) => node.getClientRects().length > 0 && style(node).visibility !== "hidden";
  const behind = (node) => {
    const layers = [];
    for (let up = node; up; up = up.parentElement) layers.push(colour(style(up).backgroundColor));
    return layers.reverse().reduce((under, layer) => over(layer, under), [255, 255, 255, 1]);
  };
  const name = (node) => {
    const by = (node.getAttribute("aria-labelledby") || "").split(/\s+/).map((id) => doc.getElementById(id)?.textContent || "");
    const labels = [...(node.labels || [])].map((label) => label.textContent);
    const pictures = [...node.querySelectorAll("img")].map((image) => image.alt);
    return [node.getAttribute("aria-label") || "", ...by, ...labels, node.matches("input, select, textarea") ? "" : node.textContent, ...pictures].join(" ").trim();
  };

  if (!doc.documentElement.lang) say("no language");
  if (!doc.title) say("no title");
  if (doc.querySelectorAll("h1").length !== 1) say("not one h1");
  if (doc.querySelectorAll("main").length !== 1) say("not one main");
  let level = 0;
  doc.querySelectorAll("h1, h2, h3, h4, h5, h6").forEach((heading) => {
    if (heading.closest("dialog")) return;
    if (+heading.tagName[1] > level + 1) say("heading skips a level", heading);
    level = +heading.tagName[1];
  });
  const navs = [...doc.querySelectorAll("nav")].map((nav) => nav.getAttribute("aria-label"));
  if (navs.includes(null) || new Set(navs).size < navs.length) say(`navs need names of their own (${navs})`);
  const ids = [...doc.querySelectorAll("[id]")].map((node) => node.id);
  ids.filter((id, at) => ids.indexOf(id) !== at).forEach((id) => say(`id twice: ${id}`));
  for (const kind of ["aria-labelledby", "aria-describedby", "aria-controls"]) {
    doc.querySelectorAll(`[${kind}]`).forEach((node) => node.getAttribute(kind).split(/\s+/).filter((id) => !ids.includes(id)).forEach((id) => say(`${kind} names nothing: ${id}`)));
  }
  doc.querySelectorAll("img:not([alt])").forEach((image) => say(`no alt: ${image.src}`));
  doc.querySelectorAll("svg").forEach((svg) => { if (!svg.closest("[aria-hidden]") && !svg.getAttribute("aria-label")) say("drawing with no name", svg); });
  doc.querySelectorAll("dialog").forEach((dialog) => { if (!name(dialog)) say("dialog with no name", dialog); });
  doc.querySelectorAll("table").forEach((table) => { if (!table.querySelector("th")) say("table with no headings", table); });
  doc.querySelectorAll("ul, ol").forEach((list) => [...list.children].forEach((item) => { if (item.tagName !== "LI") say("not a list item", item); }));

  doc.querySelectorAll("a[href], button, input:not([type=hidden]), select, textarea, summary, [tabindex]").forEach((node) => {
    if (!name(node)) say("control with no name", node);
    if (node.closest("[aria-hidden=true]")) say("hidden, but focusable", node);
    if (node.parentElement.closest("a[href], button")) say("control in a control", node);
    if (!seen(node) || node.matches(".skip")) return;
    const box = node.getBoundingClientRect(), label = node.labels?.[0]?.getBoundingClientRect();
    const inWords = node.tagName === "A" && style(node).display === "inline" && !node.closest("nav");
    if (!inWords && (box.width < 24 || box.height < 24) && !(label?.height >= 24)) say(`smaller than 24 px (${Math.round(box.width)}x${Math.round(box.height)})`, node);
    if (inWords && !node.closest("sup, .notes") && style(node).textDecorationLine === "none") say("a link by colour alone", node);
  });
  doc.querySelectorAll("input, select, textarea").forEach((field) => {
    if (!seen(field) || /submit|button|range|radio|checkbox/.test(field.type)) return;
    const page = behind(field.parentElement);
    const edge = contrast(over(colour(style(field).borderTopColor), page), page);
    if (edge < 3) say(`field's edge ${edge.toFixed(2)}`, field);
  });

  const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
  for (let text = walker.nextNode(); text; text = walker.nextNode()) {
    const node = text.parentElement;
    if (!text.data.trim() || node.closest("script, style, noscript, svg, .skip, [aria-hidden=true]") || !seen(node)) continue;
    let ink = colour(style(node).color);
    for (let up = node; up; up = up.parentElement) ink[3] *= +style(up).opacity;
    const page = behind(node), size = parseFloat(style(node).fontSize);
    const ratio = contrast(over(ink, page), page);
    const large = size >= 24 || (size >= 18.66 && +style(node).fontWeight >= 700);
    if (ratio < (large ? 3 : 4.5)) say(`contrast ${ratio.toFixed(2)}`, node);
    if (size < 11) say(`text at ${size} px`, node);
  }
  return found;
}

export async function measure(pages = PAGES) {
  const frame = document.createElement("iframe");
  frame.style.cssText = "position: fixed; left: 0; top: 0; height: 900px; border: 0; opacity: .01";
  document.body.append(frame);
  const report = {}, titles = {};
  for (const page of pages) {
    frame.style.width = "1280px";
    await new Promise((done) => { frame.onload = done; frame.src = `/${page}?${Date.now()}`; });
    const doc = frame.contentDocument, sheet = doc.createElement("style");
    sheet.textContent = "* { animation: none !important; transition: none !important }";
    doc.head.append(sheet);
    // Everything that opens, open; one page keeps something out of sight until it's asked for.
    doc.querySelectorAll("dialog").forEach((dialog) => dialog.setAttribute("open", ""));
    doc.querySelectorAll(".menu > li").forEach((group) => group.classList.add("open"));
    doc.querySelectorAll(".found").forEach((part) => { part.style.display = "block"; });
    await wait(120);
    const found = look(doc, frame.contentWindow);
    if (titles[doc.title]) found.add(`same title as ${titles[doc.title]}`);
    titles[doc.title] = page || "home";
    doc.querySelectorAll("dialog").forEach((dialog) => dialog.removeAttribute("open"));
    doc.querySelectorAll(".menu > li").forEach((group) => group.classList.remove("open"));
    for (const spaced of ["", SPACED]) {
      sheet.textContent += spaced;
      for (const width of WIDTHS) {
        frame.style.width = `${width}px`;
        await wait(30);
        const wide = doc.documentElement.scrollWidth;
        if (wide > width) found.add(`${wide} px wide at ${width}${spaced && ", text spaced out"}`);
      }
    }
    report[page || "home"] = [...found];
  }
  frame.remove();
  return report;
}
