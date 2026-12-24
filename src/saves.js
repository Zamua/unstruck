// Your progress, kept by hearthsync: written on this device at once, backed up to a small room online, and put together when you play on another one. Every campaign is a record of its own, so none can touch another's progress.
import { Local, Sync, SyncError, browserEnv, browserStorage, httpRooms, listen, webLock, putRecord, gsetFrom, gsetAdd, gsetMerge, gsetList, regFrom, lww, isObj, isPlace, isStamp, tick, formatCode } from 'hearthsync';
export const CLIMB = 'climb', CAMPAIGNS = [CLIMB, 'undertone', 'sand', 'ice', 'canyon'], OLD = 'unstruck1'; const { max, min, floor } = Math, SETS = ['got', 'done', 'story'], SUMS = ['deaths', 'rung', 'fallen', 'play'], GAME = 'tower';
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
// --- the campaign for two: a record for every game with a friend, 'duet/<id>'. Both players have it under the same id, each in their own saves.
//  room: where the two meet, so choosing the same game brings them together again;  pal: who the friend was (id: which player, name: what they call themselves);  nick: what you call them, if they never said;  role: who you were
//  last: when you last played it;  gone: when you took it off the list;  old: 1 for the one save there was before every game had its own
export const DUO = 'duet/', isGame = k => /^duet\/[0-9a-f]{12}$/.test(k), ID = /^[0-9a-f]{12}$/, newId = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), b => b.toString(16).padStart(2, '0')).join('');
// a name as somebody typed it: one line, no odd characters, sixteen letters at most
export const tidy = v => typeof v === 'string' ? [...v.replace(/[\p{C}\p{Z}]+/gu, ' ').trim()].slice(0, 16).join('').trim() : '';
const isName = v => typeof v === 'string' && v === tidy(v), isId = v => v === '' || typeof v === 'string' && ID.test(v), isPal = v => isObj(v) && isId(v.id) && isName(v.name), isRole = v => v === 'loud' || v === 'quiet', TAGS = { room: [isPlace, ''], pal: [isPal, { id: '', name: '' }], nick: [isName, ''], role: [isRole, 'loud'] }, when = v => isStamp(v) ? v : 0;
export const pair = {
  from(raw) { const t = tale.from(raw); if (!t) return null; const r = { ...t, run: 1 }; for (const [k, [good, none]] of Object.entries(TAGS)) r[k] = regFrom(raw[k], good) ?? { val: none, t: 0 }; r.pal = { val: { id: r.pal.val.id, name: r.pal.val.name }, t: r.pal.t }; r.last = when(raw.last) || tale.stamp(t); r.gone = when(raw.gone); r.old = raw.old ? 1 : 0; return r; },
  merge(a, b) { const r = tale.merge(a, b); for (const k in TAGS) r[k] = lww(a[k], b[k]); for (const k of ['last', 'gone', 'old']) r[k] = max(a[k], b[k]); return r; },
  stamp: r => max(tale.stamp(r), r.last, r.gone, ...Object.keys(TAGS).map(k => r[k].t)), life: r => ({ used: r.last, deleted: r.gone }), cap: 60 };
