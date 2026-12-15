/* The art and audio brief: what the app needs (facts from the app's code), and the answers
   still to be decided (fields).

   Answers come from brief.json beside this page (the published ones), overlaid by edits
   kept in this browser while filling in. "Save answers file" downloads them as brief.json,
   to publish by replacing the file here. Everything is shown with textContent, never as
   HTML, so an answer can't change the page. */

"use strict";

const STORE = "ngu-brief-answers";

const BRIEF_FIELDS = [
  { key: "from", label: "From" },
  { key: "artist", label: "Artist" },
  { key: "deadline", label: "Deadline" },
  { key: "delivery", label: "How files are delivered" },
  { key: "rights", label: "Rights and credit", wide: true, long: true },
  { key: "discussion", label: "Discussion link", hint: "The GitHub Discussion for comments and uploads", wide: true },
];

const LOOK_FIELDS = [
  { key: "mood", label: "Mood, in a few words", wide: true },
  { key: "style", label: "Visual style", long: true },
  { key: "colours", label: "Colours for the art", long: true },
  { key: "sound", label: "Sound and music feel", long: true },
  { key: "references", label: "References", hint: "Links to pictures, games or music to look at or listen to", long: true },
  { key: "avoid", label: "Things to avoid", wide: true, long: true },
];

const FILE_FIELDS = [
  { key: "icons", label: "Icon files" },
  { key: "images", label: "Image files" },
  { key: "effects", label: "Sound effect files" },
  { key: "music", label: "Music files" },
  { key: "naming", label: "Naming", wide: true },
];

const ITEM_FIELDS = [
  { key: "description", label: "Description and mood", wide: true, long: true },
  { key: "size", label: "Size or length" },
  { key: "format", label: "Format" },
  { key: "priority", label: "Priority", choices: ["", "P1 (first)", "P2", "P3 (nice to have)", "Not needed"] },
  { key: "status", label: "Status", choices: ["", "To do", "In progress", "Review", "Done"] },
  { key: "notes", label: "Notes", wide: true, long: true },
];

const NAME_FIELDS = [
  { key: "name", label: "Name", wide: true },
  { key: "where", label: "Where it appears", wide: true },
];

/* The colours on screen today, from numbergoup/palette.py. */
const SWATCHES = [
  ["Window", "#05070D"], ["Panel", "#0B101B"], ["Card", "#111827"], ["Gold highlight", "#E9B949"],
  ["Text", "#EEE8DD"], ["Muted text", "#B3AC9F"],
  ["Common", "#CFC4B4"], ["Uncommon", "#3FDD5C"], ["Rare", "#3D9BFF"], ["Epic", "#B866F5"], ["Legendary", "#FF8C1A"],
  ["Strength", "#F87171"], ["Dexterity", "#FB923C"], ["Constitution", "#F472B6"],
  ["Intelligence", "#60A5FA"], ["Wisdom", "#A78BFA"], ["Charisma", "#2DD4BF"],
  ["Arcane highlight", "#A98BFF"], ["Moonlight highlight", "#8EC5FF"], ["Emerald highlight", "#4FD1A1"], ["Ember highlight", "#FF8A5B"],
];

