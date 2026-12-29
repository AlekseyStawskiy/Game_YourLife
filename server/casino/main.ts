const PROJECT = "your-de3a1";
const MINBET = 50;
const MAXBET = 1000000;
const BONUS_BOOST = 0.01;
const CORS = {
  "Access-Control-Allow-Origin": "https://alekseystawskiy.github.io",
  "Access-Control-Allow-Headers": "authorization, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (o: unknown, s = 200) =>
  new Response(JSON.stringify(o), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });
const has = (o: object, k: string) => Object.prototype.hasOwnProperty.call(o, k);
const enc = new TextEncoder();
const b64u = (s: string) =>
  Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
const b64uEnc = (buf: ArrayBuffer | Uint8Array) => {
  const u = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let s = "";
  u.forEach((c) => (s += String.fromCharCode(c)));
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};
const rnd = (n: number) => {
  const a = new Uint32Array(1);
  crypto.getRandomValues(a);
  return Math.floor((a[0] / 4294967296) * n);
};

let jwks: any = null;
let jwksAt = 0;
async function verifyToken(tok: string): Promise<string> {
  const p = tok.split(".");
  if (p.length !== 3) throw new Error("token");
  const h = JSON.parse(new TextDecoder().decode(b64u(p[0])));
  const c = JSON.parse(new TextDecoder().decode(b64u(p[1])));
  if (h.alg !== "RS256") throw new Error("alg");
  if (!jwks || Date.now() - jwksAt > 3600000) {
    const r = await fetch("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com");
    jwks = await r.json();
    jwksAt = Date.now();
  }
  const jwk = jwks.keys.find((k: any) => k.kid === h.kid);
  if (!jwk) throw new Error("kid");
  const key = await crypto.subtle.importKey("jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
  const ok = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, b64u(p[2]), enc.encode(p[0] + "." + p[1]));
  const now = Math.floor(Date.now() / 1000);
  if (!ok || c.aud !== PROJECT || c.iss !== "https://securetoken.google.com/" + PROJECT || c.exp < now || !c.sub || c.email_verified !== true) {
    throw new Error("claims");
  }
  return c.sub as string;
}

let cached: { t: string; e: number } | null = null;
async function accessToken(): Promise<string> {
  if (cached && cached.e > Date.now() + 60000) return cached.t;
  const sa = JSON.parse(Deno.env.get("FIREBASE_SERVICE_ACCOUNT")!);
  const now = Math.floor(Date.now() / 1000);
  const head = b64uEnc(enc.encode(JSON.stringify({ alg: "RS256", typ: "JWT" })));
  const body = b64uEnc(enc.encode(JSON.stringify({
    iss: sa.client_email,
    scope: "https://www.googleapis.com/auth/datastore",
    aud: "https://oauth2.googleapis.com/token",
    iat: now,
    exp: now + 3600,
  })));
  const pem = String(sa.private_key).replace(/-----[^-]+-----/g, "").replace(/\s+/g, "");
  const key = await crypto.subtle.importKey("pkcs8", b64u(pem), { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, enc.encode(head + "." + body));
  const r = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: head + "." + body + "." + b64uEnc(sig),
    }),
  });
  const d = await r.json();
  if (!d.access_token) throw new Error("oauth");
  cached = { t: d.access_token, e: Date.now() + (d.expires_in || 3600) * 1000 };
  return cached.t;
}

const DB = `projects/${PROJECT}/databases/(default)/documents`;
const COMMIT = `https://firestore.googleapis.com/v1/${DB}:commit`;
const authH = (at: string) => ({ Authorization: "Bearer " + at, "Content-Type": "application/json" });

