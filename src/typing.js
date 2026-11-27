export const WORDS = 'the of and to in is you that it he was for on are as with his they at be this from have or by one had not but what all were when we there can an your which their said if do will each about how up out them then she many some so these would other into has more her two like him see time could no make than first been its who now people my made over did down only way find use may water long little very after words called just where most know get through back much before go good new write our me man too any day same right look think also around another came come work three word must because does part even place well such here take why help put different away again off went old number great tell men say small every found still between name should home big give air line set own under read last never us left end along while might next sound below saw something thought both few those always looked show large often together asked house don\'t world going want school important until form food keep children feet land side without boy once animals life enough took sometimes four head above kind began almost live page got earth need far hand high year mother light country father let night picture being study second soon story since white ever paper hard near sentence better best across during today however sure knew try told young sun thing whole hear example heard several change answer room sea against top turned learn point city play toward five using himself usually'.split(' ');

export function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export function makeText(seed, count = 25, pool = WORDS) {
  const r = rng(seed), out = [];
  for (let i = 0; i < count; i++) out.push(pool[Math.floor(r() * pool.length)]);
  return out.join(' ');
}

// Words containing the weak keys come first in a drill; weights are error counts per character.
export function drillText(seed, weak, count = 25) {
  const keys = Object.entries(weak).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k]) => k);
  if (!keys.length) return makeText(seed, count);
  const pool = WORDS.filter((w) => keys.some((k) => w.includes(k)));
  return makeText(seed, count, pool.length >= 5 ? pool : WORDS);
}

export function createSession(target) { return { target, typed: '', errors: {}, mistakes: 0, startedAt: null, endedAt: null }; }

// Apply one keystroke. Backspace removes the last character; a wrong key still advances so errors stay visible.
export function press(s, key, now) {
  if (s.endedAt) return s;
  const next = { ...s, errors: { ...s.errors } };
  if (next.startedAt === null) next.startedAt = now;
  if (key === 'Backspace') { next.typed = s.typed.slice(0, -1); return next; }
  if (key.length !== 1) return s;
  const i = s.typed.length, want = s.target[i];
  if (key !== want) { next.mistakes++; next.errors[want] = (next.errors[want] ?? 0) + 1; }
  next.typed = s.typed + key;
  if (next.typed.length >= s.target.length) next.endedAt = now;
  return next;
}

export function correctChars(s) { let n = 0; for (let i = 0; i < s.typed.length; i++) if (s.typed[i] === s.target[i]) n++; return n; }

export function stats(s, now) {
  const end = s.endedAt ?? now, minutes = s.startedAt === null ? 0 : Math.max((end - s.startedAt) / 60000, 1e-9);
  const correct = correctChars(s), total = s.typed.length;
  return {
    wpm: minutes ? Math.round((correct / 5 / minutes) * 10) / 10 : 0,
    rawWpm: minutes ? Math.round((total / 5 / minutes) * 10) / 10 : 0,
    accuracy: total ? Math.round((1 - s.mistakes / (total + 0)) * 1000) / 10 : 100,
    done: s.endedAt !== null,
  };
}

export function weakKeys(errors, n = 5) { return Object.entries(errors).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).slice(0, n); }
