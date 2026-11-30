(async function () {
  if (window.__msLogosLoaded) return;
  window.__msLogosLoaded = true;

  const REPO = "https://githubusercontent.com";
  const listeners = [];

  // Fake chrome.* extension APIs using localStorage and in-page messaging
  window.chrome = window.chrome || {};
  chrome.storage = {
    local: {
      get(keys, cb) {
        const res = {};
        const list = Array.isArray(keys) ? keys : keys ? [keys] : Object.keys(localStorage).filter(k => k.startsWith("msExt_")).map(k => k.slice(6));
        for (const k of list) {
          try { res[k] = JSON.parse(localStorage.getItem("msExt_" + k)); } catch (e) {}
        }
        if (cb) cb(res);
        return Promise.resolve(res);
      },
      set(items, cb) {
        for (const [k, v] of Object.entries(items)) {
          try { localStorage.setItem("msExt_" + k, JSON.stringify(v)); } catch (e) {}
        }
        if (cb) cb();
        return Promise.resolve();
      },
      remove(keys, cb) {
        for (const k of (Array.isArray(keys) ? keys : [keys])) {
          localStorage.removeItem("msExt_" + k);
        }
        if (cb) cb();
        return Promise.resolve();
      }
    }
  };

  chrome.runtime = {
    getURL: (p) => REPO + "/" + p.replace(/^\//, ""),
    onMessage: { addListener: (fn) => listeners.push(fn) },
    sendMessage(msg, cb) {
      let responded = false;
      const sendResponse = (res) => { if (!responded) { responded = true; if (cb) cb(res); } };
      for (const fn of listeners) fn(msg, {}, sendResponse);
    }
  };

  // Load unmodified background.js first, then content.js
  const bgCode = await (await fetch(REPO + "/background.js")).text();
  (0, eval)(bgCode);
  const contentCode = await (await fetch(REPO + "/content.js")).text();
  (0, eval)(contentCode);
})();