/* What the app needs. `now` is true for something the app has today; `today` says what that is. */
const ART = [
  ["Brand", [
    { id: "A-01", name: "App icon", now: true, where: "Window and taskbar, installer, phone home screen, store listings",
      today: "Three bars rising left to right on a Midnight tile edged in gold, the tallest bar gold. Drawn by a script at 16 to 1024 px." },
    { id: "A-02", name: "Store and download page graphics", where: "Play Store feature graphic (1024×500), itch.io cover (630×500), this site",
      today: "None: screenshots only." },
    { id: "A-03", name: "Phone splash", where: "The phone, while the app opens", today: "None." },
  ]],
  ["Finishing a task, and rewards", [
    { id: "A-04", name: "Coin", now: true, where: "The title bar, rewards, the Coffers; bursts out on every completion",
      today: "A 32 px pixel-art PNG, shown at 24 px in bursts and flipped in code to turn over." },
    { id: "A-05", name: "Hold ring", now: true, where: "Around a task while it is held to complete it",
      today: "Drawn in code; how long it takes grows with the task's rarity." },
    { id: "A-06", name: "Rarity marks", where: "Task cards: Common, Uncommon, Rare, Epic, Legendary",
      today: "The rarity's name as coloured text." },
    { id: "A-07", name: "Level up", where: "When the character levels up", today: "Text and sound only." },
    { id: "A-08", name: "Critical", where: "When a completion is a critical (double coins)", today: "Text and sound only." },
    { id: "A-09", name: "Prize box", where: "Prizes, when a prize box opens", today: "No picture." },
    { id: "A-10", name: "Quest milestone and quest complete", where: "The Quest Board", today: "Text and sound only." },
    { id: "A-11", name: "Board cleared", where: "When every task on today's board is done", today: "Text and sound only." },
  ]],
  ["Stats and categories", [
    { id: "A-12", name: "Strength emblem", now: true, where: "Task cards, the Character panel", today: "A dumbbell, drawn in code in one colour." },
    { id: "A-13", name: "Dexterity emblem", now: true, where: "Task cards, the Character panel", today: "A hammer, drawn in code in one colour." },
    { id: "A-14", name: "Constitution emblem", now: true, where: "Task cards, the Character panel", today: "A heart, drawn in code in one colour." },
    { id: "A-15", name: "Intelligence emblem", now: true, where: "Task cards, the Character panel", today: "An open book, drawn in code in one colour." },
    { id: "A-16", name: "Wisdom emblem", now: true, where: "Task cards, the Character panel", today: "A sparkle, drawn in code in one colour." },
    { id: "A-17", name: "Charisma emblem", now: true, where: "Task cards, the Character panel", today: "Two people, drawn in code in one colour." },
    { id: "A-18", name: "Category icons (20)", now: true, where: "The corner of each task card",
      today: "Emoji, for: Self-care, Health, Housework, Cooking, Garden, Pets, Work, Freelance, Learning, Coding, Creative, Social, Money, Admin, Mindfulness, Hobbies, Community, Adventure, Maintenance, Other." },
  ]],
  ["Navigation and panels", [
    { id: "A-19", name: "Phone tab icons (6)", now: true, where: "The phone's bottom bar: Square, Calendar, Coffers, Quests, Games, Records",
      today: "Standard Material icons, an outline and a filled one each." },
    { id: "A-20", name: "Panel emblems (8)", where: "The banner of each Town Square panel: Bounty Board, Character, Coffers, Calendar, Journal, Notes, Quest Board, Side Quests",
      today: "Titles only." },
    { id: "A-21", name: "Title bar buttons (4)", where: "The desktop's title bar: Records, Unlock, Settings, Mini view", today: "Symbols from the font." },
    { id: "A-22", name: "Sound pack emblems (4)", where: "Settings: Tavern, Arcane (won at level 5), Forge (level 10), Chiptune (level 15)", today: "Names only." },
    { id: "A-23", name: "Empty pages", where: "An empty Bounty Board, Journal, Notes or Quest Board", today: "A line of text." },
  ]],
  ["Side Quests (the games)", [
    { id: "A-24", name: "Magical Locks icon", now: true, where: "The Side Quests list", today: "A 64 px pixel-art PNG." },
    { id: "A-25", name: "The Forge icon", where: "The Side Quests list (a brick breaker: forge blades with the ball)", today: "No picture." },
    { id: "A-26", name: "Greenhouse icon", where: "The Side Quests list (pot, water and feed plants)", today: "No picture." },
    { id: "A-27", name: "Expeditions icon", where: "The Side Quests list (lead a party into the wilderness)", today: "No picture." },
    { id: "A-28", name: "Dungeon Delve icon", where: "The Side Quests list (a dungeon on a pinball table)", today: "No picture." },
    { id: "A-29", name: "Arcane Supplies icon", where: "The Side Quests list (keep a magic shop for a week)", today: "No picture." },
    { id: "A-30", name: "Art inside the games", where: "Each game, and its prizes (for example The Forge's ball, hammer and metal; Expeditions' party, leader, rations and ground)",
      today: "Drawn in code. Each game is in its own repository." },
  ]],
];