async function getWallet(uid: string, at: string) {
  const r = await fetch(`https://firestore.googleapis.com/v1/${DB}/wallets/${uid}`, { headers: authH(at) });
  if (!r.ok) throw new Error("wallet " + r.status);
  const d = await r.json();
  const f = d.fields || {};
  const n = (k: string) => Number(f[k]?.integerValue ?? f[k]?.doubleValue ?? 0);
  return { usd: n("usd"), casinoDay: n("casinoDay"), casinoNet: n("casinoNet"), updateTime: d.updateTime };
}
async function saveWallet(uid: string, at: string, upd: string, usd: number, day: number, net: number) {
  const r = await fetch(COMMIT, {
    method: "POST",
    headers: authH(at),
    body: JSON.stringify({
      writes: [{
        update: {
          name: `${DB}/wallets/${uid}`,
          fields: {
            usd: { integerValue: String(usd) },
            casinoDay: { integerValue: String(day) },
            casinoNet: { integerValue: String(net) },
          },
        },
        updateMask: { fieldPaths: ["usd", "casinoDay", "casinoNet"] },
        currentDocument: { updateTime: upd },
      }],
    }),
  });
  return r.ok;
}
async function adjust(uid: string, delta: number, need = 0): Promise<{ usd: number } | null> {
  for (let i = 0; i < 5; i++) {
    const at = await accessToken();
    const w = await getWallet(uid, at);
    if (w.usd < need || w.usd + delta < 0) return null;
    const day = Math.floor(Date.now() / 86400000);
    const net0 = w.casinoDay === day ? w.casinoNet : 0;
    const usd = w.usd + delta;
    if (await saveWallet(uid, at, w.updateTime, usd, day, net0 + delta)) return { usd };
  }
  throw new Error("busy");
}

async function getSession(uid: string, at: string) {
  const r = await fetch(`https://firestore.googleapis.com/v1/${DB}/casinoSessions/${uid}`, { headers: authH(at) });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error("session " + r.status);
  const d = await r.json();
  return { s: JSON.parse(d.fields.s.stringValue), upd: d.updateTime as string };
}
async function putSession(uid: string, at: string, s: any, upd: string | null) {
  const w: any = {
    update: { name: `${DB}/casinoSessions/${uid}`, fields: { s: { stringValue: JSON.stringify(s) } } },
    updateMask: { fieldPaths: ["s"] },
  };
  if (upd) w.currentDocument = { updateTime: upd };
  const r = await fetch(COMMIT, { method: "POST", headers: authH(at), body: JSON.stringify({ writes: [w] }) });
  return r.ok;
}

const SW = [26, 22, 16, 11, 7, 4, 4];
const SLINES = [[0, 0, 0, 0], [1, 1, 1, 1], [2, 2, 2, 2], [0, 1, 1, 0], [2, 1, 1, 2]];
const SPAY = [[1.25, 3.75], [2.1, 6.25], [3.1, 10.4], [5.2, 17.6], [10.4, 36], [21, 104]];
const SCAT: Record<number, number> = { 3: 3, 4: 8, 5: 20, 6: 40 };
const symPick = () => {
  let r = rnd(90);
  for (let i = 0; i < SW.length; i++) {
    r -= SW[i];
    if (r < 0) return i;
  }
  return 0;
};
const slotGrid = () => {
  const g: number[][] = [];
  for (let c = 0; c < 4; c++) g.push([symPick(), symPick(), symPick()]);
  return g;
};
const boostGrid = (g: number[][]) => {
  if (rnd(10000) < Math.round(BONUS_BOOST * 10000)) {
    const L = SLINES[rnd(SLINES.length)];
    let s = symPick();
    while (s === 6) s = symPick();
    const k = rnd(10) < 8 ? 3 : 4;
    for (let c = 0; c < k; c++) g[c][L[c]] = s;
  }
  return g;
};
const freeStart = (n: number) => (n >= 5 ? 50 : n === 4 ? 20 : 10);
const slotEval = (g: number[][]) => {
  let w = 0;
  let n = 0;
  const wins: { line: number; sym: number; k: number; m: number }[] = [];
  for (const col of g) for (const s of col) if (s === 6) n++;
  SLINES.forEach((L, li) => {
    const s0 = g[0][L[0]];
    if (s0 === 6) return;
    let k = 1;
    while (k < 4 && g[k][L[k]] === s0) k++;
    if (k >= 3) {
      const m = SPAY[s0][k - 3];
      w += m;
      wins.push({ line: li, sym: s0, k, m });
    }
  });
  return { w, n, wins };
};

