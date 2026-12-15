/* The art and audio brief: what the app needs, each item's priority and size or length,
   and the few parts still being filled in (each item's description, status and notes,
   and a comment under each panel).

   Answers come from brief.json beside this page (the published ones), overlaid by edits
   kept in this browser while filling in. "Save answers file" downloads them as brief.json,
   to publish by replacing the file here. Everything is shown with textContent, never as
   HTML, so an answer can't change the page. */

"use strict";

const STORE = "ngu-brief-answers";

const ITEM_FIELDS = [
  { key: "description", label: "Description and mood", wide: true, long: true },
  { key: "status", label: "Status", choices: ["", "To do", "In progress", "Review", "Done", "Not needed"] },
  { key: "notes", label: "Notes", wide: true, long: true },
];

const COMMENT = { key: "comment", label: "Comments", wide: true, long: true };

/* The colours on screen today, from numbergoup/palette.py. */
const SWATCHES = [
  ["Window", "#05070D"], ["Panel", "#0B101B"], ["Card", "#111827"], ["Gold highlight", "#E9B949"],
  ["Text", "#EEE8DD"], ["Muted text", "#B3AC9F"],
  ["Common", "#CFC4B4"], ["Uncommon", "#3FDD5C"], ["Rare", "#3D9BFF"], ["Epic", "#B866F5"], ["Legendary", "#FF8C1A"],
  ["Strength", "#F87171"], ["Dexterity", "#FB923C"], ["Constitution", "#F472B6"],
  ["Intelligence", "#60A5FA"], ["Wisdom", "#A78BFA"], ["Charisma", "#2DD4BF"],
  ["Arcane highlight", "#A98BFF"], ["Moonlight highlight", "#8EC5FF"], ["Emerald highlight", "#4FD1A1"], ["Ember highlight", "#FF8A5B"],
];

/* What the app needs. `now`: the app has something there today, which `today` describes.
   `p`: the priority. `size` (art) or `length` (audio): what to make. */
