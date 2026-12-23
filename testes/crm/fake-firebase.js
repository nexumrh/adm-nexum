/* Firebase falso para testar as telas sem internet */
(function () {
  if (window.firebase && window.firebase.__fake) return;
  const DB = window.__SEED || {}; // caminho -> dados
  const listeners = new Set();
  const clone = o => o == null ? o : JSON.parse(JSON.stringify(o));
  const FV = { arrayUnion: (...a) => ({ __op: 'union', a }), arrayRemove: (...a) => ({ __op: 'remove', a }), delete: () => ({ __op: 'del' }), serverTimestamp: () => ({ __op: 'ts' }), increment: n => ({ __op: 'inc', n }) };
  function aplica(base, d, merge) {
    const out = merge ? clone(base) || {} : {};
    for (const [k, v] of Object.entries(d)) {
      if (v && v.__op === 'del') { delete out[k]; continue; }
      if (v && v.__op === 'union') { out[k] = [...(out[k] || []), ...v.a.filter(x => !(out[k] || []).some(y => JSON.stringify(y) === JSON.stringify(x)))]; continue; }
      if (v && v.__op === 'remove') { out[k] = (out[k] || []).filter(y => !v.a.some(x => JSON.stringify(x) === JSON.stringify(y))); continue; }
      if (v && v.__op === 'ts') { out[k] = new Date().toISOString(); continue; }
      if (v && v.__op === 'inc') { out[k] = (+out[k] || 0) + v.n; continue; }
      if (merge && v && typeof v === 'object' && !Array.isArray(v) && out[k] && typeof out[k] === 'object' && !Array.isArray(out[k])) out[k] = aplica(out[k], v, true);
      else out[k] = clone(v);
    }
    return out;
  }
  function avisa() { setTimeout(() => listeners.forEach(f => { try { f(); } catch (e) { console.error(e); } }), 0); }
  const revive = o => { if (!o || typeof o !== 'object') return o; if (o.__ts) { const ms = o.__ts; return { toDate: () => new Date(ms), seconds: Math.floor(ms / 1000) }; } for (const k of Object.keys(o)) o[k] = revive(o[k]); return o; };
  const snapDoc = (path) => { const d = DB[path]; return { id: path.split('/').pop(), exists: d !== undefined, ref: docRef(path), data: () => revive(clone(d)) }; };
  function docRef(path) {
    return {
      id: path.split('/').pop(), path,
      get: async () => snapDoc(path),
      set: async (d, o) => { window.__writes = (window.__writes || []).concat([{ path, d: clone(d), o }]); DB[path] = aplica(DB[path], d, o && o.merge); avisa(); },
      update: async d => { if (DB[path] === undefined) throw Object.assign(new Error('not-found'), { code: 'not-found' }); window.__writes = (window.__writes || []).concat([{ path, d: clone(d), upd: 1 }]); const dd = {}; for (const [k, v] of Object.entries(d)) { if (k.includes('.')) { const [a, b] = k.split('.'); dd[a] = { ...(dd[a] || DB[path][a] || {}), [b]: v }; } else dd[k] = v; } DB[path] = aplica(DB[path], dd, true); avisa(); },
      delete: async () => { delete DB[path]; avisa(); },
      onSnapshot: (fn, er) => { const f = () => fn(snapDoc(path)); listeners.add(f); setTimeout(f, 0); return () => listeners.delete(f); },
      collection: n => colRef(path + '/' + n)
    };
  }
  function colRef(path, q) {
    q = q || { w: [], o: null, l: 0 };
    const docs = () => {
      const pre = path + '/', n = pre.split('/').length;
      let l = Object.keys(DB).filter(k => k.startsWith(pre) && k.split('/').length === n).map(k => ({ k, d: DB[k] }));
      q.w.forEach(([c, op, v]) => { l = l.filter(x => { const y = x.d[c]; return op === '==' ? y === v : op === '>=' ? y >= v : op === '<=' ? y <= v : op === 'in' ? v.includes(y) : op === 'array-contains' ? (y || []).includes(v) : true; }); });
      if (q.o) l.sort((a, b) => String(a.d[q.o[0]] || '').localeCompare(String(b.d[q.o[0]] || '')) * (q.o[1] === 'desc' ? -1 : 1));
      if (q.l) l = l.slice(0, q.l);
      return l.map(x => snapDoc(x.k));
    };
    const qs = () => { const d = docs(); return { docs: d, size: d.length, empty: !d.length, forEach: f => d.forEach(f) }; };
    return {
      path, doc: id => docRef(path + '/' + (id || Math.random().toString(36).slice(2, 12))),
      add: async d => { const id = Math.random().toString(36).slice(2, 12); DB[path + '/' + id] = aplica(undefined, d, false); window.__writes = (window.__writes || []).concat([{ path: path + '/' + id, d: clone(d), add: 1 }]); avisa(); return docRef(path + '/' + id); },
      where: (c, op, v) => colRef(path, { ...q, w: [...q.w, [c, op, v]] }),
      orderBy: (c, dir) => colRef(path, { ...q, o: [c, dir] }),
      limit: n => colRef(path, { ...q, l: n }),
      get: async () => qs(),
      onSnapshot: (fn, er) => { const f = () => fn(qs()); listeners.add(f); setTimeout(f, 0); return () => listeners.delete(f); }
    };
  }
  const user = window.__USER || { uid: 'u-dono', email: 'wevellenerrera21@gmail.com' };
  user.getIdToken = async () => 'tok';
  function app(cfg, name) {
    const a = { name: name || '[DEFAULT]', options: cfg,
      auth: () => ({ currentUser: user, onAuthStateChanged: cb => { setTimeout(() => cb(user), 50); return () => { }; }, signOut: async () => { }, signInWithEmailAndPassword: async () => ({ user }), sendPasswordResetEmail: async () => { } }),
      firestore: () => ({ doc: docRef, collection: colRef, batch: () => { const ops = []; return { set: (r, d, o) => ops.push(() => r.set(d, o)), update: (r, d) => ops.push(() => r.update(d)), delete: r => ops.push(() => r.delete()), commit: async () => { for (const f of ops) await f(); } }; }, runTransaction: async fn => fn({ get: r => r.get(), set: (r, d, o) => r.set(d, o), update: (r, d) => r.update(d) }) }) };
    firebase.apps.push(a); return a;
  }
  window.firebase = { __fake: true, apps: [], initializeApp: app, app: () => firebase.apps[0], firestore: { FieldValue: FV, Timestamp: { now: () => ({ toDate: () => new Date() }), fromDate: d => ({ toDate: () => d }) } }, auth: () => firebase.apps[0].auth() };
  window.__DB = DB;
})();
