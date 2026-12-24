// Your progress, kept by hearthsync: written on this device at once, backed up to a small room online, and put together when you play on another one. Every campaign is a record of its own, so none can touch another's progress.
import { Local, Sync, SyncError, browserEnv, browserStorage, httpRooms, listen, webLock, putRecord, gsetFrom, gsetAdd, gsetMerge, gsetList, regFrom, lww, isObj, tick, formatCode } from 'hearthsync';
export const CLIMB = 'climb', CAMPAIGNS = [CLIMB, 'undertone', 'duet', 'sand', 'ice', 'canyon'], OLD = 'unstruck1'; const { max, floor } = Math, SETS = ['got', 'done', 'story'], SUMS = ['deaths', 'rung', 'fallen', 'play'], GAME = 'tower';
const word = v => typeof v === 'string' && /^[0-9a-z][0-9a-z_:.-]{0,40}$/i.test(v), int = (v, hi = 1e9) => typeof v === 'number' && isFinite(v) && v >= 0 ? Math.min(hi, floor(v)) : 0, place = v => v === '' || word(v), words = L => Array.isArray(L) ? L.filter(word) : [];
// One campaign, one climb at a time. The same climb on two devices keeps whatever either of them found; a new climb (a higher run) replaces the old one everywhere.
export const tale = {
  from(raw) { if (!isObj(raw)) return null; const r = { run: max(1, int(raw.run, 1e6)) }; for (const k of SETS) r[k] = gsetFrom(raw[k]); r.check = regFrom(raw.check, place) ?? { val: '', t: 0 }; for (const k of SUMS) r[k] = int(raw[k]); return r; },
  merge(a, b) { if (a.run !== b.run) return a.run > b.run ? a : b; const r = { run: a.run }; for (const k of SETS) r[k] = gsetMerge(a[k], b[k]); r.check = lww(a.check, b.check); for (const k of SUMS) r[k] = max(a[k], b[k]); return r; },
  stamp: r => max(r.check.t, ...SETS.flatMap(k => Object.values(r[k]))), play: r => ({ run: r.run, game: GAME }), otherPlay: 'merge' };
const blank = run => tale.from({ run }), same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
// a save as the game knows it, and back. `from` is where this session began: a lantern that hasn't changed since is not news, so a device left open for a day can't pull you back down
const record = (s, held, t, from) => { const h = held || blank(1), r = { run: h.run }; for (const k of SETS) r[k] = gsetAdd(h[k], words(s[k]), t); const c = word(s.check) ? s.check : ''; r.check = c === h.check.val || c === from ? h.check : { val: c, t }; for (const k of SUMS) r[k] = max(int(s[k]), h[k]); return held && same(r, held) ? held : r; };
export const toSave = r => { const s = { check: r.check.val || undefined }; for (const k of SETS) s[k] = gsetList(r[k]); for (const k of SUMS) s[k] = r[k]; return s; };
// what the game kept before it had a code: one JSON save. It is left where it was, so going back to an older version loses nothing
const fold = { mark: 'old', reads: k => k === OLD, fold(L, get, last, now) { const j = get(OLD); if (!j || j === last) return null; let s = null; try { s = JSON.parse(j); } catch { } if (!isObj(s) || !(s.check || s.got?.length || s.story?.length)) return { store: L, mark: j }; const t = tick(L.clock, now), r = record(s, null, t), h = L.records[CLIMB]; return { store: { ...L, clock: t, records: { ...L.records, [CLIMB]: h ? tale.merge(h, r) : r } }, mark: j }; } };
export const model = { prefix: 'unstruck2.', salt: 'unstruck/public/', qrPrefix: 'UNSTRUCK', kind: k => CAMPAIGNS.includes(k) ? tale : null, folds: [fold] };

