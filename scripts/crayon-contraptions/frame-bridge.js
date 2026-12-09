// SPDX-License-Identifier: GPL-3.0-only
// Transport only. The isolated document cannot access host storage directly.
window.PGCrayon = (() => {
  const session = new URLSearchParams(location.search).get('session');
  const embedded = window.parent !== window && typeof session === 'string'
    && /^[0-9a-f-]{36}$/.test(session);
  const origin = location.origin;
  const record = Object.create(null);
  let accept;
  function send(type, body = {}) {
    if (embedded) parent.postMessage({ source: 'playgarden-crayon-frame', session, type, ...body }, origin);
  }
  window.addEventListener('message', event => {
    const data = event.data;
    if (!embedded || event.source !== parent || event.origin !== origin
      || data?.source !== 'playgarden-crayon-host' || data.session !== session) return;
    accept?.(data);
  });
  return {
    start(fn) {
      accept = fn;
      send('hello');
    },
    load(values) {
      for (const [key, item] of Object.entries(values ?? {})) record[key] = item;
    },
    get(key, fallback) { return Object.hasOwn(record, key) ? record[key] : fallback; },
    put(key, item) { record[key] = item; },
    send,
  };
})();
