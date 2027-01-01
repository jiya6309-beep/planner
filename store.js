// Saving. Everything stays on this device, in the browser's own database (IndexedDB). Nothing is sent anywhere.
const Store = { items: {}, ai: null, assets: null, downloads: null, mode: 'connecting', onchange() {}, onstatus() {} };
{
  const S = Store; let db = null, queue = new Map(), busy = false;
  const open = () => new Promise((ok, no) => { const r = indexedDB.open('my-planner', 1); r.onupgradeneeded = () => r.result.createObjectStore('items', { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const write = batch => new Promise((ok, no) => { const t = db.transaction('items', 'readwrite'), s = t.objectStore('items'); for (const [id, v] of batch) v ? s.put(v) : s.delete(id); t.oncomplete = ok; t.onabort = t.onerror = () => no(t.error); });
  async function flush() {
    if (!db || busy || !queue.size) return; busy = true; const batch = [...queue]; queue.clear();
    try { await write(batch); S.onstatus('Saved on this device'); } catch (e) { for (const [k, v] of batch) if (!queue.has(k)) queue.set(k, v); S.onstatus(e?.name == 'QuotaExceededError' ? 'Phone storage is full, remove some photos' : 'Not saved yet, trying again'); setTimeout(flush, 4000); busy = false; return; }
    busy = false; if (queue.size) flush();
  }
  const mark = (id, v) => { queue.set(id, v ? JSON.parse(JSON.stringify(v)) : null); flush(); };
  S.put = item => { S.items[item.id] = item; mark(item.id, item); return item; };
  S.del = id => { const old = S.items[id]; delete S.items[id]; mark(id, null); return old; };
  S.add = o => S.put({ id: o.kind + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), at: Date.now(), ...o });
  S.upd = (id, o, kind) => S.put({ ...(S.items[id] || { id, kind, at: Date.now() }), ...o });
  S.all = kind => Object.values(S.items).filter(i => i.kind == kind).sort((a, b) => (a.at || 0) - (b.at || 0));
  S.connect = async () => {
    try {
      db = await open();
      const all = await new Promise((ok, no) => { const r = db.transaction('items').objectStore('items').getAll(); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
      const mem = S.items; S.items = Object.fromEntries(all.map(i => [i.id, i])); for (const [id, v] of queue) v ? S.items[id] = mem[id] || v : delete S.items[id];
      S.onstatus('Saved on this device'); navigator.storage?.persist?.().catch(() => { });
    } catch { S.onstatus('This browser is not letting the planner save. Turn off private mode.'); }
    S.mode = 'local'; flush(); S.onchange();
  };
}
if ('serviceWorker' in navigator && isSecureContext) navigator.serviceWorker.register('sw.js').catch(() => { });
