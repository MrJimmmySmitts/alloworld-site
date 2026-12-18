// Softlock Sorcerer's panel, which doesn't want you here either: its button answers back
// a little more each time it's pressed, and only on the seventh press gives in and shows
// the downloads (the element its aria-controls names after the reply's).

(function () {
  "use strict";

  const REPLIES = [
    "No.",
    "Still no.",
    "Stop that.",
    "The Sorcerer is busy. Forever.",
    "You're still here?",
    "This is your last warning.",
    "...Fine. Take it. Happy now?",
  ];

  document.querySelectorAll("[data-sorcerer]").forEach((button) => {
    const [saidId, prizeId] = (button.getAttribute("aria-controls") || "").split(/\s+/);
    const said = document.getElementById(saidId);
    const prize = prizeId ? document.getElementById(prizeId) : null;
    let times = 0;
    button.addEventListener("click", () => {
      const reply = REPLIES[Math.min(times, REPLIES.length - 1)];
      times += 1;
      if (said) said.textContent = reply;
      button.classList.remove("shake");
      void button.offsetWidth; // start the shake again
      button.classList.add("shake");
      if (times >= REPLIES.length) {
        button.disabled = true;
        button.textContent = "Unlocked";
        if (prize) prize.hidden = false;
      }
    });
  });
})();
