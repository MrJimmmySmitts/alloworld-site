// Softlock Sorcerer's panel, which doesn't want you here either: its button answers back
// a little more each time it's pressed, then gives in.

(function () {
  "use strict";

  const REPLIES = [
    "No.",
    "Still no.",
    "Stop that.",
    "The Sorcerer is busy. Forever.",
    "You're still here?",
    "...Fine. It's coming soon. Happy now?",
  ];

  document.querySelectorAll("[data-sorcerer]").forEach((button) => {
    const said = document.getElementById(button.getAttribute("aria-controls"));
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
        button.textContent = "Locked";
      }
    });
  });
})();