const ART = [
  ["Brand", [
    { id: "A-01", name: "App icon", now: true, p: 1, size: "64×64, plus a hand-tuned 16×16",
      where: "Window and taskbar, installer, phone home screen, store listings",
      today: "Three bars rising left to right on a Midnight tile edged in gold, the tallest bar gold." },
    { id: "A-02", name: "Store and download page graphics", p: 3, size: "256×125 (shown 4×) and 315×250 (shown 2×)",
      where: "Play Store feature graphic, itch.io cover, this site", today: "Screenshots only." },
  ]],
  ["Coins and prizes", [
    { id: "A-03", name: "Coin", now: true, p: 1, size: "32×32",
      where: "The title bar, rewards, the Coffers; bursts out on every completion",
      today: "A pixel-art coin, flipped in code to turn over." },
    { id: "A-04", name: "Prize box", p: 2, size: "64×64, closed and open", where: "Prizes, when a prize box opens", today: "No picture." },
  ]],
  ["Stats and categories", [
    { id: "A-05", name: "Strength emblem", now: true, p: 1, size: "24×24", where: "Task cards, the Character panel", today: "A dumbbell, drawn in code in one colour." },
    { id: "A-06", name: "Dexterity emblem", now: true, p: 1, size: "24×24", where: "Task cards, the Character panel", today: "A hammer, drawn in code in one colour." },
    { id: "A-07", name: "Constitution emblem", now: true, p: 1, size: "24×24", where: "Task cards, the Character panel", today: "A heart, drawn in code in one colour." },
    { id: "A-08", name: "Intelligence emblem", now: true, p: 1, size: "24×24", where: "Task cards, the Character panel", today: "An open book, drawn in code in one colour." },
    { id: "A-09", name: "Wisdom emblem", now: true, p: 1, size: "24×24", where: "Task cards, the Character panel", today: "A sparkle, drawn in code in one colour." },
    { id: "A-10", name: "Charisma emblem", now: true, p: 1, size: "24×24", where: "Task cards, the Character panel", today: "Two people, drawn in code in one colour." },
    { id: "A-11", name: "Category icons (20)", now: true, p: 2, size: "24×24 each", where: "The corner of each task card",
      today: "Emoji, for: Self-care, Health, Housework, Cooking, Garden, Pets, Work, Freelance, Learning, Coding, Creative, Social, Money, Admin, Mindfulness, Hobbies, Community, Adventure, Maintenance, Other." },
  ]],
  ["Navigation and panels", [
    { id: "A-12", name: "Phone tab icons (6)", now: true, p: 2, size: "24×24, an outline and a filled one each",
      where: "The phone's bottom bar: Square, Calendar, Coffers, Quests, Games, Records", today: "Standard Material icons." },
    { id: "A-13", name: "Panel emblems (8)", p: 2, size: "24×24 each",
      where: "The banner of each Town Square panel: Bounty Board, Character, Coffers, Calendar, Journal, Notes, Quest Board, Side Quests", today: "Titles only." },
    { id: "A-14", name: "Title bar buttons (4)", p: 3, size: "24×24 each", where: "The desktop's title bar: Records, Unlock, Settings, Mini view", today: "Symbols from the font." },
    { id: "A-15", name: "Sound pack emblems (4)", p: 3, size: "32×32 each", where: "Settings: Tavern, Arcane, Forge, Chiptune", today: "Names only." },
    { id: "A-16", name: "Empty page pictures (4)", p: 3, size: "128×96 each", where: "An empty Bounty Board, Journal, Notes or Quest Board", today: "A line of text." },
  ]],
  ["Side Quests (the games)", [
    { id: "A-17", name: "Magical Locks icon", now: true, p: 2, size: "64×64", where: "The Side Quests list", today: "A pixel-art lock." },
    { id: "A-18", name: "The Forge icon", p: 2, size: "64×64", where: "The Side Quests list (a brick breaker: forge blades with the ball)", today: "No picture." },
    { id: "A-19", name: "Greenhouse icon", p: 2, size: "64×64", where: "The Side Quests list (pot, water and feed plants)", today: "No picture." },
    { id: "A-20", name: "Expeditions icon", p: 2, size: "64×64", where: "The Side Quests list (lead a party into the wilderness)", today: "No picture." },
    { id: "A-21", name: "Dungeon Delve icon", p: 2, size: "64×64", where: "The Side Quests list (a dungeon on a pinball table)", today: "No picture." },
    { id: "A-22", name: "Arcane Supplies icon", p: 2, size: "64×64", where: "The Side Quests list (keep a magic shop for a week)", today: "No picture." },
    { id: "A-23", name: "Art inside the games", p: 3, size: "Its own brief, per game",
      where: "Each game, and its prizes", today: "Drawn in code. Each game is in its own repository." },
  ]],
];

