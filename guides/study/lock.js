/* Opens guide.bin with the code typed, in this browser: nothing is sent anywhere, and a
   wrong code decrypts nothing. The code, and the key made from it, are kept on this device
   so it isn't asked for again. Made by alloworld-guides' tools/guides.py; edit it there. */
"use strict";
(() => {
  const KEPT = "guide-study";
  const $ = (id) => document.getElementById(id);
  const normalise = (code) => code.replace(/\s+/g, "").replace(/-/g, "").toUpperCase();
  /* The guide is tens of megabytes, and is opened again for every page, so this has to be quick. */
  const bytes = (text) => {
    if (Uint8Array.fromBase64) return Uint8Array.fromBase64(text);
    const raw = atob(text), out = new Uint8Array(raw.length);
    for (let at = 0; at < raw.length; at++) out[at] = raw.charCodeAt(at);
    return out;
  };
  const text64 = (raw) => btoa(String.fromCharCode(...new Uint8Array(raw)));
  const read = () => { try { return JSON.parse(localStorage.getItem(KEPT)); } catch { return null; } };
  const keep = (value) => { try { localStorage.setItem(KEPT, JSON.stringify(value)); } catch { /* asks again next time */ } };
  const forget = () => { try { localStorage.removeItem(KEPT); } catch { /* nothing kept */ } };

  /* The first visit waits a moment for sw.js, so the guide is downloaded once and kept. */
  const ready = () => {
    const worker = navigator.serviceWorker;
    if (!worker || worker.controller) return Promise.resolve();
    return new Promise((done) => { worker.addEventListener("controllerchange", done, { once: true }); setTimeout(done, 3000); });
  };

  async function open(kept) {
    await settled;
    const response = await fetch("guide.bin").catch(() => null);
    if (!response || !response.ok) throw new Error("missing");
    const sealed = await response.json();
    const salt = sealed.kdf.salt;
    let raw = kept.salt === salt && kept.key ? bytes(kept.key) : null;
    if (!raw) {
      const material = await crypto.subtle.importKey("raw", new TextEncoder().encode(normalise(kept.code)), "PBKDF2", false, ["deriveBits"]);
      raw = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: sealed.kdf.hash, iterations: sealed.kdf.iterations, salt: bytes(salt) }, material, 256);
    }
    const key = await crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["decrypt"]);
    let plain;
    try {
      plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: bytes(sealed.cipher.iv) }, key, bytes(sealed.data));
    } catch { throw new Error("wrong"); }
    keep({ code: kept.code, salt, key: text64(raw) });
    return JSON.parse(new TextDecoder().decode(plain));
  }

  /* The page takes this one's place. Moving between pages loads this one again, so each
     page's script always starts fresh. */
  function show(guide) {
    const asked = new URLSearchParams(location.search).get("page");
    document.open();
    document.write(Object.hasOwn(guide.pages, asked) ? guide.pages[asked] : guide.pages[guide.first]);
    document.close();
    $("guide-forget").addEventListener("click", () => {
      if (!confirm("Forget the code on this device? Your progress stays, but you'll need the code to open this again.")) return;
      forget();
      location.replace("./");
    });
    if (navigator.storage?.persist) navigator.storage.persist().catch(() => {});
  }

  async function attempt(kept, typed) {
    $("open").disabled = true;
    $("state").textContent = "Opening…";
    try {
      const guide = await open(kept);
      show(guide);
    } catch (error) {
      if (!$("state")) throw error;
      $("open").disabled = false;
      if (error.message === "wrong") {
        if (!typed) forget();
        $("state").textContent = typed ? "That code doesn't open this. Check it and try again." : "The code has changed. Enter the new one.";
      } else $("state").textContent = "This couldn't be loaded. Check your connection and try again.";
    }
  }

  if (!window.crypto?.subtle) { $("state").textContent = "This browser can't open it. Use an up-to-date browser and the https address."; return; }
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
  const settled = ready();
  const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  $("ios").hidden = !apple || navigator.standalone === true;
  $("unlock").addEventListener("submit", (event) => { event.preventDefault(); attempt({ code: $("code").value }, true); });
  const kept = read();
  if (kept?.code) attempt(kept, false);
  else settled.then(() => navigator.serviceWorker?.controller && fetch("guide.bin").catch(() => {})); // downloads while the code is typed
})();
