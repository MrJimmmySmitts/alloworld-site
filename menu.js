// The main menu: groups that open by a press or by pointing, and the Menu button on narrow
// windows. Tab never opens a group by itself; Enter or Space does, and Esc closes it and goes
// back to its button. tools/menu.py copies this file into the two pages that work offline.

(function () {
  "use strict";

  const top = document.querySelector(".top");
  const button = top.querySelector(".menu-button");
  const main = document.getElementById("main-menu");
  const groups = [...main.querySelectorAll("li")].filter((item) => item.querySelector("ul"));
  const narrow = matchMedia("(max-width: 1039px)");
  const LINGER = 300; // a pointer may stray off a group this long, in ms

  // A saved copy of an offline page has no site beside it: its links go to the real one.
  if (location.protocol === "file:" && top.dataset.address) {
    top.querySelectorAll("a").forEach((link) => {
      link.href = new URL(link.getAttribute("href"), top.dataset.address).href;
    });
  }

  function set(group, open) {
    group.classList.toggle("open", open);
    group.querySelector("button").setAttribute("aria-expanded", String(open));
    if (!open) delete group.dataset.pointed;
  }

  function closeAll(but) {
    groups.forEach((group) => { if (group !== but) set(group, false); });
  }

  function setMain(open) {
    main.classList.toggle("open", open);
    button.setAttribute("aria-expanded", String(open));
    if (!open) closeAll();
  }

  button.addEventListener("click", () => setMain(!main.classList.contains("open")));

  groups.forEach((group) => {
    let leaving = 0;
    group.querySelector("button").addEventListener("click", () => {
      // A press on a group the pointer has just opened keeps it open.
      const keep = "pointed" in group.dataset;
      delete group.dataset.pointed;
      closeAll(group);
      set(group, keep || !group.classList.contains("open"));
    });
    group.addEventListener("pointerenter", (event) => {
      clearTimeout(leaving);
      if (event.pointerType !== "mouse" || narrow.matches || group.classList.contains("open")) return;
      closeAll(group);
      set(group, true);
      group.dataset.pointed = "";
    });
    group.addEventListener("pointerleave", (event) => {
      if (event.pointerType !== "mouse" || narrow.matches) return;
      leaving = setTimeout(() => {
        if (!group.contains(document.activeElement)) set(group, false);
      }, LINGER);
    });
    group.addEventListener("focusout", (event) => {
      if (!narrow.matches && event.relatedTarget && !group.contains(event.relatedTarget)) set(group, false);
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    const open = groups.find((group) => group.classList.contains("open"));
    if (open) {
      const inside = open.contains(document.activeElement);
      set(open, false);
      if (inside) open.querySelector("button").focus();
    } else if (main.classList.contains("open")) {
      const inside = main.contains(document.activeElement);
      setMain(false);
      if (inside) button.focus();
    }
  });

  document.addEventListener("click", (event) => {
    if (!top.contains(event.target)) closeAll();
  });

  // A link to a part of this same page leaves the menu open over it: close it.
  main.addEventListener("click", (event) => { if (event.target.closest("a")) setMain(false); });
  narrow.addEventListener("change", () => setMain(false));
})();