const AUDIO = [
  ["Finishing a task", [
    { id: "S-01", name: "Charge", now: true, p: 1, length: "5 versions: 0.20, 0.28, 0.35, 0.43 and 0.50 s, exactly",
      where: "While a task is held to complete it (longer for rarer tasks)", today: "A rising sweep." },
    { id: "S-02", name: "Snap", now: true, p: 1, length: "Under 0.1 s", where: "The moment the hold fills", today: "A short click with a low thump." },
    { id: "S-03", name: "Completion chime", now: true, p: 1, length: "About 0.5 s; 5 versions, each a step higher",
      where: "Every completed task, climbing a step for each task done in a row", today: "A bell chord on a pentatonic scale." },
    { id: "S-04", name: "Coin", now: true, p: 1, length: "About 0.15 s; 5 pitches",
      where: "Once for each coin in the burst: up to 8, twice as many on a critical", today: "A high metallic clink." },
    { id: "S-05", name: "XP ticks", now: true, p: 2, length: "About 0.05 s", where: "While the XP counts up", today: "Soft ticks." },
    { id: "S-06", name: "Uncommon ending", now: true, p: 1, length: "About 0.4 s", where: "After the chime, for an Uncommon task", today: "A shimmer." },
    { id: "S-07", name: "Rare ending", now: true, p: 1, length: "About 0.8 s", where: "After the chime, for a Rare task", today: "A rising harp run." },
    { id: "S-08", name: "Epic ending", now: true, p: 1, length: "About 1.2 s", where: "After the chime, for an Epic task", today: "A low boom into the harp run." },
    { id: "S-09", name: "Legendary ending", now: true, p: 1, length: "About 1.8 s", where: "After the chime, for a Legendary task", today: "A fanfare." },
    { id: "S-10", name: "Critical", now: true, p: 2, length: "About 0.4 s", where: "On top of a critical completion", today: "A bright sting." },
    { id: "S-11", name: "First of the day", now: true, p: 2, length: "About 0.6 s", where: "Before the day's first completion", today: "Two warm notes." },
  ]],
  ["Other moments", [
    { id: "S-12", name: "Level up", now: true, p: 1, length: "About 2 s", where: "When the character levels up", today: "Made in code." },
    { id: "S-13", name: "Board cleared", now: true, p: 2, length: "About 2 s", where: "When every task on today's board is done", today: "A falling cascade into a chord, with coins." },
    { id: "S-14", name: "Quest milestone", now: true, p: 2, length: "About 1 s", where: "When a quest reaches a milestone", today: "A short brass call." },
    { id: "S-15", name: "Quest complete", now: true, p: 2, length: "About 2.5 s", where: "When a whole quest is done", today: "The fanfare and a shower of coins." },
    { id: "S-16", name: "Prize box", now: true, p: 2, length: "About 1.5 s", where: "When a prize box opens", today: "A swell, a pop, the chime and a harp run." },
    { id: "S-17", name: "Dice", now: true, p: 3, length: "About 0.6 s", where: "When the day's challenges are dealt again", today: "Dice rattling." },
    { id: "S-18", name: "Undo", now: true, p: 2, length: "About 0.3 s", where: "When a completion is undone", today: "Made in code." },
    { id: "S-19", name: "Refused", now: true, p: 2, length: "About 0.3 s", where: "When something can't be done", today: "A dull wooden thunk." },
    { id: "S-20", name: "Buttons and tabs", p: 3, length: "Under 0.08 s", where: "Pressing buttons, changing tabs, opening panels", today: "Silent." },
    { id: "S-21", name: "Sound packs", now: true, p: 3, length: "As each effect",
      where: "Settings: Arcane (won at level 5), Forge (level 10), Chiptune (level 15)",
      today: "Every effect reshaped in code: Arcane an octave up with echoes, Forge lower on an anvil, Chiptune like an old console." },
  ]],
  ["Music", [
    { id: "S-22", name: "Town theme", now: true, p: 1, length: "2 to 3 min, looping",
      where: "Behind the Town Square, quietly", today: "“Town Theme” by cynicmusic.com, someone else's track." },
    { id: "S-23", name: "A second track", p: 3, length: "2 to 3 min, looping", where: "Another choice behind the Town Square", today: "None." },
    { id: "S-24", name: "Music in the games", p: 3, length: "1 to 2 min, looping, per game", where: "Each Side Quest", today: "None." },
  ]],
];

let published = blank();
let answers = blank();
let editing = false;

function blank() {
  return { comments: {}, items: {}, extra: { art: [], audio: [] } };
}

/* Return `data` in the answers' shape, keeping only strings, so a damaged file can't break the page. */
function tidy(data) {
  const out = blank();
  if (!data || typeof data !== "object") return out;
  const strings = (obj) => {
    const kept = {};
    if (obj && typeof obj === "object") {
      for (const [key, value] of Object.entries(obj)) if (typeof value === "string") kept[key] = value;
    }
    return kept;
  };
  out.comments = strings(data.comments);
  if (data.items && typeof data.items === "object") {
    for (const [id, item] of Object.entries(data.items)) out.items[id] = strings(item);
  }
  for (const list of ["art", "audio"]) {
    const extra = data.extra && Array.isArray(data.extra[list]) ? data.extra[list] : [];
    out.extra[list] = extra.map(strings).filter((item) => /^[AS]-\d+$/.test(item.id || ""));
  }
  return out;
}

