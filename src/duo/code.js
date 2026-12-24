// Four letters instead of a link. A home screen app on an iPhone never gets the links a friend sends, so the friend types a code there.
// hostthis lends each room one code for a quarter of an hour. Asking again gives the same code until it runs out, so a new one can only be had afterwards. Whoever has a code has the room, so it is closed once the two are together.
const api = async (path, body, method = 'POST') => { let r; try { r = await fetch('/api/rooms/' + path, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), cache: 'no-store' }); } catch { throw Object.assign(new Error('offline'), { status: 0 }); } if (!r.ok) throw Object.assign(new Error(path + ' ' + r.status), { status: r.status }); return r.status === 204 ? null : { ...await r.json(), at: Date.parse(r.headers.get('date')) || Date.now() }; };
// what somebody typed or pasted: a code, also inside a message that says "code"
export const CODE = s => { const t = (s || '').trim(), m = /^[a-z]([\s-]?[a-z]){3}$/i.exec(t) || /\bcode(?:\s+is)?:?\s+([a-z]{4})\b/i.exec(t); return m ? (t.length < 8 ? m[0].replace(/[\s-]/g, '') : m[1]).toUpperCase() : ''; };
// the room behind a code. Errors carry the server's answer as .status: 404 wrong or run out, 429 too many tries, 0 no connection
export const redeem = async code => { const { roomId } = await api('join', { code }); if (!roomId) throw Object.assign(new Error('no room'), { status: 404 }); return roomId.toLowerCase(); };
export class Invite {
  constructor(changed) { this.changed = changed; this.clear(null); }
  clear(room) { this.room = room; this.code = ''; this.until = this.next = 0; this.failed = false; this.gen = (this.gen || 0) + 1; this.busy = false; }
  // call it as often as you like while somebody may still come: it asks only when there is something to ask for
  async keep(room) { const t = Date.now(); if (room !== this.room) this.clear(room); if (!room || this.busy) return; if (this.code) { if (t < this.until) return; this.code = ''; this.changed(); } if (t < this.next) return; this.busy = true; const gen = this.gen, was = this.failed;
    try { const r = await api('invites', { roomId: room, access: 'room' }); if (gen !== this.gen) return; const left = Date.parse(r.expiresAt) - r.at; if (left > 4000) { this.code = r.code; this.until = Date.now() + Math.min(left, 9e5) - 1000; this.failed = false; } else this.next = Date.now() + Math.max(500, left + 1000); } catch (e) { if (gen !== this.gen) return; this.failed = true; this.next = Date.now() + ({ 0: 5e3, 404: 6e4, 429: 6e4 }[e.status] || 2e4); }
    this.busy = false; if (this.code || this.failed !== was) this.changed(); }
  // nobody else is to come in
  close() { const room = this.room, had = this.code || this.busy; this.clear(null); if (room && had) api('invites', { roomId: room }, 'DELETE').catch(() => { }); }
}
