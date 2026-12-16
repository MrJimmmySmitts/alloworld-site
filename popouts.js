// Cards that open a larger look in a pop-out window: a card with data-pop="id" opens
// <dialog id="id">. Its ✕, Esc or a click outside closes it, and focus goes back to the
// card. Without the script the cards are plain cards.

(function () {
  "use strict";

  document.querySelectorAll("[data-pop]").forEach((card) => {
    const dialog = document.getElementById(card.dataset.pop);
    if (!(dialog instanceof HTMLDialogElement)) return;
    const title = card.querySelector("h3");
    const open = document.createElement("button");
    open.type = "button";
    open.className = "card-open";
    open.textContent = "Take a look";
    open.setAttribute("aria-haspopup", "dialog");
    if (title) open.setAttribute("aria-label", `Take a look at ${title.textContent.trim()}`);
    card.classList.add("opens");
    card.append(open);
    open.addEventListener("click", () => dialog.showModal());
  });

  document.querySelectorAll("dialog.pop").forEach((dialog) => {
    dialog.querySelector(".pop-close")?.addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close(); // the backdrop
    });
  });
})();