function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (key === "class") node.className = value;
    else if (key === "text") node.textContent = value;
    else node.setAttribute(key, value);
  }
  for (const child of children) if (child) node.append(child);
  return node;
}

function changed() {
  localStorage.setItem(STORE, JSON.stringify(answers));
  showState();
}

function showState() {
  const local = localStorage.getItem(STORE) !== null;
  document.getElementById("state").textContent = editing
    ? "Filling in: changes are kept in this browser. Save the answers file to publish them."
    : local ? "Showing your edits from this browser, not yet published." : "";
}

/* A field: an input while filling in, else its answer as text (or nothing, if `quiet` and empty). */
function field(spec, values, quiet = false) {
  const value = values[spec.key] || "";
  if (!editing && quiet && !value) return null;
  const wrap = el("label", { class: "field" + (spec.wide ? " wide" : "") }, el("span", { text: spec.label }));
  if (!editing) {
    wrap.append(el("p", { class: "answer" + (value ? "" : " empty"), text: value || "To be decided" }));
    return wrap;
  }
  let input;
  if (spec.choices) {
    input = el("select");
    for (const choice of spec.choices) {
      const option = el("option", { value: choice, text: choice || "Choose…" });
      if (choice === value) option.selected = true;
      input.append(option);
    }
  } else {
    input = el(spec.long ? "textarea" : "input");
    input.value = value;
  }
  input.addEventListener(spec.choices ? "change" : "input", () => {
    values[spec.key] = input.value;
    changed();
    if (spec.key === "status") markDropped();
  });
  wrap.append(input);
  return wrap;
}

function itemValues(id) {
  return answers.items[id] || [...answers.extra.art, ...answers.extra.audio].find((item) => item.id === id) || {};
}

function markDropped() {
  document.querySelectorAll(".item").forEach((node) => {
    node.classList.toggle("dropped", itemValues(node.dataset.id).status === "Not needed");
  });
}

function fact(label, value) {
  return [el("dt", { text: label }), el("dd", { text: value || "To be decided" })];
}

function card(item, list, mine) {
  const values = mine ? item : (answers.items[item.id] ||= {});
  const tags = mine ? [el("span", { class: "tag mine", text: "Added" })]
    : [el("span", { class: "tag " + (item.now ? "now" : "idea"), text: item.now ? "In the app" : "New" }),
      el("span", { class: `tag p${item.p}`, text: `P${item.p}` })];
  const node = el("article", { class: "item", "data-id": item.id },
    el("header", {}, el("span", { class: "id", text: item.id }),
      el("h4", { text: (mine ? values.name : item.name) || "New item" }), ...tags));
  if (mine && editing) {
    node.append(el("div", { class: "fields" },
      field({ key: "name", label: "Name", wide: true }, values),
      field({ key: "where", label: "Where it appears", wide: true }, values)));
  } else if (mine) {
    node.append(el("dl", { class: "facts" }, ...fact("Where it appears", values.where)));
  } else {
    const format = list === "art" ? "PNG" : item.id === "S-22" || item.id === "S-23" || item.id === "S-24" ? "MP3" : "WAV";
    node.append(el("dl", { class: "facts" },
      ...fact("Where it appears", item.where),
      ...fact("Now", item.today),
      ...fact(list === "art" ? "Size" : "Length", list === "art" ? item.size : item.length),
      ...fact("Format", format)));
  }
  node.append(el("div", { class: "fields" }, ...ITEM_FIELDS.map((spec) => field(spec, values))));
  if (mine && editing) {
    const remove = el("button", { type: "button", class: "button secondary small-button remove", text: "Remove" });
    remove.addEventListener("click", () => {
      answers.extra[list] = answers.extra[list].filter((other) => other !== item);
      changed();
      render();
    });
    node.append(remove);
  }
  if (values.status === "Not needed") node.classList.add("dropped");
  return node;
}