const AUDIO = [
  ["Finishing a task", [
    { id: "S-01", name: "Charge", now: true, where: "While a task is held to complete it",
      today: "A rising sweep, as long as the hold: 0.20, 0.28, 0.35, 0.43 or 0.50 s by rarity." },
    { id: "S-02", name: "Snap", now: true, where: "The moment the hold fills", today: "A short click with a low thump." },
    { id: "S-03", name: "Completion chime", now: true, where: "Every completed task; also the sample in Settings",
      today: "A bell chord in 5 versions, each a step higher up a pentatonic scale as tasks are done in a row." },
    { id: "S-04", name: "Coin", now: true, where: "Once for each coin in the burst: up to 8, twice as many on a critical",
      today: "A high metallic clink, 5 pitches." },
    { id: "S-05", name: "XP ticks", now: true, where: "While the XP counts up", today: "Six soft ticks." },
    { id: "S-06", name: "Uncommon ending", now: true, where: "After the chime, for an Uncommon task", today: "A shimmer." },
    { id: "S-07", name: "Rare ending", now: true, where: "After the chime, for a Rare task", today: "A rising harp run." },
    { id: "S-08", name: "Epic ending", now: true, where: "After the chime, for an Epic task", today: "A low boom into the harp run." },
    { id: "S-09", name: "Legendary ending", now: true, where: "After the chime, for a Legendary task", today: "A fanfare: three short calls and a long one." },
    { id: "S-10", name: "Critical", now: true, where: "On top of a critical completion", today: "A bright sting." },
    { id: "S-11", name: "First of the day", now: true, where: "Before the day's first completion", today: "Two warm notes." },
  ]],
  ["Other moments", [
    { id: "S-12", name: "Level up", now: true, where: "When the character levels up", today: "Made in code." },
    { id: "S-13", name: "Board cleared", now: true, where: "When every task on today's board is done", today: "A falling cascade into a chord, with coins." },
    { id: "S-14", name: "Quest milestone", now: true, where: "When a quest reaches a milestone", today: "A short brass call." },
    { id: "S-15", name: "Quest complete", now: true, where: "When a whole quest is done", today: "The fanfare and a shower of coins." },
    { id: "S-16", name: "Prize box", now: true, where: "When a prize box opens", today: "A swell, a pop, the chime and a harp run." },
    { id: "S-17", name: "Dice", now: true, where: "When the day's challenges are dealt again", today: "Dice rattling." },
    { id: "S-18", name: "Undo", now: true, where: "When a completion is undone", today: "Made in code." },
    { id: "S-19", name: "Refused", now: true, where: "When something can't be done", today: "A dull wooden thunk." },
    { id: "S-20", name: "Buttons and tabs", where: "Pressing buttons, changing tabs, opening panels", today: "Silent." },
    { id: "S-21", name: "Sound packs", now: true, where: "Settings: Arcane (won at level 5), Forge (level 10), Chiptune (level 15)",
      today: "Every effect reshaped in code: Arcane an octave up with echoes, Forge lower on an anvil, Chiptune crushed like an old console." },
  ]],
  ["Music", [
    { id: "S-22", name: "Town theme", now: true, where: "Loops behind the Town Square, quietly (at most 35% of full volume)",
      today: "“Town Theme” by cynicmusic.com, an MP3 by someone else." },
    { id: "S-23", name: "A second track", where: "Another choice behind the Town Square", today: "None." },
    { id: "S-24", name: "Music in the games", where: "Each Side Quest", today: "None." },
  ]],
];