const RED = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36];
const RO: Record<string, [number, (n: number) => boolean]> = {
  red: [2, (n) => RED.includes(n)],
  black: [2, (n) => n > 0 && !RED.includes(n)],
  even: [2, (n) => n > 0 && n % 2 === 0],
  odd: [2, (n) => n % 2 === 1],
  low: [2, (n) => n >= 1 && n <= 18],
  high: [2, (n) => n >= 19],
  d1: [3, (n) => n >= 1 && n <= 12],
  d2: [3, (n) => n >= 13 && n <= 24],
  d3: [3, (n) => n >= 25],
};
const DI: Record<string, [number, (s: number) => boolean]> = {
  less: [2.2, (s) => s < 7],
  seven: [5, (s) => s === 7],
  more: [2.2, (s) => s > 7],
};
const WHEEL = [0, 1, 0, 2, 0, 3, 0, 1, 0, 2, 0, 5, 0, 1, 0, 0];

function play(game: string, choice: string): { mult: number; detail: any } | null {
  if (game === "slots") {
    const g0 = slotGrid();
    const e0 = slotEval(g0);
    let total = e0.w;
    let scat = 0;
    const free: any[] = [];
    if (e0.n >= 3) {
      scat = SCAT[Math.min(e0.n, 6)];
      total += scat;
      let left = freeStart(e0.n);
      let done = 0;
      while (left > 0 && done < 150) {
        left--;
        done++;
        const g = boostGrid(slotGrid());
        const e = slotEval(g);
        const w = e.w * 2;
        total += w;
        free.push({ grid: g, wins: e.wins, w, n: e.n });
        if (e.n >= 3) left += 5;
      }
    }
    return { mult: total, detail: { grid: g0, wins: e0.wins, w: e0.w, crowns: e0.n, scat, free } };
  }
  if (game === "roulette") {
    const n = rnd(37);
    let mult = 0;
    const m = /^n(0|[1-9]\d?)$/.exec(choice);
    if (m) {
      const k = Number(m[1]);
      if (k > 36) return null;
      mult = k === n ? 36 : 0;
    } else if (has(RO, choice)) {
      mult = RO[choice][1](n) ? RO[choice][0] : 0;
    } else return null;
    return { mult, detail: { n } };
  }
  if (game === "dice") {
    if (!has(DI, choice)) return null;
    const a = rnd(6), b = rnd(6), s = a + b + 2;
    return { mult: DI[choice][1](s) ? DI[choice][0] : 0, detail: { dice: [a, b], sum: s } };
  }
  if (game === "wheel") {
    const i = rnd(WHEEL.length);
    return { mult: WHEEL[i], detail: { idx: i } };
  }
  return null;
}

async function rouletteMulti(uid: string, bets: any) {
  if (!bets || typeof bets !== "object" || Array.isArray(bets)) return json({ ok: false, error: "bet" }, 400);
  const keys = Object.keys(bets);
  if (keys.length < 1 || keys.length > 46) return json({ ok: false, error: "bet" }, 400);
  let total = 0;
  const list: { amt: number; mult: number; test: (n: number) => boolean }[] = [];
  for (const k of keys) {
    const amt = Math.floor(Number(bets[k]));
    if (!(amt >= MINBET && amt <= MAXBET)) return json({ ok: false, error: "bet" }, 400);
    const m = /^n(0|[1-9]\d?)$/.exec(k);
    if (m) {
      const num = Number(m[1]);
      if (num > 36) return json({ ok: false, error: "game" }, 400);
      list.push({ amt, mult: 36, test: (n) => n === num });
    } else if (has(RO, k)) {
      list.push({ amt, mult: RO[k][0], test: RO[k][1] });
    } else {
      return json({ ok: false, error: "game" }, 400);
    }
    total += amt;
  }
  const n = rnd(37);
  let pay = 0;
  for (const x of list) if (x.test(n)) pay += x.amt * x.mult;
  const r = await adjust(uid, pay - total, total);
  if (!r) return json({ ok: false, error: "poor" }, 400);
  return json({ ok: true, result: { n }, total, pay, usd: r.usd });
}