// the save of Duet as versions before this one keep it: read, never written. Its id is the moment it began, which no other save shares and which stays the same on all your devices
const began = r => { const T = SETS.flatMap(k => Object.values(r[k])); return T.length ? min(...T) : 0; }, before = { ...pair, from: raw => { const r = pair.from(raw); return r && began(r) ? { ...r, old: 1 } : null; }, home: r => DUO + began(r).toString(16).padStart(12, '0') };
// you, as a friend's list shows you. The id only tells one player from another
const me = { from: raw => isObj(raw) && ID.test(raw.id) ? { id: raw.id, name: regFrom(raw.name, isName) ?? { val: '', t: 0 } } : null, merge: (a, b) => ({ id: a.id < b.id ? a.id : b.id, name: lww(a.name, b.name) }), stamp: r => r.name.t };
// what the game kept before it had a code: one JSON save. It is left where it was, so going back to an older version loses nothing
const fold = { mark: 'old', reads: k => k === OLD, fold(L, get, last, now) { const j = get(OLD); if (!j || j === last) return null; let s = null; try { s = JSON.parse(j); } catch { } if (!isObj(s) || !(s.check || s.got?.length || s.story?.length)) return { store: L, mark: j }; const t = tick(L.clock, now), r = record(s, null, t), h = L.records[CLIMB]; return { store: { ...L, clock: t, records: { ...L.records, [CLIMB]: h ? tale.merge(h, r) : r } }, mark: j }; } };
// the same for Duet's one save on this device, also when an older version of the game writes to it again
const fold2 = { mark: 'old2', reads: k => k === 'unstruck2.duet', fold(L, get, last) { const j = get('unstruck2.duet'); if (!j || j === last) return null; let r = null; try { r = before.from(JSON.parse(j)); } catch { } if (!r) return { store: L, mark: j }; const k = before.home(r), h = L.records[k]; return { store: { ...L, clock: max(L.clock, pair.stamp(r)), records: { ...L.records, [k]: h ? pair.merge(h, r) : r } }, mark: j }; } };
export const model = { prefix: 'unstruck2.', salt: 'unstruck/public/', qrPrefix: 'UNSTRUCK', kind: k => CAMPAIGNS.includes(k) ? tale : isGame(k) ? pair : k === 'duet' ? before : k === 'me' ? me : null, folds: [fold, fold2] };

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
  write(k, s) { let res = 'same'; this.local.edit((L, now) => { const h = L.records[k]; if (h && h.run !== this.runs[k]) { res = 'moved'; return L; } const q = putRecord(model, L, k, now, (held, t) => { const r = record(s, held || (isGame(k) ? pair.from(blank(1)) : blank(this.runs[k] || 1)), t, this.from[k]); return isGame(k) && r !== held ? { ...held || pair.from(blank(1)), ...r, last: t } : r; }); res = q.result; return q.store; }); if (res === 'moved') return false; if (res === 'saved') this.from[k] = word(s.check) ? s.check : ''; return true; }
  // --- games for two
  // one edit of a game's record; f(what is held or a new one, the stamp). When the list is full, the one not played for longest makes way
  game(k, f) { const go = () => { let res; this.local.edit((L, now) => { const q = putRecord(model, L, k, now, (h, t) => { const n = f(h || pair.from(blank(1)), t); return h && same(n, h) ? h : n; }); res = q.result; return q.store; }); return res; }; if (go() === 'full') { const L = this.games(); this.drop(L[L.length - 1].key); go(); } }
  // the ones on the list, the last played first. met: they have played in this room, so the friend's list has it too
  games() { return Object.entries(this.local.store.records).filter(([k, r]) => isGame(k) && r.last >= r.gone).map(([key, r]) => ({ key, room: r.room.val, met: !!r.room.val && r.room.t <= r.last && !!r.pal.val.id, name: r.nick.val || r.pal.val.name, pal: r.pal.val, role: r.role.val, old: r.old, last: r.last, save: toSave(r) })).sort((a, b) => b.last - a.last); }
  one(k) { return k && this.games().find(g => g.key === k) || null; }
  // room, pal, nick, role: only what is new
  tag(k, o) { this.game(k, (h, t) => { const r = { ...h, last: o.played ? t : h.last }; for (const q in TAGS) if (o[q] !== undefined && !same(o[q], h[q].val)) r[q] = { val: o[q], t }; return r; }); this.soon(); }
  drop(k) { if (this.rec(k)) this.game(k, (h, t) => ({ ...h, gone: t })); this.soon(); }
  // the same game under another id. leave: the one it came from stays on the list as it is, and the new one is with somebody else
  move(from, to, leave) { const a = this.rec(from); if (!a) return; this.game(to, (h, t) => { const r = pair.merge(h, { ...a, gone: 0 }); return leave ? { ...r, room: { val: '', t }, pal: { val: { id: '', name: '' }, t }, nick: { val: '', t }, last: t, old: 0 } : r; }); if (!leave) this.drop(from); }
  get me() { const r = this.rec('me'); return { id: r ? r.id : '', name: r ? r.name.val : '' }; }
  // asked for before a game begins, so everybody who plays has an id
  self(name) { this.local.edit((L, now) => putRecord(model, L, 'me', now, (h, t) => { const n = name === undefined ? h?.name.val ?? '' : tidy(name); return h && h.name.val === n ? h : { id: h ? h.id : newId(), name: { val: n, t } }; }).store); if (name !== undefined) this.soon(); return this.me; }
  fresh(k = CLIMB) { this.local.edit((L, now) => { const h = L.records[k], t = tick(L.clock, now); return { ...L, clock: t, records: { ...L.records, [k]: { ...blank((h ? h.run : 1) + 1), check: { val: '', t } } } }; }); this.soon(); return this.read(k); }
  news(k) { if (isGame(k)) return this.onGames && this.onGames(); const r = this.rec(k); if (!r || this.runs[k] === undefined) return; this.onNews && this.onNews(k, { save: toSave(r), again: r.run !== this.runs[k], elsewhere: r.check.val !== this.from[k] }); }
  soon() { this.sync && this.sync.soon(); }
  get code() { return this.status.code && formatCode(this.status.code); }
  // another device's code: what it holds, and joining it. Both climbs are put together, and you stand at the higher of the two lanterns
  async peek(text) { if (!this.sync) throw new SyncError('offline'); const p = await this.sync.peekCode(text); if (p.same) throw new SyncError('same'); return Object.fromEntries(Object.entries(p.records).filter(([k, r]) => CAMPAIGNS.includes(k) || isGame(k) && r.last >= r.gone).map(([k, r]) => [k, toSave(r)])); }
  async link(text) { if (!this.sync) throw new SyncError('offline'); const mine = { ...this.local.store.records }, p = await this.sync.peekCode(text); if (p.same) throw new SyncError('same'); await this.sync.linkCode(text);
    this.local.edit((L, now) => { const t = tick(L.clock, now), rec = { ...L.records }; for (const k of CAMPAIGNS) { const a = mine[k], b = p.records[k]; if (!a || !b) continue; const run = max(a.run, b.run, rec[k]?.run || 1), top = this.higher(a, b); rec[k] = { ...[a, b, rec[k] || b].map(r => ({ ...r, run })).reduce(tale.merge), check: { val: top.check.val, t } }; } return { ...L, clock: t, records: rec }; }); this.runs = {}; this.from = {}; this.soon(); }
  higher(a, b) { const y = r => r.check.val ? this.rank(r.check.val) : -1e9, d = Object.keys(a.done).length - Object.keys(b.done).length; return (d || y(a) - y(b)) > 0 ? a : b; }
  // this climb now stands at another lantern than the one here: it went on elsewhere
  away(k, check) { const r = this.rec(k); return !!(r && r.run === this.runs[k] && r.check.val && r.check.val !== (check || '')); }
  // after the server lost the room: a new one, with a new code
  remake() { return this.sync.remakeAccount(); }
}