function list(name, groups) {
  const container = document.querySelector(`[data-list="${name}"]`);
  const parts = [];
  for (const [title, items] of groups) {
    parts.push(el("h3", { class: "group-title", text: title }),
      el("div", { class: "grid" }, ...items.map((item) => card(item, name, false))));
  }
  const mine = answers.extra[name];
  if (mine.length) {
    parts.push(el("h3", { class: "group-title", text: "Added" }),
      el("div", { class: "grid" }, ...mine.map((item) => card(item, name, true))));
  }
  container.replaceChildren(...parts);
  document.querySelector(`[data-add="${name}"]`).hidden = !editing;
}

function nextId(name) {
  const prefix = name === "art" ? "A" : "S";
  const all = [...(name === "art" ? ART : AUDIO).flatMap(([, items]) => items), ...answers.extra[name]];
  const top = Math.max(...all.map((item) => Number(item.id.slice(2))));
  return `${prefix}-${String(top + 1).padStart(2, "0")}`;
}

/* The comment under each panel: shown when there is one, editable while filling in. */
function comments() {
  document.querySelectorAll("[data-comments]").forEach((holder) => {
    const key = holder.dataset.comments;
    const values = { comment: answers.comments[key] || "" };
    const proxy = new Proxy(values, {
      set(target, prop, value) { target[prop] = value; answers.comments[key] = value; return true; },
    });
    const node = field(COMMENT, proxy, true);
    holder.replaceChildren(...(node ? [node] : []));
  });
}

function render() {
  comments();
  list("art", ART);
  list("audio", AUDIO);
  for (const id of ["save", "clear", "load-label"]) document.getElementById(id).hidden = !editing;
  document.getElementById("edit").textContent = editing ? "Done" : "Fill in";
  showState();
}

function swatches() {
  document.getElementById("swatches").replaceChildren(...SWATCHES.map(([name, hex]) =>
    el("div", { class: "swatch" }, el("i", { style: `background:${hex}` }),
      el("div", {}, el("b", { text: name }), el("span", { text: hex })))));
}

function wire() {
  document.getElementById("edit").addEventListener("click", () => {
    editing = !editing;
    render();
  });
  for (const name of ["art", "audio"]) {
    document.querySelector(`[data-add="${name}"]`).addEventListener("click", () => {
      answers.extra[name].push({ id: nextId(name), name: "", where: "" });
      changed();
      render();
      const cards = document.querySelectorAll(`[data-list="${name}"] .item`);
      cards[cards.length - 1].querySelector("input, textarea")?.focus();
    });
  }
  document.getElementById("save").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(answers, null, 2) + "\n"], { type: "application/json" });
    const link = el("a", { href: URL.createObjectURL(blob), download: "brief.json" });
    link.click();
    URL.revokeObjectURL(link.href);
  });
  document.getElementById("load").addEventListener("change", async (event) => {
    const file = event.target.files[0];
    if (!file || file.size > 1_000_000) return;
    try {
      answers = tidy(JSON.parse(await file.text()));
      changed();
      render();
    } catch {
      document.getElementById("state").textContent = "That file isn't an answers file.";
    }
    event.target.value = "";
  });
  document.getElementById("clear").addEventListener("click", () => {
    if (!confirm("Forget the edits kept in this browser and show the published answers?")) return;
    localStorage.removeItem(STORE);
    answers = tidy(published);
    render();
  });
}

async function start() {
  try {
    const response = await fetch("brief.json", { cache: "no-cache" });
    if (response.ok) published = tidy(await response.json());
  } catch { /* No published answers yet, or opened from a file: start blank. */ }
  let local = null;
  try { local = JSON.parse(localStorage.getItem(STORE)); } catch { local = null; }
  answers = tidy(local || published);
  swatches();
  wire();
  render();
}

start();
