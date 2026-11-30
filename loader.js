(function () {
  if (window.__msLogosLoaded) return;
  window.__msLogosLoaded = true;

  const REPO = "https://jsdelivr.net";
  const listeners = [];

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

  function loadScript(src, next) {
    const s = document.createElement("script");
    s.src = src;
    if (next) s.onload = next;
    document.head.appendChild(s);
  }

  loadScript(REPO + "/background.js", () => loadScript(REPO + "/content.js"));
})();