const cardVal = (c: number) => {
  const r = c % 13;
  return r === 0 ? 11 : r >= 9 ? 10 : r + 1;
};
const handVal = (h: number[]) => {
  let t = 0, a = 0;
  for (const c of h) {
    t += cardVal(c);
    if (c % 13 === 0) a++;
  }
  while (t > 21 && a > 0) {
    t -= 10;
    a--;
  }
  return t;
};
const shuffle = () => {
  const d = Array.from({ length: 52 }, (_, i) => i);
  for (let i = 51; i > 0; i--) {
    const j = rnd(i + 1);
    [d[i], d[j]] = [d[j], d[i]];
  }
  return d;
};
function settle(s: any) {
  while (handVal(s.d) < 17) s.d.push(s.deck.pop());
  const pv = handVal(s.p), dv = handVal(s.d);
  if (dv > 21 || pv > dv) return { outcome: "win", pay: s.bet * 2 };
  if (pv === dv) return { outcome: "push", pay: s.bet };
  return { outcome: "lose", pay: 0 };
}
function view(s: any, outcome: string, pay: number, usd: number) {
  const dealer = s.done ? s.d : [s.d[0]];
  return {
    ok: true, player: s.p, dealer, done: s.done, outcome, pay, bet: s.bet, usd,
    pv: handVal(s.p), dv: handVal(dealer),
  };
}

async function blackjack(uid: string, game: string, b: number) {
  const at = await accessToken();
  if (game === "bj_deal") {
    const s: any = { bet: b, deck: shuffle(), p: [], d: [], done: false };
    s.p.push(s.deck.pop(), s.deck.pop());
    s.d.push(s.deck.pop(), s.deck.pop());
    const r0 = await adjust(uid, -b, b);
    if (!r0) return json({ ok: false, error: "poor" }, 400);
    let outcome = "play", pay = 0;
    if (handVal(s.p) === 21) {
      s.done = true;
      if (handVal(s.d) === 21) {
        outcome = "push";
        pay = b;
      } else {
        outcome = "bj";
        pay = Math.floor(b * 2.5);
      }
    }
    await putSession(uid, at, s, null);
    let usd = r0.usd;
    if (pay > 0) usd = (await adjust(uid, pay))!.usd;
    return json(view(s, outcome, pay, usd));
  }
  const sess = await getSession(uid, at);
  if (!sess || sess.s.done) return json({ ok: false, error: "nosession" }, 400);
  const s = sess.s;
  let outcome = "play", pay = 0, extra = 0;
  if (game === "bj_hit") {
    s.p.push(s.deck.pop());
    const v = handVal(s.p);
    if (v > 21) {
      s.done = true;
      outcome = "bust";
    } else if (v === 21) {
      s.done = true;
      ({ outcome, pay } = settle(s));
    }
  } else if (game === "bj_stand") {
    s.done = true;
    ({ outcome, pay } = settle(s));
  } else if (game === "bj_double") {
    if (s.p.length !== 2) return json({ ok: false, error: "double" }, 400);
    const w = await getWallet(uid, at);
    if (w.usd < s.bet) return json({ ok: false, error: "poor" }, 400);
    extra = s.bet;
    s.bet = s.bet * 2;
    s.p.push(s.deck.pop());
    s.done = true;
    if (handVal(s.p) > 21) outcome = "bust";
    else ({ outcome, pay } = settle(s));
  } else {
    return json({ ok: false, error: "game" }, 400);
  }
  if (!(await putSession(uid, at, s, sess.upd))) return json({ ok: false, error: "busy" }, 409);
  const r = await adjust(uid, pay - extra, extra);
  if (!r) throw new Error("poor after claim");
  return json(view(s, outcome, pay, r.usd));
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  try {
    const tok = (req.headers.get("authorization") || "").replace(/^Bearer /i, "");
    const uid = await verifyToken(tok);
    const { game, bet, choice, bets } = await req.json();
    const g = String(game);
    if (g === "bj_hit" || g === "bj_stand" || g === "bj_double") return await blackjack(uid, g, 0);
    if (g === "roulette_multi") return await rouletteMulti(uid, bets);
    const b = Math.floor(Number(bet));
    if (!(b >= MINBET && b <= MAXBET)) return json({ ok: false, error: "bet" }, 400);
    if (g === "bj_deal") return await blackjack(uid, g, b);
    const res = play(g, String(choice || ""));
    if (!res) return json({ ok: false, error: "game" }, 400);
    const pay = Math.min(Math.floor(b * res.mult), b * 500);
    const r = await adjust(uid, pay - b, b);
    if (!r) return json({ ok: false, error: "poor" }, 400);
    return json({ ok: true, result: res.detail, mult: res.mult, pay, usd: r.usd });
  } catch (e) {
    console.error(String(e));
    return json({ ok: false, error: "server" }, 500);
  }
});