let published = blank();
let answers = blank();
let editing = false;

function blank() {
  return { fields: {}, items: {}, extra: { art: [], audio: [] } };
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
  out.fields = strings(data.fields);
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

/* A field: an input while filling in, else its answer as text. */
function field(spec, values, id) {
  const value = values[spec.key] || "";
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
  if (id) input.dataset.item = id;
  input.addEventListener(spec.choices ? "change" : "input", () => {
    values[spec.key] = input.value;
    changed();
    if (spec.key === "priority" || spec.key === "discussion") renderLater();
  });
  wrap.append(input);
  if (spec.hint) wrap.append(el("span", { class: "hint", text: spec.hint }));
  return wrap;
}

let pending = 0;
function renderLater() {
  clearTimeout(pending);
  pending = setTimeout(() => { if (!editing) render(); else markDropped(); showTalk(); }, 400);
}

function fields(container, specs, values) {
  container.replaceChildren(...specs.map((spec) => field(spec, values)));
}

function card(item, list, mine) {
  const values = mine ? item : (answers.items[item.id] ||= {});
  const tag = mine ? el("span", { class: "tag mine", text: "Added" })
    : el("span", { class: "tag " + (item.now ? "now" : "idea"), text: item.now ? "In the app" : "Suggested" });
  const node = el("article", { class: "item", "data-id": item.id },
    el("header", {}, el("span", { class: "id", text: item.id }),
      el("h4", { text: (mine ? values.name : item.name) || "New item" }), tag));
  if (mine && editing) {
    node.append(el("div", { class: "fields" }, ...NAME_FIELDS.map((spec) => field(spec, values, item.id))));
  } else {
    node.append(el("dl", { class: "facts" },
      el("dt", { text: "Where it appears" }), el("dd", { text: (mine ? values.where : item.where) || "To be decided" }),
      mine ? null : el("dt", { text: "Now" }), mine ? null : el("dd", { text: item.today })));
  }
  node.append(el("div", { class: "fields" }, ...ITEM_FIELDS.map((spec) => field(spec, values, item.id))));
  if (mine && editing) {
    const remove = el("button", { type: "button", class: "button secondary small-button remove", text: "Remove" });
    remove.addEventListener("click", () => {
      answers.extra[list] = answers.extra[list].filter((other) => other !== item);
      changed();
      render();
    });
    node.append(remove);
  }
  if (values.priority === "Not needed") node.classList.add("dropped");
  return node;
}

function markDropped() {
  document.querySelectorAll(".item").forEach((node) => {
    const id = node.dataset.id;
    const values = answers.items[id] || [...answers.extra.art, ...answers.extra.audio].find((item) => item.id === id) || {};
    node.classList.toggle("dropped", values.priority === "Not needed");
  });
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

function showTalk() {
  const link = (answers.fields.discussion || "").trim();
  const holder = document.getElementById("talk-link");
  if (/^https:\/\/github\.com\//.test(link)) {
    holder.className = "";
    holder.replaceChildren(el("a", { class: "button primary", href: link, text: "Open the Discussion" }));
  } else {
    holder.className = "muted";
    holder.textContent = "The Discussion's link will be here.";
  }
}

function render() {
  fields(document.querySelector('[data-group="brief"]'), BRIEF_FIELDS, answers.fields);
  fields(document.querySelector('[data-group="look"]'), LOOK_FIELDS.map((spec) => ({ ...spec, key: "look." + spec.key })), answers.fields);
  fields(document.querySelector('[data-group="files"]'), FILE_FIELDS.map((spec) => ({ ...spec, key: "files." + spec.key })), answers.fields);
  list("art", ART);
  list("audio", AUDIO);
  showTalk();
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
