// Plop's goo moves for as long as the page is open, so it can be stopped: a button in the first
// slimy panel's banner holds it still, and lets it go again. styles.css keeps the goo still
// without this script, and when the computer asks for less motion (then there's no button).

(function () {
  "use strict";

  const banner = document.querySelector(".slime .banner");
  if (!banner || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const root = document.documentElement;
  const button = document.createElement("button");
  button.type = "button";
  button.className = "goo-button";
  button.textContent = "Stop the goo";
  button.addEventListener("click", () => {
    const still = root.classList.toggle("goo-still");
    button.textContent = still ? "Let it ooze" : "Stop the goo";
  });
  banner.querySelector("h2, h3").after(button);
})();
