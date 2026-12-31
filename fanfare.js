// A little Bounty Board to try Number Go Up's fanfare on the site: press and hold a task
// until its ring fills, and it pays out the way the app does. The XP, coin, hold times,
// combo, critical and pop-up words are the app's own (numbergoup/domain/rarity.py,
// games/coin.py, wording/moments.py); the run of tasks is scripted so every kind of
// moment shows once. Nothing is saved or sent anywhere.
//
// Markup: <div class="fanfare-demo" data-fanfare></div>. Motion follows the visitor's
// "reduce motion" setting: then nothing moves, and the end of each effect shows at once.

(function () {
  "use strict";

  const RARITY = {
    common: { label: "Common", hold: 200 },
    uncommon: { label: "Uncommon", hold: 280 },
    rare: { label: "Rare", hold: 350 },
    epic: { label: "Epic", hold: 430 },
  };

  // The run: a streak bonus first, then a combo, a critical, and an Epic task that
  // levels the character up and clears the board.
  const TASKS = [
    { title: "Drink two litres of water", rarity: "common", stat: "CON", xp: 12, coin: 2,
      streak: 7, bonus: 20 },
    { title: "Stretch for ten minutes", rarity: "uncommon", stat: "DEX", xp: 25, coin: 3 },
    { title: "Go for a run", rarity: "rare", stat: "STR", xp: 60, coin: 12, critical: true },
    { title: "Clear out the garage", rarity: "epic", stat: "STR", xp: 150, coin: 15 },
  ];

  const START = { level: 2, xp: 300, need: 400 };
  const NEXT_NEED = 560;
  const COMBO_SHOWN = 3;
  const COMBO_WINDOW_MS = 3 * 60 * 1000;
  const still = matchMedia("(prefers-reduced-motion: reduce)");

  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function coinChip(amount) {
    const chip = el("span", "chip coin-chip");
    chip.append(el("span", "coin"), document.createTextNode(String(amount)));
    return chip;
  }

  function build(root) {
    root.replaceChildren();
    const state = { ...START, coin: 0, done: 0, combo: 0, last: 0 };

    const head = el("div", "demo-head");
    const orb = el("div", "demo-level");
    const levelNumber = el("strong", "", String(state.level));
    orb.append(el("span", "", "LV"), levelNumber);
    const who = el("div", "demo-who");
    const name = el("div", "demo-name");
    name.append(el("span", "", "Adventurer"), el("span", "demo-rank", "Novice"));
    const bar = el("div", "demo-bar");
    const fill = el("span");
    bar.append(fill);
    bar.setAttribute("role", "progressbar");
    bar.setAttribute("aria-label", "XP towards the next level");
    const xpText = el("span", "demo-xp");
    who.append(name, bar, xpText);
    const purse = el("div", "demo-purse");
    const coinCount = el("span", "", "0");
    purse.append(el("span", "coin"), coinCount);
    purse.setAttribute("aria-label", "Coin");
    head.append(orb, who, purse);

    const list = el("div", "demo-tasks");
    const toast = el("div", "demo-toast");
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    const again = el("button", "button secondary demo-again", "Try it again");
    again.type = "button";
    again.hidden = true;
    again.addEventListener("click", () => build(root));

    root.append(head, list, toast, again);

    function showXp() {
      fill.style.width = `${Math.min(100, (state.xp / state.need) * 100)}%`;
      xpText.textContent = `${state.xp} / ${state.need} XP`;
      bar.setAttribute("aria-valuenow", String(state.xp));
      bar.setAttribute("aria-valuemax", String(state.need));
    }
    showXp();

    TASKS.forEach((task) => list.append(card(task)));

    function card(task) {
      const item = el("button", `demo-task rarity-${task.rarity}`);
      item.type = "button";
      item.setAttribute(
        "aria-label",
        `${task.title}, ${RARITY[task.rarity].label}. Press and hold to complete it.`,
      );
      const text = el("span", "demo-text");
      const rarity = el("span", "demo-rarity", RARITY[task.rarity].label);
      if (task.streak) rarity.append(el("span", "demo-tier", `▲${task.streak} +${task.bonus}%`));
      const chips = el("span", "demo-chips");
      chips.append(el("span", "chip xp-chip", `+${task.xp} XP`), coinChip(task.critical ? task.coin / 2 : task.coin));
      text.append(rarity, el("span", "demo-title", task.title), chips);
      const ring = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      ring.setAttribute("viewBox", "0 0 24 24");
      ring.setAttribute("class", "demo-ring");
      ring.setAttribute("aria-hidden", "true");
      ring.innerHTML =
        '<circle class="track" cx="12" cy="12" r="9"/>' +
        '<circle class="charge" cx="12" cy="12" r="9" pathLength="100"/>' +
        '<path class="tick" d="M7.5 12.5l3 3 6-6.5" pathLength="100"/>';
      item.append(el("span", "demo-stat", task.stat), text, ring);

      let timer = 0;
      const start = (event) => {
        if (item.classList.contains("done") || timer) return;
        if (event.type === "keydown") {
          if (event.key !== " " && event.key !== "Enter") return;
          event.preventDefault();
          if (event.repeat) return;
        }
        const hold = RARITY[task.rarity].hold * 2; // a little longer than the app: easier to see
        item.style.setProperty("--hold", `${hold}ms`);
        item.classList.add("charging");
        timer = setTimeout(() => { timer = 0; complete(item, task); }, still.matches ? 0 : hold);
      };
      const stop = () => {
        if (!timer) return;
        clearTimeout(timer);
        timer = 0;
        item.classList.remove("charging");
        say(["HOLD ON"], ["Keep holding until the ring fills to complete it."], "", 1800);
      };
      item.addEventListener("pointerdown", (event) => {
        try { item.setPointerCapture(event.pointerId); } catch { /* a pointer that's gone */ }
        start(event);
      });
      item.addEventListener("pointerup", stop);
      item.addEventListener("pointercancel", stop);
      item.addEventListener("keydown", start);
      item.addEventListener("keyup", (event) => { if (event.key === " " || event.key === "Enter") { event.preventDefault(); stop(); } });
      // A screen reader or a voice presses without holding: that counts as done.
      item.addEventListener("click", (event) => { if (!event.detail && !timer && !item.classList.contains("done")) complete(item, task); });
      item.addEventListener("contextmenu", (event) => event.preventDefault());
      return item;
    }

    function complete(item, task) {
      item.classList.remove("charging");
      item.classList.add("done");
      item.setAttribute("aria-label", `${task.title}: done.`);
      const now = performance.now();
      state.combo = state.last && now - state.last < COMBO_WINDOW_MS ? state.combo + 1 : 1;
      state.last = now;
      state.done += 1;
      state.coin += task.coin;
      coinCount.textContent = String(state.coin);

      state.xp += task.xp;
      let levelUp = 0;
      if (state.xp >= state.need) {
        state.xp -= state.need;
        state.level += 1;
        state.need = NEXT_NEED;
        levelUp = state.level;
        levelNumber.textContent = String(state.level);
        name.lastChild.textContent = "Apprentice";
        orb.classList.add("up");
      }
      showXp();

      const chips = [[`+${task.xp} XP`, "xp-chip"], [`+${task.coin}${task.critical ? "  ×2" : ""}`, "coin-chip"]];
      if (state.combo >= COMBO_SHOWN) chips.push([`combo ×${state.combo}`, "soft-chip"]);
      if (state.done === 1) chips.push(["first of the day", "soft-chip"]);
      if (task.bonus) chips.push([`streak +${task.bonus}%`, "streak-chip"]);
      float(item, chips);

      const cleared = state.done === TASKS.length;
      const big = levelUp || task.critical || task.rarity === "epic" || cleared;
      burst(item, cleared ? 24 : big ? 12 : 6);

      const headings = [];
      const lines = [];
      if (levelUp) { headings.push("LEVEL UP"); lines.push(`You are now level ${levelUp}  ·  Apprentice`); }
      if (cleared) {
        headings.push("BOARD CLEARED");
        lines.push("Every task on the board is done. The tavern raises a mug.");
      }
      if (task.critical) { headings.push("CRITICAL"); lines.push(`Double coin: ${task.coin}`); }
      if (task.rarity === "epic") { headings.unshift("EPIC"); lines.unshift(task.title); }
      if (task.streak) { headings.push("STREAK"); lines.push(`${task.title}: ${task.streak} days in a row`); }
      if (headings.length) say(headings, lines, task.rarity === "epic" ? "epic" : "", cleared ? 6000 : 3200);
      if (cleared) again.hidden = false;
    }

    function float(item, chips) {
      const row = el("div", "demo-float");
      row.setAttribute("aria-hidden", "true");
      for (const [text, cls] of chips) {
        row.append(cls === "coin-chip" ? coinChip(text) : el("span", `chip ${cls}`, text));
      }
      item.append(row);
      setTimeout(() => row.remove(), 1000);
    }

    function burst(item, count) {
      if (still.matches) return;
      const spray = el("div", "demo-burst");
      spray.setAttribute("aria-hidden", "true");
      for (let i = 0; i < count; i += 1) {
        const coin = el("span", "coin");
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.6;
        const reach = 40 + Math.random() * (count > 12 ? 90 : 50);
        coin.style.setProperty("--dx", `${Math.cos(angle) * reach}px`);
        coin.style.setProperty("--dy", `${Math.sin(angle) * reach - 30}px`);
        coin.style.animationDelay = `${Math.random() * 120}ms`;
        spray.append(coin);
      }
      item.append(spray);
      setTimeout(() => spray.remove(), 1200);
    }

    let hide = 0;
    function say(headings, lines, kind, ms) {
      clearTimeout(hide);
      toast.className = `demo-toast shown ${kind}`;
      toast.replaceChildren(el("strong", "", headings.join("  ·  ")));
      for (const line of lines) toast.append(el("span", "", line));
      if (ms) hide = setTimeout(() => toast.classList.remove("shown"), ms);
    }
  }

  document.querySelectorAll("[data-fanfare]").forEach(build);
})();
