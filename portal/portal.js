/* The Artists' Guild (the artists' portal): the code typed opens portal.bin, the brief encrypted with it.

   portal.bin is made by alloworld-portal's tools/portal.py (a private repository, where
   the readable brief lives): AES-256-GCM under a key made from the code with
   PBKDF2-HMAC-SHA256. It's decrypted here, in the browser, with Web Crypto; nothing is
   sent anywhere. A wrong code decrypts nothing (the cipher's check fails), so there's no
   list of codes to find: the code is the key. The code is kept for this tab only
   (sessionStorage), so a reload doesn't ask again. */

"use strict";

const KEPT = "alloworld-portal-code";

/* Upper case, no spaces or hyphens: exactly as tools/portal.py makes the key. */
function normalise(code) {
  return code.replace(/\s+/g, "").replace(/-/g, "").toUpperCase();
}

function bytes(base64) {
  return Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
}

async function open(code) {
  const response = await fetch("portal.bin", { cache: "no-cache" });
  if (!response.ok) throw new Error("missing");
  const sealed = await response.json();
  const material = await crypto.subtle.importKey(
    "raw", new TextEncoder().encode(normalise(code)), "PBKDF2", false, ["deriveKey"]);
  const key = await crypto.subtle.deriveKey(
    { name: "PBKDF2", hash: sealed.kdf.hash, iterations: sealed.kdf.iterations,
      salt: bytes(sealed.kdf.salt) },
    material, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
  let plain;
  try {
    plain = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: bytes(sealed.cipher.iv) }, key, bytes(sealed.data));
  } catch {
    throw new Error("wrong");
  }
  return JSON.parse(new TextDecoder().decode(plain));
}

/* Put the brief in the page, then run its script with its answers. */
function show(content) {
  const nav = document.getElementById("portal-nav");
  nav.innerHTML = content.nav;
  nav.hidden = false;
  document.getElementById("portal-toolbar").outerHTML = content.toolbar;
  document.getElementById("main").innerHTML = content.main;
  document.title = "Commission: Number Go Up | The Artists' Guild";
  window.PORTAL_ANSWERS = content.answers;
  const script = document.createElement("script");
  script.textContent = content.script;
  document.body.append(script);
}

async function attempt(code, said) {
  const state = document.getElementById("lock-state");
  const button = document.getElementById("open");
  button.disabled = true;
  state.textContent = "Opening…";
  try {
    const content = await open(code);
    sessionStorage.setItem(KEPT, code);
    show(content);
  } catch (error) {
    sessionStorage.removeItem(KEPT);
    button.disabled = false;
    state.textContent = !said ? "" : error.message === "wrong"
      ? "That code doesn't open the Guild. Check it, or email to ask for one."
      : "The portal couldn't be loaded. Try again in a moment.";
  }
}

document.getElementById("unlock").addEventListener("submit", (event) => {
  event.preventDefault();
  attempt(document.getElementById("code").value, true);
});

const kept = sessionStorage.getItem(KEPT);
if (kept) attempt(kept, false);