export class Saves {
  // rank(lantern): how high up it is, to tell which of two climbs got further
  constructor({ local, sync, rank } = {}) { this.local = local || new Local(browserStorage(), model); this.rank = rank || (() => 0); this.from = {}; this.runs = {}; this.status = { state: 'offline', code: null, items: {}, unsaved: 0 }; if (sync) this.attach(sync); }
  attach(sync) { this.sync = sync; sync.on('status', s => { this.status = s; this.onStatus && this.onStatus(s); }); sync.on('news', ({ keys }) => { for (const k of keys) this.news(k); }); }
  // online: a room on the game's own server. Nothing waits for it
  online(origin = location.origin) { const rooms = httpRooms(origin, { serverTime: (a, b, c) => this.local.serverTime(a, b, c) }), sync = new Sync(this.local, rooms, browserEnv(), webLock('unstruck.sync')); listen(sync, this.local); this.attach(sync); sync.start(); }
  // the first word from the server, so the title already knows what you did on the other device
  first(ms) { if (!this.sync || !this.local.store.account || navigator.onLine === false) return Promise.resolve(); return new Promise(r => { const t0 = performance.now(), f = () => { const s = this.status; if (s.state === 'saved' || s.state === 'error' || s.problem || performance.now() - t0 > ms) r(); else setTimeout(f, 60); }; setTimeout(f, 60); }); }
  rec(k) { return this.local.store.records[k] || null; }
  read(k = CLIMB) { const r = this.rec(k); this.runs[k] = r ? r.run : 1; this.from[k] = r ? r.check.val : ''; return r ? toSave(r) : null; }
  // false: another device began this campaign again, and this session's climb is over
  write(k, s) { let res = 'same'; this.local.edit((L, now) => { const h = L.records[k]; if (h && h.run !== this.runs[k]) { res = 'moved'; return L; } const q = putRecord(model, L, k, now, (held, t) => record(s, held || blank(this.runs[k] || 1), t, this.from[k])); res = q.result; return q.store; }); if (res === 'moved') return false; if (res === 'saved') this.from[k] = word(s.check) ? s.check : ''; return true; }
  fresh(k = CLIMB) { this.local.edit((L, now) => { const h = L.records[k], t = tick(L.clock, now); return { ...L, clock: t, records: { ...L.records, [k]: { ...blank((h ? h.run : 1) + 1), check: { val: '', t } } } }; }); this.soon(); return this.read(k); }
  news(k) { const r = this.rec(k); if (!r || this.runs[k] === undefined) return; this.onNews && this.onNews(k, { save: toSave(r), again: r.run !== this.runs[k], elsewhere: r.check.val !== this.from[k] }); }
  soon() { this.sync && this.sync.soon(); }
  get code() { return this.status.code && formatCode(this.status.code); }
  // another device's code: what it holds, and joining it. Both climbs are put together, and you stand at the higher of the two lanterns
  async peek(text) { if (!this.sync) throw new SyncError('offline'); const p = await this.sync.peekCode(text); if (p.same) throw new SyncError('same'); return Object.fromEntries(Object.entries(p.records).map(([k, r]) => [k, toSave(r)])); }
  async link(text) { if (!this.sync) throw new SyncError('offline'); const mine = { ...this.local.store.records }, p = await this.sync.peekCode(text); if (p.same) throw new SyncError('same'); await this.sync.linkCode(text);
    this.local.edit((L, now) => { const t = tick(L.clock, now), rec = { ...L.records }; for (const k of CAMPAIGNS) { const a = mine[k], b = p.records[k]; if (!a || !b) continue; const run = max(a.run, b.run, rec[k]?.run || 1), top = this.higher(a, b); rec[k] = { ...[a, b, rec[k] || b].map(r => ({ ...r, run })).reduce(tale.merge), check: { val: top.check.val, t } }; } return { ...L, clock: t, records: rec }; }); this.runs = {}; this.from = {}; this.soon(); }
  higher(a, b) { const y = r => r.check.val ? this.rank(r.check.val) : -1e9, d = Object.keys(a.done).length - Object.keys(b.done).length; return (d || y(a) - y(b)) > 0 ? a : b; }
  // this climb now stands at another lantern than the one here: it went on elsewhere
  away(k, check) { const r = this.rec(k); return !!(r && r.run === this.runs[k] && r.check.val && r.check.val !== (check || '')); }
  // after the server lost the room: a new one, with a new code
  remake() { return this.sync.remakeAccount(); }
}
