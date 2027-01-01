'use strict';
/* مربی انگلیسی: تکرار با فاصله + قوانین سخت + بازی‌هایی که نمی‌شود گولشان زد */

// ---------- ابزارها ----------
const DAY = 864e5, HOUR = 36e5;
const KEY = 'englishCoach.v1';
const CACHE_NAME = 'english-coach-v33';
const $app = () => document.getElementById('app');
const nf = n => Number(n).toLocaleString('fa-IR');
const pct = x => nf(Math.round(x * 100)) + '٪';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (a, n) => shuffle(a).slice(0, n);
const one = a => a[Math.floor(Math.random() * a.length)];
const pad = n => String(n).padStart(2, '0');
function dayKey(t = Date.now()) { const d = new Date(t); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
function keyDate(k) { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); }
function addDays(k, n) { const d = keyDate(k); d.setDate(d.getDate() + n); return dayKey(d.getTime()); }
function daysBetween(a, b) { return Math.round((keyDate(b) - keyDate(a)) / DAY); }
function fmtWait(ms) { const t = Math.max(1, Math.ceil(ms / 6e4)), h = Math.floor(t / 60), m = t % 60; return h ? `${nf(h)} ساعت و ${nf(m)} دقیقه` : `${nf(m)} دقیقه`; }
const WEEKDAYS = ['یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه', 'شنبه'];

function lev(a, b) {
  const m = a.length, n = b.length; const d = Array.from({ length: m + 1 }, (_, i) => [i]);
  for (let j = 1; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[m][n];
}
const norm = s => String(s).toLowerCase().replace(/[’']/g, "'").replace(/[^a-z' ]/g, '').replace(/\s+/g, ' ').trim();
// املای دقیق لازم است؛ برای کلمه‌های بلند یک غلط تایپی «نزدیک» حساب می‌شود (درست، ولی سخت)
function checkTyped(input, answer, lenient, normalizeAnswer = norm) {
  const a = normalizeAnswer(input), b = normalizeAnswer(answer);
  if (!a) return 'bad';
  if (a === b) return 'ok';
  const d = lev(a, b);
  if (b.length >= 5 && d === 1) return 'near';
  if (lenient && b.length >= 9 && d === 2) return 'near';
  return 'bad';
}

// ---------- محتوا ----------
const UNITS = [], CARDS = {};
STAGES.forEach(st => st.units.forEach(u => { u.stage = st; u.cards.forEach(c => { c.unit = u.id; CARDS[c.id] = c; }); UNITS.push(u); }));
const WORD_CARDS = Object.values(CARDS).filter(c => c.type === 'word');
const isVocab = c => c.type === 'word' && c.kind !== 'chunk';
const VOCAB_CARDS = WORD_CARDS.filter(isVocab);
const COMMON_WORDS = [...BASE_WORDS.keys()].map(en => CARDS['W_' + en]).filter(Boolean);
const LETTER_CARDS = Object.values(CARDS).filter(c => c.type === 'letter');
const deckEnglish = s => String(s).toLowerCase().replace(/’/g, "'").replace(/[^a-z0-9'\s-]/g, ' ').replace(/\s+/g, ' ').trim();
const deckPair = c => `${deckEnglish(c.en)}\n${c.fa.trim().replace(/\s+/g, ' ').replace(/ي/g, 'ی').replace(/ك/g, 'ک')}`;
function deckTextCard(id, en, fa, ex = '', exFa = '') {
  return { id, en, fa, ex, exFa, type: 'word', kind: /\s/.test(en) ? 'chunk' : 'vocab', deckText: true };
}
const makeDeckWords = words => words.map(([en, fa, ex, exFa]) => deckTextCard(`D_word_${en}`, en, fa, ex, exFa));
const VERB_DECK_WORDS = makeDeckWords(DECK_VERBS);
const STRUCTURE_DECK_WORDS = makeDeckWords(DECK_STRUCTURE_WORDS);
const BASIC_DECK_WORDS = makeDeckWords(DECK_BASIC_WORDS);
const EXTRA_WORDS = makeDeckWords(DECK_WORDS);
const ALL_DECK_WORDS = [...VERB_DECK_WORDS, ...STRUCTURE_DECK_WORDS, ...BASIC_DECK_WORDS, ...EXTRA_WORDS];
const EXTRA_SENTENCES = DECK_SENTENCES.map(([en, fa]) => deckTextCard(`D_sentence_${deckEnglish(en)}`, en, fa));
const GRAMMAR_CARDS = DECK_GRAMMAR.flatMap(r => r.exercises.map(([en, fa, gap, opts], i) =>
  ({ id: `D_gram_${r.id}_${i + 1}`, type: 'gram', en, fa, gap, opts, deckText: true, deckRule: r })));
const GRAMMAR_FIRST = DECK_GRAMMAR.map(r => GRAMMAR_CARDS.find(c => c.deckRule === r));
const PRACTICE_CARDS = new Map(UNITS.flatMap(u => (u.practice || []).map(c => [c.id, c])));
const DECK_CONTENT = new Map([...ALL_DECK_WORDS, ...EXTRA_SENTENCES, ...GRAMMAR_CARDS, ...PRACTICE_CARDS.values()].map(c => [c.id, c]));
const TEXT_CARDS = [...WORD_CARDS, ...Object.values(CARDS).filter(c => c.type === 'gram'), ...DECK_CONTENT.values()];
const deckCard = id => CARDS[id] || DECK_CONTENT.get(id) || S.personalCards[id];
const basicVerbs = new Set('have go come want like eat drink see know do make say get give take live work love need open close bring put ask tell look find learn wash wait run sit stand stop start try stay leave meet'.split(' '));
const structureWords = new Set('i you he she it we they am is are this that a an the and not my your can in on at for from with to of what where when who why how some there before after'.split(' '));
const VERB_SUGGESTIONS = [...VERB_DECK_WORDS, ...[...COMMON_WORDS, ...BASIC_DECK_WORDS].filter(c => basicVerbs.has(deckEnglish(c.en)))];
const STRUCTURE_SUGGESTIONS = [...STRUCTURE_DECK_WORDS, ...[...COMMON_WORDS, ...BASIC_DECK_WORDS].filter(c => structureWords.has(deckEnglish(c.en)))];

// ---------- وضعیت ----------
function fresh() {
  return { v: 1, setup: null, cards: {}, log: {}, unitPass: {}, unitFail: {}, levelTests: [],
    games: { speed: [], match: [], dict: [] }, freezes: 0, bestStreak: 0, lastOpen: null, comeback: 0, mnem: {}, achieved: {}, seen: {}, practice: {}, wordChecks: {}, wordRounds: {},
    personalCards: {}, practiceDeck: {}, deckSuggestions: null };
}
// ادغام امن: فیلدهای جاافتاده یا خراب از حالت تازه پر می‌شوند (برای فایل پشتیبان ناقص)
function normalize(s) {
  if (!s || typeof s !== 'object' || s.v !== 1) return null;
  const f = fresh(), out = Object.assign({}, f, s);
  for (const k of Object.keys(f)) {
    const d = f[k];
    if (Array.isArray(d)) { if (!Array.isArray(s[k])) out[k] = d; }
    else if (d && typeof d === 'object') out[k] = Object.assign({}, d, (s[k] && typeof s[k] === 'object' && !Array.isArray(s[k])) ? s[k] : {});
  }
  for (const g of Object.keys(f.games)) if (!Array.isArray(out.games[g])) out.games[g] = [];
  out.personalCards = Object.fromEntries(Object.entries(out.personalCards).flatMap(([id, c]) =>
    /^M_\d+$/.test(id) && typeof c?.en === 'string' && typeof c?.fa === 'string' && deckEnglish(c.en) && c.fa.trim()
      ? [[id, deckTextCard(id, c.en.trim().slice(0, 180), c.fa.trim().slice(0, 180))]] : []));
  // کارت‌هایی که نسخه‌ی قبلی با جایابی ثبت کرده بود و هنوز مرور واقعی نشده‌اند
  for (const [id, c] of Object.entries(out.cards)) {
    const card = typeof CARDS !== 'undefined' && CARDS[id], up = card && out.unitPass[card.unit];
    if (c && up && up.placed && !('placed' in c) && c.state === 'review' && c.ivl === 30 && c.reps === 3 && !c.lapses && c.intro && Math.abs(c.intro - up.t) < 6e4) c.placed = true;
  }
  if (out.setup && (typeof out.setup !== 'object' || typeof out.setup.time !== 'string' || !/^\d\d?:\d\d$/.test(out.setup.time))) out.setup = null;
  if (out.setup) out.setup = Object.assign({ why: '', cue: '', pace: 'slow', target: 20 }, out.setup);
  return migrate(out);
}
// مسیر جدید (۱۴۰۵/۱۰): درس‌های گفت‌وگوی آغازین قبل از الفبا اضافه شد.
// کسی که الفبا را در نسخه‌ی قبلی کامل کرده بود به درس اول برنمی‌گردد؛
// کارت‌های تازه‌ی آن درس‌ها کم‌کم به‌عنوان کارت جدید برایش می‌آیند.
function migrate(st) {
  // فقط شش درس پیش از الفبا بخشی از انتقال نسخه‌ی قدیمی بودند.
  for (const u of STAGES.find(s => s.id === 's0b').units) {
    if (st.unitPass[u.id]?.migrated !== true) continue;
    delete st.unitPass[u.id];
    delete st.achieved.starter;
  }
  if (st.path === 2) return st;
  const alphabetDone = STAGES.find(s => s.id === 's1').units.every(u => st.unitPass[u.id]);
  if (alphabetDone) for (const u of STAGES.find(s => s.id === 's0').units) {
    if (!st.unitPass[u.id]) st.unitPass[u.id] = { t: Date.now(), score: 1, migrated: true };
  }
  st.path = 2;
  return st;
}
function load() { try { const s = normalize(JSON.parse(localStorage.getItem(KEY))); if (s) return s; } catch (e) {} return Object.assign(fresh(), { path: 2 }); }
let S = load(); if (S.setup) localStorage.setItem(KEY, JSON.stringify(S));
function save() { localStorage.setItem(KEY, JSON.stringify(S)); if (typeof syncReminder === 'function') syncReminder(); }
const startEase = () => (S.setup && S.setup.pace === 'slow') ? 2.1 : 2.4;
function cs(id) { return S.cards[id] || (S.cards[id] = { state: 'new', due: 0, ivl: 0, ease: startEase(), reps: 0, lapses: 0, intro: 0 }); }
const stateOf = id => (S.cards[id] ? S.cards[id].state : 'new');
function todayLog() { const k = dayKey(); return S.log[k] || (S.log[k] = { ans: 0, first: 0, firstOk: 0, revFirst: 0, revOk: 0, newc: 0, met: false }); }

const PACES = { slow: { n: 5, t: 'آرام', d: '۵ کلمه‌ی جدید در روز. برای کسی که دیر یاد می‌گیرد بهترین انتخاب است.' },
  normal: { n: 8, t: 'معمولی', d: '۸ کلمه‌ی جدید در روز.' }, fast: { n: 12, t: 'تند', d: '۱۲ کلمه‌ی جدید در روز. فقط اگر هر روز ۳۰ دقیقه وقت داری.' } };
const TARGETS = { 20: 'سبک (حدود ۱۰ دقیقه)', 30: 'معمولی (حدود ۱۵ دقیقه)', 50: 'جدی (حدود ۲۵ دقیقه)' };

function target() { const t = S.setup ? S.setup.target : 30; return S.comeback > 0 ? Math.ceil(t / 2) : t; }

// روز جدید: یخ‌زدگی رکورد و حالت بازگشت
function rollover() {
  const today = dayKey();
  if (!S.lastOpen) { S.lastOpen = today; save(); return; }
  if (S.lastOpen === today) return;
  const gap = daysBetween(S.lastOpen, today);
  let usedFreeze = 0;
  for (let i = 0; i < gap; i++) {
    const d = addDays(S.lastOpen, i), L = S.log[d];
    if (L && (L.met || L.frozen)) continue;
    if (S.freezes > 0) { S.freezes--; usedFreeze++; S.log[d] = Object.assign(L || { ans: 0 }, { frozen: true }); }
  }
  // چند روز پشت سر هم هدف انجام نشده؟
  let miss = 0, d = addDays(today, -1);
  const start = dayKey(S.created || Date.now());
  const opened = S.lastOpen; // فقط روزهای بعد از آخرین باز کردن برنامه غیبت حساب می‌شوند
  while (miss < 365 && daysBetween(start, d) >= 0 && daysBetween(opened, d) > 0) { const L = S.log[d]; if (L && (L.met || L.frozen || L.ans > 0)) break; miss++; d = addDays(d, -1); }
  if (miss >= 2) { S.comeback = 2; S.comebackNote = miss; }
  if (usedFreeze) S.freezeNote = usedFreeze;
  S.lastOpen = today; save();
}

function streak() {
  let n = 0, d = dayKey();
  if (S.log[d] && S.log[d].met) n++;
  d = addDays(d, -1);
  for (;;) { const L = S.log[d]; if (L && (L.met || L.frozen)) { if (L.met) n++; d = addDays(d, -1); } else break; }
  return n;
}

function checkGoal() {
  const L = todayLog();
  if (L.met || L.ans < target()) return;
  L.met = true;
  if (S.comeback > 0) S.comeback--;
  const s = streak();
  S.bestStreak = Math.max(S.bestStreak || 0, s);
  toast('🎯 هدف امروز انجام شد!');
  if (s > 0 && s % 7 === 0 && S.freezes < 2) { S.freezes++; setTimeout(() => toast('❄️ یک «یخ رکورد» گرفتی: اگر یک روز جا بماند، رکوردت نمی‌سوزد.'), 1800); }
}

function recentAcc() {
  let n = 0, ok = 0;
  for (let i = 0; i < 7; i++) { const L = S.log[addDays(dayKey(), -i)]; if (L) { n += L.revFirst || 0; ok += L.revOk || 0; } }
  return n >= 15 ? ok / n : null;
}

function newAllowance() {
  let n = PACES[S.setup.pace].n;
  if (S.comeback > 0) n = Math.ceil(n / 2);
  const acc = recentAcc();
  if (acc !== null) { if (acc < 0.65) n = 0; else if (acc < 0.8) n = Math.ceil(n / 2); else if (acc >= 0.92) n += 2; }
  return Math.max(0, n - todayLog().newc);
}
function newReason() {
  const acc = recentAcc();
  if (acc !== null && acc < 0.65) return 'دقتت در مرورهای ۷ روز اخیر زیر ۶۵٪ است، پس امروز «روز تثبیت» است و کلمه‌ی جدید نداری.';
  if (acc !== null && acc < 0.8) return 'دقتت زیر ۸۰٪ است، پس کلمه‌های جدید امروز نصف شده‌اند.';
  return '';
}

const dueCards = () => Object.keys(S.cards).filter(id => deckCard(id) && S.cards[id].state !== 'new' && S.cards[id].due <= Date.now()).sort((a, b) => S.cards[a].due - S.cards[b].due);
const currentUnit = () => UNITS.find(u => !S.unitPass[u.id]);
const newCandidates = () => {
  // واحدهای قبول‌شده که کارت تازه گرفته‌اند (مثلاً جمله‌سازی که بعداً به درس‌ها اضافه شد) اول می‌آیند
  const mig = UNITS.filter(u => S.unitPass[u.id]).flatMap(u => u.cards.filter(c => stateOf(c.id) === 'new'));
  if (mig.length) return mig;
  const u = currentUnit(); return u ? u.cards.filter(c => stateOf(c.id) === 'new') : [];
};
const alphabetPassed = () => { const a = STAGES.find(st => st.id === 's1'); return !a || a.units.every(u => S.unitPass[u.id]); };
const learnedWords = () => VOCAB_CARDS.filter(c => stateOf(c.id) === 'review').length;
const learnedCards = () => Object.keys(S.cards).filter(id => deckCard(id) && S.cards[id].state === 'review').length;
const strongCards = () => Object.keys(S.cards).filter(id => deckCard(id) && S.cards[id].state === 'review' && S.cards[id].ivl >= 21 && !S.cards[id].placed).length;
const introducedWords = () => VOCAB_CARDS.filter(c => stateOf(c.id) !== 'new');

function unitTestStatus(u) {
  const left = u.cards.filter(c => stateOf(c.id) === 'new').length;
  if (left) return { ready: false, why: `هنوز ${nf(left)} کارت از این واحد را ندیده‌ای.` };
  const lastIntro = Math.max(...u.cards.map(c => cs(c.id).intro || 0));
  const until = Math.max(lastIntro + 12 * HOUR, (S.unitFail[u.id] || 0) + 12 * HOUR);
  if (Date.now() < until) return { ready: false, wait: until - Date.now(),
    why: S.unitFail[u.id] && S.unitFail[u.id] + 12 * HOUR === until ? 'بعد از رد شدن باید ۱۲ ساعت صبر کنی و مرور کنی.' : 'آزمون باید حافظه‌ی واقعی را بسنجد، نه حافظه‌ی چنددقیقه‌ای. ۱۲ ساعت بعد از دیدن آخرین کارت باز می‌شود.' };
  return { ready: true };
}

// ---------- صدا ----------
let VOICE = null;
function pickVoice() { if (!('speechSynthesis' in window)) return; const vs = speechSynthesis.getVoices(); VOICE = vs.find(v => /en[-_]US/i.test(v.lang)) || vs.find(v => /^en/i.test(v.lang)) || null; }
if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
function speak(t, slow) {
  if (!('speechSynthesis' in window) || !t) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(t); u.lang = 'en-US'; if (VOICE) u.voice = VOICE;
  u.rate = slow ? 0.55 : 0.85; speechSynthesis.speak(u);
}
const spoken = c => c.type === 'letter' ? c.say : (c.type === 'word' || c.type === 'gram') ? c.en : '';

// ---------- قانون ضدتقلب: بیرون رفتن از صفحه ----------
let ACTIVE = null; // {onLeave}
document.addEventListener('visibilitychange', () => {
  if (document.hidden && ACTIVE) { ACTIVE.left = true; }
  if (!document.hidden && ACTIVE && ACTIVE.left) { const a = ACTIVE; ACTIVE = null; a.onLeave(); }
});

let TIMER = null;
function clearTimer() { if (TIMER) { clearInterval(TIMER); TIMER = null; } }

function toastAdded(cards) {
  const n = cards.filter(addDeckCard).length;
  if (n) toast(`${nf(n)} کارت از این بازی برای مرور به لایتنر اضافه شد.`);
}
function toast(msg) {
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
  document.body.appendChild(t); setTimeout(() => t.classList.add('show'), 20);
  setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 400); }, 3200);
}


// پنجره‌ی تأیید داخل صفحه (confirm مرورگر در بعضی محیط‌ها مسدود است)
function ask(msg, yes = 'بله', no = 'نه') {
  return new Promise(res => {
    const w = document.createElement('div'); w.className = 'modal';
    w.innerHTML = `<div class="mbox"><p>${esc(msg)}</p><div class="mbtns"><button class="primary" data-a="1">${esc(yes)}</button><button class="ghost" data-a="0">${esc(no)}</button></div></div>`;
    document.body.appendChild(w);
    w.onclick = e => { const b = e.target.closest('[data-a]'); if (!b) return; w.remove(); res(b.dataset.a === '1'); };
  });
}
// فرم‌ها بدون ارسال واقعی کار می‌کنند (در محیط sandbox ارسال فرم ممکن است مسدود باشد)
function runForm(form) { if (!form.reportValidity()) return; if (form.onsubmit) form.onsubmit({ preventDefault() {}, target: form }); }
document.addEventListener('click', e => { const b = e.target.closest('form button'); if (!b || b.type === 'button') return; e.preventDefault(); runForm(b.form); }, true);
document.addEventListener('keydown', e => { if (e.key !== 'Enter' || e.isComposing) return; const i = e.target.closest('form input'); if (!i || i.type === 'checkbox') return; e.preventDefault(); runForm(i.form); }, true);

// ---------- ساخت سؤال ----------
const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const tokens = s => String(s).replace(/[.,!?]/g, '').split(/\s+/).filter(Boolean);
// کلمه‌ی جای خالی را در جمله (بعد از esc) با html جایگزین می‌کند
function markGap(en, gap, html, flags) {
  const re = new RegExp(`(^|[^A-Za-z’'])${escRe(gap)}(?=[^A-Za-z’']|$)`, flags);
  const match = re.exec(en);
  if (!match) return esc(en);
  return esc(en.slice(0, match.index) + match[1]) + html + esc(en.slice(match.index + match[0].length));
}
// پررنگ کردن کلمه‌های قاعده در مثال‌ها
function hl(en, words) {
  if (!words || !words.length) return esc(en);
  const re = new RegExp(`(^|[^A-Za-z’'])(${words.slice().sort((a, b) => b.length - a.length).map(w => escRe(esc(w))).join('|')})(?=[^A-Za-z’']|$)`, 'g');
  return esc(en).replace(re, (m, p, w) => `${p}<b class="hl">${w}</b>`);
}
const unitOf = card => card.unit && UNITS.find(u => u.id === card.unit);
function distractors(card, n, key) {
  const same = card.type === 'word' ? (card.kind === 'chunk' ? WORD_CARDS.filter(c => c.kind === 'chunk') : VOCAB_CARDS) : LETTER_CARDS;
  const pool = shuffle(same.filter(c => c.id !== card.id));
  pool.sort((a, b) => (b.unit === card.unit) - (a.unit === card.unit));
  const out = [], seen = new Set([card[key]]);
  for (const c of pool) { if (!seen.has(c[key])) { seen.add(c[key]); out.push(c); } if (out.length >= n) break; }
  return shuffle(out);
}

function buildQ(type, card, opt = {}) {
  const q = { type, card, mc: true };
  if (type === 'enfa') {
    q.prompt = `<div class="big en">${esc(card.en)}</div><div class="hint">معنی ${card.kind === 'chunk' ? 'این عبارت' : 'این واژه'} چیست؟</div>`;
    q.speak = card.en;
    q.choices = shuffle([card, ...distractors(card, 3, 'fa')]).map(c => ({ label: c.fa, correct: c.id === card.id }));
  } else if (type === 'audioEn') {
    q.prompt = `<div class="listen">🔊</div><div class="hint">گوش کن و کلمه‌ای را که شنیدی انتخاب کن.</div>`;
    q.speak = card.en; q.audioOnly = true;
    q.choices = shuffle([card, ...distractors(card, 3, 'en')]).map(c => ({ label: c.en, en: true, correct: c.id === card.id }));
  } else if (type === 'faType') {
    q.mc = false; q.answer = card.en;
    if (card.deckText) { q.normalizeAnswer = deckEnglish; q.strict = true; }
    q.prompt = `<div class="big">${esc(card.fa)}</div><div class="hint">انگلیسی‌اش را تایپ کن.</div>`;
  } else if (type === 'cloze') {
    const example = markGap(card.ex, card.en, '<span class="gap">_____</span>', 'i');
    if (example === esc(card.ex)) return buildQ('faType', card);
    q.mc = false; q.answer = card.en;
    q.prompt = `<div class="sent en">${example}</div><div class="hint">${esc(card.exFa)}</div><div class="hint">کلمه‌ی جاافتاده را تایپ کن.</div>`;
  } else if (type === 'dict') {
    q.mc = false; q.answer = card.en; q.speak = card.en; q.audioOnly = true;
    if (card.deckText) { q.normalizeAnswer = deckEnglish; q.strict = true; }
    q.prompt = `<div class="listen">🔊</div><div class="hint">کلمه‌ای را که می‌شنوی تایپ کن.</div>`;
  } else if (type === 'hearLetter') {
    q.speak = card.say; q.audioOnly = true;
    q.prompt = `<div class="listen">🔊</div><div class="hint">اسم کدام حرف را شنیدی؟</div>`;
    q.choices = shuffle([card, ...distractors(card, 3, 'l')]).map(c => ({ label: c.l + ' ' + c.l.toLowerCase(), en: true, correct: c.id === card.id }));
  } else if (type === 'firstLetter') {
    q.speak = card.ex;
    const shown = card.ex.toLowerCase().startsWith(card.l.toLowerCase()) ? '_' + card.ex.slice(1) : card.ex.replace(new RegExp(card.l, 'i'), '_');
    q.prompt = `<div class="big en">${esc(shown)}</div><div class="hint">${esc(card.exFa)}. کدام حرف جا افتاده؟</div>`;
    q.choices = shuffle([card, ...distractors(card, 3, 'l')]).map(c => ({ label: c.l.toLowerCase(), en: true, correct: c.id === card.id }));
  } else if (type === 'gapPick') {
    q.prompt = `<div class="sent en">${markGap(card.en, card.gap, '<span class="gap">_____</span>')}</div><div class="hint">${esc(card.fa)}</div><div class="hint">کدام کلمه جای خالی را پر می‌کند؟</div>`;
    q.choices = shuffle([card.gap, ...card.opts]).map(w => ({ label: w, en: true, correct: w === card.gap }));
  } else if (type === 'build' || type === 'hearBuild') {
    q.mc = false; q.build = true; q.answer = card.en;
    const words = tokens(card.en), have = new Set(words.map(w => w.toLowerCase()));
    const extra = card.opts.flatMap(tokens).find(w => !have.has(w.toLowerCase()));
    const all = extra ? [...words, extra] : words;
    let t = shuffle(all); for (let k = 0; k < 6 && t.join(' ') === all.join(' '); k++) t = shuffle(all);
    q.tiles = t;
    if (type === 'hearBuild') { q.speak = card.en; q.audioOnly = true; q.prompt = `<div class="listen">🔊</div><div class="hint">جمله‌ای را که می‌شنوی با کلمه‌ها بساز.</div>`; }
    else q.prompt = `<div class="big">${esc(card.fa)}</div><div class="hint">این جمله را به انگلیسی بساز: کلمه‌ها را به ترتیب بزن.</div>`;
  } else if (type === 'trFa' || type === 'hearFa') {
    // معنی فارسی جمله را از بین جمله‌های دیگر همان درس انتخاب کن
    const pool = (unitOf(card) ? unitOf(card).practice : []).filter(c => c.id !== card.id && c.fa !== card.fa);
    q.choices = shuffle([card, ...pick(pool, 3)]).map(c => ({ label: c.fa, correct: c.id === card.id }));
    q.speak = card.en;
    if (type === 'hearFa') { q.audioOnly = true; q.prompt = `<div class="listen">🔊</div><div class="hint">گوش کن؛ معنی جمله کدام است؟</div>`; }
    else q.prompt = `<div class="sent en">${esc(card.en)}</div><div class="hint">معنی این جمله کدام است؟</div>`;
  } else if (type === 'trEn') {
    const pool = (unitOf(card) ? unitOf(card).practice : []).filter(c => c.id !== card.id && c.en !== card.en && c.fa !== card.fa);
    q.choices = shuffle([card, ...pick(pool, 3)]).map(c => ({ label: c.en, en: true, correct: c.id === card.id }));
    q.prompt = `<div class="big">${esc(card.fa)}</div><div class="hint">انگلیسی درست این جمله کدام است؟</div>`;
  } else if (type === 'correctPick') {
    // یک جمله‌ی درست و چند جمله‌ی غلط (با کلمه‌ی اشتباه در جای خالی)
    const bad = card.opts.map(o => card.en.replace(new RegExp(`(^|[^A-Za-z’'])${escRe(card.gap)}(?=[^A-Za-z’']|$)`), (m, p2) => p2 + o));
    q.choices = shuffle([card.en, ...bad]).map(t => ({ label: t, en: true, correct: t === card.en }));
    q.prompt = `<div class="hint">${esc(card.fa)}</div><div class="hint">کدام جمله‌ی انگلیسی درست است؟</div>`;
  } else if (type === 'typeGap') {
    q.mc = false; q.answer = card.gap; q.strict = true;
    q.prompt = `<div class="sent en">${markGap(card.en, card.gap, '<span class="gap">_____</span>')}</div><div class="hint">${esc(card.fa)}</div><div class="hint">کلمه‌ی جاافتاده را تایپ کن.</div>`;
  } else if (type === 'pairHear') {
    const w = opt.which || one(['a', 'b']);
    q.speak = card[w]; q.audioOnly = true;
    q.prompt = `<div class="listen">🔊</div><div class="hint">کدام کلمه را شنیدی؟ (اگر لازم است دوباره گوش بده)</div>`;
    q.choices = shuffle([{ label: card.a, sub: card.aFa, en: true, correct: w === 'a' }, { label: card.b, sub: card.bFa, en: true, correct: w === 'b' }]);
  }
  if (card.deckRule && q.prompt) q.prompt += `<details class="deck-example"><summary>یادآوری قاعده</summary><small>${esc(card.deckRule.title)}: ${esc(card.deckRule.tip)}</small></details>`;
  return q;
}

function canTypeEnglish(card) {
  if (card.deckText) return alphabetPassed();
  if (!card.unit || !card.unit.startsWith('f0_')) return true;
  const alphabet = STAGES.find(st => st.id === 's1');
  return !alphabet || alphabet.units.every(u => S.unitPass[u.id]);
}

function chooseType(card, item) {
  if (card.type === 'letter') return item.tries === 0 && item.isNew ? 'firstLetter' : one(['hearLetter', 'firstLetter', 'hearLetter']);
  if (card.type === 'pair') return 'pairHear';
  if (card.type === 'gram') {
    const g = !!card.gap;
    if (item.wrong) return 'build';
    if (card.deckText && g && item.tries === 0 && cs(card.id).reps === 0) return 'gapPick';
    if (item.isNew) return item.tries === 0 && g ? 'gapPick' : 'build';
    if (cs(card.id).reps <= 1) return g ? one(['gapPick', 'build']) : 'build';
    return one(g ? ['build', 'hearBuild', 'gapPick', 'build'] : ['build', 'hearBuild', 'build']);
  }
  const c = cs(card.id);
  // تا وقتی الفبا درس داده نشده، از زبان‌آموز صفر تایپ انگلیسی نخواه.
  if (card.deckText && !('speechSynthesis' in window)) return canTypeEnglish(card) && item.tries ? 'faType' : 'enfa';
  if (card.deckText && c.state === 'learning' && !item.wrong) return item.tries ? 'audioEn' : 'enfa';
  if (!canTypeEnglish(card)) return one(['enfa', 'audioEn']);
  if (item.wrong) return 'faType';
  // جمله‌ی کامل جای خالی ندارد: برای عبارت‌ها پرکردن جای خالی معنی ندارد
  if (card.kind === 'chunk') return item.isNew ? (item.tries === 0 ? 'enfa' : 'audioEn') : one(['faType', 'audioEn', 'faType']);
  if (item.isNew) return item.tries === 0 ? 'enfa' : 'audioEn';
  if (c.lapses > 0 && c.reps < 3) return 'faType';
  if (c.reps <= 1) return one(['audioEn', 'faType']);
  return one(['faType', 'cloze', 'dict', 'faType']);
}

// ---------- نمایش یک سؤال (مشترک بین تمرین، آزمون و دیکته) ----------
// opts: {head, seconds, idkLabel, onAnswer({correct, near, ms, idk, left, timeout, typed, choice})}
function renderQ(q, opts) {
  clearTimer();
  const t0 = Date.now(); let done = false;
  const finish = r => { if (done) return; done = true; ACTIVE = null; clearTimer(); r.ms = Date.now() - t0; opts.onAnswer(r); };
  ACTIVE = { onLeave: () => { toast('🚫 از صفحه بیرون رفتی؛ این سؤال غلط حساب شد.'); finish({ correct: false, left: true }); } };
  const choices = q.mc ? q.choices.map((c, i) => `<button class="choice ${c.en ? 'en' : ''}" data-i="${i}"><span class="k">${nf(i + 1)}</span>${esc(c.label)}${c.sub ? `<small>${esc(c.sub)}</small>` : ''}</button>`).join('') : '';
  $app().innerHTML = `
    <div class="qwrap">
      ${opts.head || ''}
      ${opts.seconds ? '<div class="tbar"><i id="tfill"></i></div>' : ''}
      <div class="qcard">${q.prompt}
        ${q.speak ? `<div class="audio"><button id="play" class="ghost">🔊 دوباره</button><button id="slow" class="ghost">🐢 آهسته</button></div>` : ''}
      </div>
      ${q.mc ? `<div class="choices ${q.choices.length === 2 ? 'two' : ''}">${choices}</div>`
    : q.build ? `<div class="bline en" id="bl"></div><div class="tiles en" id="tl">${q.tiles.map((w, i) => `<button class="tile" data-i="${i}">${esc(w)}</button>`).join('')}</div>
      <div class="bbtns"><button class="ghost" id="bclr">پاک کردن</button><button class="primary" id="bsub">ثبت</button></div>`
    : `<form id="tf" class="typeform" autocomplete="off"><input id="ti" dir="ltr" lang="en" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="type here"><button class="primary">ثبت</button></form>`}
      <button id="idk" class="link">${opts.idkLabel || 'نمی‌دانم (صادقانه بهتر از حدس است)'}</button>
    </div>`;
  if (q.speak) { speak(q.speak); document.getElementById('play').onclick = () => speak(q.speak); document.getElementById('slow').onclick = () => speak(q.speak, true); }
  if (q.mc) {
    const btns = [...document.querySelectorAll('.choice')];
    const choose = i => { btns.forEach((b, j) => b.classList.add(q.choices[j].correct ? 'right' : j === i ? 'wrong' : 'dim')); finish({ correct: q.choices[i].correct, choice: i }); };
    btns.forEach(b => b.onclick = () => choose(+b.dataset.i));
    document.onkeydown = e => { const n = parseInt(e.key, 10); if (n >= 1 && n <= btns.length && !done) choose(n - 1); };
  } else if (q.build) {
    const line = [], bl = document.getElementById('bl'), pool = [...document.querySelectorAll('#tl .tile')];
    const draw = () => {
      bl.innerHTML = line.map((ti, k) => `<button class="tile" data-k="${k}">${esc(q.tiles[ti])}</button>`).join('');
      bl.querySelectorAll('.tile').forEach(b => b.onclick = () => { if (done) return; line.splice(+b.dataset.k, 1); draw(); });
      pool.forEach((b, i) => b.classList.toggle('used', line.includes(i)));
    };
    pool.forEach((b, i) => b.onclick = () => { if (done || line.includes(i)) return; line.push(i); draw(); });
    document.getElementById('bclr').onclick = () => { if (done) return; line.length = 0; draw(); };
    document.getElementById('bsub').onclick = () => {
      if (done || !line.length) return;
      const typed = line.map(i => q.tiles[i]).join(' ');
      const correct = norm(typed) === norm(tokens(q.answer).join(' '));
      bl.classList.add(correct ? 'right' : 'wrong');
      finish({ correct, typed });
    };
    document.onkeydown = null;
  } else {
    const ti = document.getElementById('ti'); setTimeout(() => ti.focus(), 50);
    document.getElementById('tf').onsubmit = e => {
      e.preventDefault(); if (!ti.value.trim()) return;
      let r = checkTyped(ti.value, q.answer, opts.lenient, q.normalizeAnswer); if (q.strict && r === 'near') r = 'bad';
      finish({ correct: r !== 'bad', near: r === 'near', typed: ti.value });
    };
    document.onkeydown = null;
  }
  document.getElementById('idk').onclick = () => finish({ correct: false, idk: true });
  if (opts.seconds) {
    const fill = document.getElementById('tfill'), total = opts.seconds * 1000;
    TIMER = setInterval(() => {
      const left = total - (Date.now() - t0);
      fill.style.width = Math.max(0, left / total * 100) + '%';
      if (left < total * 0.3) fill.classList.add('low');
      if (left <= 0) finish({ correct: false, timeout: true });
    }, 100);
  }
}

// ---------- جلسه‌ی تمرین روزانه ----------
let SES = null;
function studyItem(id, isNew = false) {
  const c = S.cards[id];
  const need = isNew ? 2 : c?.state === 'learning' ? (c.learnNeed ?? 2) : 1;
  return { id, isNew, need, wrong: false, tries: 0 };
}
function startStudy(queue, { mini = false, bonus = false, returnTo = 'home' } = {}) {
  SES = { queue, mini, bonus, returnTo, total: queue.length, done: 0, ok: 0, first: 0, rev: 0, revOk: 0, newLearned: 0, checked: false, dropped: 0, t0: Date.now() };
  nextItem();
}
function dailyOptions() {
  const cap = S.comeback > 0 ? 30 : 150;
  const due = dueCards(), candidates = newCandidates();
  const newCards = due.length <= cap ? candidates.slice(0, newAllowance()) : [];
  const L = todayLog(), left = L.ans && !L.met ? Math.max(0, target() - L.ans) : 0;
  const extra = !due.length && !newCards.length && left
    ? Object.keys(S.cards).filter(id => deckCard(id) && stateOf(id) === 'review').sort((a, b) => S.cards[a].due - S.cards[b].due)
    : [];
  return { cap, due, candidates, newCards, extra, left };
}

function startSession(mini) {
  rollover();
  const { cap, due, newCards, extra, left } = dailyOptions();
  let q = due.slice(0, cap).map(id => studyItem(id));
  let nw = newCards.map(c => studyItem(c.id, true));
  if (mini) { q = q.slice(0, 5); nw = q.length >= 5 ? [] : nw.slice(0, Math.min(2, 5 - q.length)); }
  const bonus = !mini && extra.length > 0;
  if (bonus) q = Array.from({ length: left }, (_, i) => studyItem(extra[i % extra.length]));
  if (!q.length && !nw.length) { toast('چیزی برای تمرین نمانده. برو سراغ بازی‌ها یا آزمون واحد.'); return; }
  startStudy(q.concat(nw), { mini, bonus });
}

function sesHead() {
  const L = todayLog();
  return `<div class="shead"><button class="ghost sm" id="quit">✕ خروج</button>
    <div class="sprog"><i style="width:${Math.min(100, SES.done / Math.max(1, SES.total) * 100)}%"></i></div>
    <span class="sm">${nf(L.ans)}/${nf(target())} 🎯</span></div>`;
}
function bindQuit() {
  const b = document.getElementById('quit'), session = SES;
  if (b) b.onclick = async () => {
    if (await ask('خروج؟ هر چه تا اینجا جواب داده‌ای ذخیره شده.', 'خروج', 'ادامه') && SES === session) {
      SES = null;
      go(session.returnTo);
    }
  };
}

function nextItem() {
  if (!SES.queue.length) return sessionSummary();
  const item = SES.queue[0];
  if (item.isNew && !SES.checked) {
    SES.checked = true;
    if (SES.rev >= 5 && SES.revOk / SES.rev < 0.7) {
      const before = SES.queue.length;
      SES.queue = SES.queue.filter(it => !(it.isNew && it.tries === 0 && stateOf(it.id) === 'new'));
      SES.dropped = before - SES.queue.length; SES.total -= SES.dropped;
      toast('دقت مرورهایت امروز زیر ۷۰٪ بود، پس کلمه‌ی جدید حذف شد. اول قدیمی‌ها محکم شوند.');
      return nextItem();
    }
  }
  const card = deckCard(item.id);
  if (item.isNew && stateOf(item.id) === 'new') {
    const u = unitOf(card);
    if (SES.returnTo !== 'words' && u && u.dialog && !S.seen[u.id]) return renderDialog(u, () => renderIntro(item, card));
    return renderIntro(item, card);
  }
  if (card.deckText && card.type === 'gram' && stateOf(item.id) === 'learning' && !S.cards[item.id].introSeen && item.tries === 0) return renderIntro(item, card);
  const q = buildQ(chooseType(card, item), card);
  renderQ(q, { head: sesHead(), onAnswer: r => afterAnswer(item, card, q, r) });
  bindQuit();
}

function wordMeanings(en) {
  const seen = new Set(), rows = [];
  for (const w of tokens(en)) {
    const k = w.toLowerCase(); if (seen.has(k)) continue; seen.add(k);
    const c = WORD_CARDS.find(x => x.kind !== 'chunk' && x.en && x.en.toLowerCase() === k);
    if (c) rows.push(`<div class="wrow"><button class="ghost sm" data-say="${esc(c.en)}">🔊</button><span class="en">${esc(c.en)}</span><span>${esc(c.fa)}</span></div>`);
  }
  return rows.length ? `<hr><div class="hint">معنی کلمه‌های این جمله</div>${rows.join('')}` : '';
}

function renderIntro(item, card) {
  ACTIVE = null; clearTimer(); document.onkeydown = null;
  let body = '';
  if (card.type === 'letter') body = `<div class="huge en">${card.l} ${card.l.toLowerCase()}</div><div class="hint">اسم حرف: <b class="en">${esc(card.say)}</b></div><div class="ex en">${esc(card.ex)}</div><div class="hint">${esc(card.exFa)}</div>`;
  else if (card.type === 'pair') body = `<div class="pair"><div><div class="big en">${esc(card.a)}</div><div>${esc(card.aFa)}</div><button class="ghost" data-say="${esc(card.a)}">🔊</button></div><div><div class="big en">${esc(card.b)}</div><div>${esc(card.bFa)}</div><button class="ghost" data-say="${esc(card.b)}">🔊</button></div></div><div class="tip">💡 ${esc(card.tip)}</div><div class="hint">چند بار گوش بده و بلند تکرار کن تا فرقشان را بشنوی.</div>`;
  else if (card.kind === 'chunk') body = `<div class="sent en">${esc(card.en)}</div><div class="big">${esc(card.fa)}</div><div class="hint">این عبارت را یک‌جا یاد بگیر؛ بعداً کلمه‌های مهمش را جداگانه مرور می‌کنی.</div>`;
  else if (card.type === 'gram') body = (card.deckRule ? gramBox(card.deckRule) : ruleBox(unitOf(card))) + `<hr><div class="hint">جمله‌ی این کارت</div><div class="sent en">${card.gap ? markGap(card.en, card.gap, `<b class="hl">${esc(card.gap)}</b>`) : esc(card.en)}</div><div class="big">${esc(card.fa)}</div>${card.deckText ? wordMeanings(card.en) : ''}
    <div class="hint">بعد از این، جای خالی پر می‌کنی و همین جمله را با کلمه‌ها می‌سازی.</div>`;
  else body = `<div class="sent en">${esc(card.ex)}</div><div class="hint">${esc(card.exFa)}</div><hr><div class="hint">واژه‌ی کلیدی این جمله</div><div class="big en">${esc(card.en)}</div><div class="big">${esc(card.fa)}</div><button class="ghost sm" data-say="${esc(card.ex)}">🔊 جمله را گوش بده</button>`;
  const lesson = card.unit && UNITS.find(u => u.id === card.unit);
  $app().innerHTML = `<div class="qwrap">${sesHead()}<div class="qcard intro"><div class="tag">${card.type === 'gram' ? 'قاعده و جمله‌سازی' : card.kind === 'chunk' ? 'عبارت تازه' : 'کارت واژه در جمله'}</div>
    ${SES.returnTo !== 'words' && lesson?.goal ? `<div class="notice"><b>هدف درس:</b> ${esc(lesson.goal)}</div>` : ''}${SES.returnTo !== 'words' && lesson?.note && card.type !== 'gram' ? `<div class="tip"><b>نکته:</b> ${esc(lesson.note)}</div>` : ''}${body}
    ${card.type !== 'pair' ? `<div class="audio"><button class="ghost" data-say="${esc(spoken(card))}">🔊 گوش بده</button><button class="ghost" data-slow="${esc(spoken(card))}">🐢 آهسته</button></div>` : ''}
    <div class="shadow">🗣️ بلند بگو، سه بار. (تقلید صدا یکی از بهترین راه‌های یادگیری تلفظ است.)</div>
    ${card.type === 'word' ? `<label class="mnem">ترفند حفظ کردن خودت (اختیاری)<input id="mn" placeholder="مثلاً: tired مثل «تایر پنچر» که خسته است" value="${esc(S.mnem[card.id] || '')}"></label>` : ''}
    </div><button class="primary wide" id="gotit">فهمیدم، امتحانم کن</button></div>`;
  bindQuit();
  document.querySelectorAll('[data-say]').forEach(b => b.onclick = () => speak(b.dataset.say));
  document.querySelectorAll('[data-slow]').forEach(b => b.onclick = () => speak(b.dataset.slow, true));
  speak(spoken(card) || card.a);
  document.getElementById('gotit').onclick = () => {
    const mn = document.getElementById('mn'); if (mn && mn.value.trim()) S.mnem[card.id] = mn.value.trim();
    const c = cs(card.id);
    if (c.state === 'new') { c.state = 'learning'; c.learnNeed = 2; c.intro = Date.now(); c.due = Date.now(); todayLog().newc++; }
    c.introSeen = true; save(); nextItem();
  };
}

// ---------- گفت‌وگو و قاعده‌ی درس ----------
function gramBox(r) {
  return `<div class="rule"><div class="rtitle">📐 ${esc(r.title)}</div><p>${esc(r.tip)}</p>
    <div class="rex">${r.examples.map(([e, f]) => `<div><span class="en">${esc(e)}</span><span class="hint">${esc(f)}</span></div>`).join('')}</div></div>`;
}
function ruleBox(u) {
  const r = u && u.rule; if (!r) return '';
  return `<div class="rule"><div class="rtitle">📐 ${esc(r.title)}</div>
    <div class="rex">${r.ex.map(([e, f]) => `<div><span class="en">${hl(e, r.hl)}</span><span class="hint">${esc(f)}</span></div>`).join('')}</div>
    <p>${esc(r.explain)}</p><div class="rbad">❌ <span class="en">${esc(r.bad)}</span></div><div class="rgood">✅ <span class="en">${esc(r.good)}</span></div></div>`;
}
function dialogHtml(u) {
  return `<div class="dlg">${u.dialog.map(([who, en, fa]) => `<div class="dl ${who === 'A' ? 'a' : 'b'}"><button class="ghost sm" data-say="${esc(en)}">🔊</button><div><div class="en">${esc(en)}</div><div class="hint">${esc(fa)}</div></div></div>`).join('')}</div>`;
}
// کل گفت‌وگو پشت سر هم؛ نفر دوم با صدای کمی بم‌تر تا دو نفر از هم جدا شوند
function playDialog(u, slow) {
  if (!('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  for (const [who, en] of u.dialog) {
    const t = new SpeechSynthesisUtterance(en); t.lang = 'en-US'; if (VOICE) t.voice = VOICE;
    t.rate = slow ? 0.55 : 0.85; t.pitch = who === 'A' ? 1.1 : 0.8; speechSynthesis.speak(t);
  }
}
function bindDialog(u) {
  document.querySelectorAll('[data-say]').forEach(b => b.onclick = () => speak(b.dataset.say));
  const pa = document.getElementById('pall'); if (pa) pa.onclick = () => playDialog(u);
  const ps = document.getElementById('pslow'); if (ps) ps.onclick = () => playDialog(u, true);
}
function renderDialog(u, next) {
  ACTIVE = null; clearTimer(); document.onkeydown = null;
  $app().innerHTML = `<div class="qwrap">${sesHead()}<div class="qcard intro"><div class="tag">گفت‌وگوی درس تازه</div>
    <div class="notice"><b>${esc(u.title)}</b>${u.goal ? ` · ${esc(u.goal)}` : ''}</div>
    <div class="hint">اول فقط گوش بده و ترجمه را ببین. لازم نیست حفظش کنی؛ عبارت‌ها، کلمه‌ها و قاعده‌اش را قدم‌به‌قدم یاد می‌گیری.</div>
    ${dialogHtml(u)}<div class="audio"><button class="ghost" id="pall">🔊 پخش کل گفت‌وگو</button><button class="ghost" id="pslow">🐢 آهسته</button></div>
    <div class="shadow">🗣️ یک بار دیگر گوش بده و هر جمله را بعد از شنیدن بلند تکرار کن.</div></div>
    <button class="primary wide" id="dgo">شروع درس</button></div>`;
  bindQuit(); bindDialog(u); playDialog(u);
  document.getElementById('dgo').onclick = () => { S.seen[u.id] = Date.now(); save(); if ('speechSynthesis' in window) speechSynthesis.cancel(); next(); };
}
const lessonNo = u => +String(u.id).replace(/^f0_/, '');
const lessonUnits = () => { const cur = currentUnit(); return UNITS.filter(u => u.dialog && (S.unitPass[u.id] || u === cur || S.seen[u.id])); };
let LESSON_ID = null;
function renderLesson() {
  const list = lessonUnits();
  const u = list.find(x => x.id === LESSON_ID) || list.find(x => x === currentUnit()) || list[list.length - 1];
  if (!u) return go('home');
  const words = u.cards.filter(c => c.type === 'word');
  $app().innerHTML = `<div class="page"><button class="ghost sm" id="back">→ برگشت</button><h2>📖 ${esc(u.title)}</h2>
    <div class="lessons">${list.map((x, i) => `<button class="chip ${x === u ? 'on' : ''}" data-l="${x.id}">درس ${nf(lessonNo(x))}</button>`).join('')}</div>
    ${u.goal ? `<div class="notice"><b>هدف درس:</b> ${esc(u.goal)}</div>` : ''}
    <section class="box"><div class="hint">گفت‌وگو</div>${dialogHtml(u)}<div class="audio"><button class="ghost" id="pall">🔊 پخش کل گفت‌وگو</button><button class="ghost" id="pslow">🐢 آهسته</button></div></section>
    <section class="box">${ruleBox(u)}</section>
    ${u.practice && u.practice.length ? `<button class="ghost wide" id="lspk">🎤 همین درس را بلند بگو</button>` : ''}
    ${u.practice && u.practice.length ? `<button class="primary wide" id="lprc">🔁 تمرین آزاد همین درس با جمله‌های دیگر</button>` : ''}
    <section class="box"><div class="hint">عبارت‌ها و کلمه‌ها</div>${words.map(c => `<div class="wrow"><button class="ghost sm" data-say="${esc(c.en)}">🔊</button><span class="en">${esc(c.en)}</span><span>${esc(c.fa)}</span></div>`).join('')}</section>
    ${u.note ? `<div class="tip"><b>نکته:</b> ${esc(u.note)}</div>` : ''}
  </div>${nav()}`;
  bindNav(); bindDialog(u);
  document.getElementById('back').onclick = () => go('home');
  const lp = document.getElementById('lprc'); if (lp) lp.onclick = () => practiceRound(u);
  const ls = document.getElementById('lspk'); if (ls) ls.onclick = () => speakMode(u);
  document.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { LESSON_ID = b.dataset.l; if ('speechSynthesis' in window) speechSynthesis.cancel(); renderLesson(); window.scrollTo(0, 0); });
}

function afterAnswer(item, card, q, r) {
  const slow = r.ms > (q.mc ? 9000 : q.build ? 30000 : 16000);
  item.tries++;
  const L = todayLog(); L.ans++;
  if (item.tries === 1) {
    L.first++; SES.first++; if (r.correct) { L.firstOk++; SES.ok++; }
    if (!item.isNew && !SES.bonus && stateOf(card.id) !== 'learning') { L.revFirst++; SES.rev++; if (r.correct) { L.revOk++; SES.revOk++; } }
  }
  SES.queue.shift();
  if (SES.bonus) SES.done++;
  else if (r.correct) {
    item.need--;
    if (item.need > 0) reinsert(item); else { finishCard(item, slow || r.near); SES.done++; }
  } else { item.wrong = true; item.need = Math.min(2, item.need + 1); reinsert(item); }
  if (!SES.bonus && S.cards[card.id]?.state === 'learning') S.cards[card.id].learnNeed = item.need;
  checkGoal(); save();
  if (r.correct) {
    if (r.near) return showFeedback(card, q, r, 'near');
    const session = SES;
    setTimeout(() => { if (SES === session) nextItem(); }, q.mc ? 650 : 250);
    if (!q.mc) flashOk();
  } else showFeedback(card, q, r, 'wrong');
}
function flashOk() { const el = document.querySelector('.qcard'); if (el) el.classList.add('okflash'); }
function reinsert(item) { const pos = Math.min(SES.queue.length, 3 + Math.floor(Math.random() * 3)); SES.queue.splice(pos, 0, item); }

function finishCard(item, hard) {
  const c = cs(item.id);
  delete c.placed; // اولین مرور واقعی: از این به بعد در شمارش «محکم» حساب می‌شود
  if (c.state === 'learning' || c.state === 'new') {
    delete c.learnNeed;
    c.state = 'review'; c.reps = 1; c.ivl = 1; SES.newLearned++;
  }
  else if (item.wrong) { c.lapses++; c.ease = Math.max(1.3, c.ease - 0.2); c.ivl = 1; c.reps = 1; }
  else if (hard) { c.ivl = Math.max(1, Math.round(c.ivl * 1.2)); c.ease = Math.max(1.3, c.ease - 0.15); c.reps++; }
  else { c.ivl = Math.max(c.ivl + 1, Math.round(c.ivl * c.ease)); c.reps++; }
  const fuzz = c.ivl > 3 ? 0.95 + Math.random() * 0.1 : 1;
  c.due = Date.now() + c.ivl * fuzz * DAY - 3 * HOUR;
}

// غلط: جواب درست + جمله + ترفند، و برای کلمه‌ها باید یک بار درستش را تایپ کنی
function showFeedback(card, q, r, kind) {
  document.onkeydown = null;
  const why = r.left ? 'از صفحه بیرون رفتی.' : r.timeout ? 'وقت تمام شد.' : r.idk ? 'اشکالی ندارد؛ صداقت کمک می‌کند برنامه دقیق‌تر بداند کجایی.' : '';
  let ans = '';
  if (card.type === 'word') ans = `<div class="huge en">${esc(card.en)}</div><div class="big">${esc(card.fa)}</div><div class="ex en">${esc(card.ex)}</div><div class="hint">${esc(card.exFa)}</div>${S.mnem[card.id] ? `<div class="tip">💡 ترفند خودت: ${esc(S.mnem[card.id])}</div>` : ''}`;
  else if (card.type === 'gram') { const u = unitOf(card); ans = `<div class="sent en">${card.gap ? markGap(card.en, card.gap, `<b class="hl">${esc(card.gap)}</b>`) : esc(card.en)}</div><div class="big">${esc(card.fa)}</div>${card.deckRule ? `<div class="tip">📐 ${esc(card.deckRule.title)}<div>${esc(card.deckRule.tip)}</div></div>` : u && u.rule ? `<div class="tip">📐 ${esc(u.rule.title)}<div>❌ <span class="en">${esc(u.rule.bad)}</span></div><div>✅ <span class="en">${esc(u.rule.good)}</span></div></div>` : ''}`; }
  else if (card.type === 'letter') ans = `<div class="huge en">${card.l} ${card.l.toLowerCase()}</div><div class="hint">اسم حرف: <b class="en">${esc(card.say)}</b> · <span class="en">${esc(card.ex)}</span> (${esc(card.exFa)})</div>`;
  else { const right = q.choices.find(c => c.correct); ans = `<div class="big en">${esc(right.label)}</div><div>${esc(right.sub)}</div><div class="tip">💡 ${esc(card.tip)}</div><div class="audio"><button class="ghost" data-say="${esc(card.a)}">🔊 ${esc(card.a)}</button><button class="ghost" data-say="${esc(card.b)}">🔊 ${esc(card.b)}</button></div>`; }
  const mustType = kind === 'wrong' && card.type === 'word' && canTypeEnglish(card);
  $app().innerHTML = `<div class="qwrap">${sesHead()}
    <div class="qcard fb ${kind}"><div class="tag">${kind === 'near' ? '✅ قبول، ولی املا دقیق نبود' : '❌ جواب درست'}</div>
    ${r.typed ? `<div class="hint">تو نوشتی: <span class="en strike">${esc(r.typed)}</span></div>` : ''}
    ${why ? `<div class="hint">${why}</div>` : ''}${ans}</div>
    ${mustType ? `<form id="fix" class="typeform"><input id="fi" dir="ltr" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="type: ${esc(card.en)}"><button class="primary">ادامه</button></form><div class="hint center">برای ادامه، کلمه‌ی درست را یک بار تایپ کن.${SES.bonus ? '' : ' این کارت چند دقیقه‌ی دیگر دوباره می‌آید.'}</div>`
    : `<button class="primary wide" id="cont">ادامه</button>`}</div>`;
  bindQuit();
  speak(card.type === 'word' || card.type === 'gram' ? card.en : card.type === 'letter' ? card.say : q.speak);
  document.querySelectorAll('[data-say]').forEach(b => b.onclick = () => speak(b.dataset.say));
  if (mustType) {
    const fi = document.getElementById('fi'); setTimeout(() => fi.focus(), 50);
    const normalizeAnswer = card.deckText ? deckEnglish : norm;
    document.getElementById('fix').onsubmit = e => { e.preventDefault(); if (normalizeAnswer(fi.value) === normalizeAnswer(card.en)) nextItem(); else { fi.value = ''; fi.classList.add('shake'); setTimeout(() => fi.classList.remove('shake'), 400); } };
  } else document.getElementById('cont').onclick = nextItem;
}

// «۵ دقیقه امروز»: ۸ کارت. اگر مرور نوبتی هست همان‌ها (اثر عادی)، وگرنه مرور سبک از کارت‌های قبلی بدون اثر روی برنامه
function startFive() {
  rollover();
  const { due, newCards } = dailyOptions();
  let q = due.slice(0, 8).map(id => studyItem(id));
  q = q.concat(newCards.slice(0, Math.max(0, Math.min(2, 8 - q.length))).map(c => studyItem(c.id, true)));
  let bonus = false;
  if (!q.length) {
    const ids = Object.keys(S.cards).filter(id => deckCard(id) && stateOf(id) === 'review').sort(() => Math.random() - 0.5).slice(0, 8);
    q = ids.map(id => studyItem(id)); bonus = true;
  }
  if (!q.length) { toast('هنوز کارتی برای مرور نداری. اول تمرین امروز را شروع کن.'); return; }
  startStudy(q, { mini: true, bonus });
}
// «اشتباه‌های من»: کارت‌هایی که بیشتر جوابشان غلط شده؛ مرور سبک بدون اثر روی برنامه
const myMistakes = () => Object.keys(S.cards).filter(id => S.cards[id].lapses > 0 && deckCard(id)).sort((a, b) => S.cards[b].lapses - S.cards[a].lapses);
function startMistakes() {
  const ids = myMistakes().slice(0, 10);
  if (!ids.length) { toast('هنوز اشتباهی ثبت نشده. 👏'); return; }
  startStudy(ids.sort(() => Math.random() - 0.5).map(id => studyItem(id)), { mini: true, bonus: true, returnTo: 'games' });
}
// گزارش هفتگی از داده‌های واقعی: ۷ روز اخیر در برابر ۷ روز قبلش
function weekReport() {
  const agg = off => { const r = { days: 0, met: 0, ans: 0, first: 0, ok: 0, newc: 0, prac: 0, spk: 0 };
    for (let i = 0; i < 7; i++) { const k = addDays(dayKey(), -(i + off)), L = S.log[k];
      if (L?.ans > 0) r.days++; if (L?.met) r.met++;
      if (L) { r.ans += L.ans || 0; r.first += L.first || 0; r.ok += L.firstOk || 0; r.newc += L.newc || 0; }
      r.prac += (S.practice && S.practice[k]) || 0; r.spk += (S.speak && S.speak[k]) || 0; }
    return r; };
  const a = agg(0), b = agg(7), acc = a.first ? a.ok / a.first : null, accB = b.first ? b.ok / b.first : null;
  const d = (x, y) => x === y ? '' : ` <span class="sm">(${x > y ? '▲' : '▼'} ${nf(Math.abs(x - y))} نسبت به هفتهٔ قبل)</span>`;
  const tip = !a.days ? 'این هفته هنوز تمرین نکرده‌ای. فقط ۵ دقیقه از خانه شروع کن.'
    : acc !== null && acc < 0.7 ? 'دقت پایین است؛ کلمهٔ جدید کمتر و مرور بیشتر.'
    : a.days < 4 ? 'کیفیت خوب است؛ فقط تعداد روزها کم است. هدف: ۵ روز از ۷.'
    : !a.spk ? 'این هفته بلند نگفته‌ای؛ یک دور تمرین گفتاری امتحان کن.' : 'هفتهٔ خوبی بود. همین روند را نگه دار.';
  return `<section class="box"><div class="hint">📊 گزارش هفته (۷ روز اخیر)</div><div class="stats3">
    <div><b>${nf(a.days)}</b><span>روز تمرین${d(a.days, b.days)}</span></div>
    <div><b>${nf(a.ans)}</b><span>پاسخ${d(a.ans, b.ans)}</span></div>
    <div><b>${acc === null ? '—' : pct(acc)}</b><span>دقت بار اول${accB !== null && acc !== null ? ` (هفتهٔ قبل ${pct(accB)})` : ''}</span></div></div>
    <p class="hint">✓ ${nf(a.met)} روز با هدف کامل · ${nf(a.newc)} کارت جدید · ${nf(a.prac)} جمله تمرین آزاد · ${nf(a.spk)} جمله گفتاری</p>
    <p>${tip}</p></section>`;
}

function sessionSummary() {
  ACTIVE = null; clearTimer(); document.onkeydown = null;
  const acc = SES.first ? SES.ok / SES.first : 0, L = todayLog();
  const tomorrow = Object.values(S.cards).filter(c => c.state !== 'new' && c.due <= Date.now() + DAY).length;
  const mins = Math.max(1, Math.round((Date.now() - SES.t0) / 6e4));
  const { due, newCards, extra, left } = dailyOptions();
  const { returnTo } = SES, home = returnTo === 'home';
  let msg = returnTo === 'words' ? `${nf(SES.newLearned)} واژه برای مرور زمان‌بندی شد.`
    : returnTo === 'leitner' && SES.bonus ? 'پاسخ‌ها در فعالیت امروز ثبت شدند. برنامهٔ مرور کارت‌ها طبق موعدشان ادامه دارد.'
    : SES.bonus ? 'مرور تکمیلی تمام شد.' : acc >= 0.9 ? 'عالی! حافظه‌ات دارد محکم می‌شود.' : acc >= 0.75 ? 'خوب بود. غلط‌ها همان جاهایی‌اند که داری یاد می‌گیری.' : 'امروز سخت بود و این طبیعی است. برنامه سرعت را خودش کم می‌کند تا جا بیفتد.';
  if (SES.mini && !L.met) msg = 'شروع کردی و همین مهم‌ترین قسمت بود. حالا که گرم شدی، یک دور کامل برو؟';
  $app().innerHTML = `<div class="page center">
    <div class="huge">${L.met ? '🎉' : '👍'}</div><h2>جلسه تمام شد</h2><p>${msg}</p>
    <div class="stats3"><div><b>${nf(SES.first)}</b><span>کارت</span></div><div><b>${pct(acc)}</b><span>دقت (اولین جواب)</span></div><div><b>${nf(SES.newLearned)}</b><span>کلمه‌ی جدید</span></div></div>
    <div class="goalbar"><i style="width:${Math.min(100, L.ans / target() * 100)}%"></i><span>هدف امروز: ${nf(Math.min(L.ans, target()))}/${nf(target())}</span></div>
    <p class="hint">${nf(mins)} دقیقه تمرین کردی · فردا حدود ${nf(tomorrow)} کارت برای مرور داری.</p>
    ${home && !L.met && (due.length || newCards.length || extra.length) ? `<button class="primary wide" id="again">${extra.length ? `مرور تکمیلی · ${nf(left)} پاسخ تا هدف` : 'یک دور دیگر'}</button>` : ''}
    <button class="ghost wide" id="home">${home ? 'برگشت به خانه' : returnTo === 'words' ? 'برگشت به واژه‌ها' : 'برگشت به جعبهٔ لایتنر'}</button></div>`;
  SES = null;
  const ag = document.getElementById('again'); if (ag) ag.onclick = () => startSession(false);
  document.getElementById('home').onclick = () => go(returnTo);
}

// ---------- آزمون واحد (دروازه‌ی واحد بعدی) ----------
let TEST = null;
function startUnitTest(u) {
  const items = shuffle(u.cards.flatMap(c => c.type === 'pair' ? [{ c, which: 'a' }, { c, which: 'b' }] : [{ c }]));
  items.forEach((it, i) => { it.type = it.c.type === 'letter' ? (i % 3 === 2 ? 'firstLetter' : 'hearLetter') : it.c.type === 'pair' ? 'pairHear' : it.c.type === 'gram' ? (i % 3 || !it.c.gap ? 'build' : 'gapPick') : !canTypeEnglish(it.c) ? (i % 2 ? 'audioEn' : 'enfa') : (i % 2 ? 'dict' : 'faType'); });
  TEST = { u, items, i: 0, res: [] };
  $app().innerHTML = `<div class="page"><h2>آزمون واحد: ${esc(u.title)}</h2><ul class="rules">
    <li>${nf(items.length)} سؤال، همه از کارت‌های همین واحد.</li><li>برای قبولی حداقل <b>۸۵٪</b> لازم است.</li>
    <li>برای هر سؤال وقت محدود داری. وقت که تمام شود، سؤال غلط حساب می‌شود.</li><li>اگر از صفحه بیرون بروی (مثلاً برای مترجم)، آن سؤال غلط حساب می‌شود.</li>
    <li>اگر رد شوی، کارت‌هایی که غلط زدی برمی‌گردند به مرور و ۱۲ ساعت بعد می‌توانی دوباره امتحان بدهی.</li></ul>
    <button class="primary wide" id="go">شروع</button><button class="ghost wide" id="back">بعداً</button></div>`;
  document.getElementById('go').onclick = unitQ;
  document.getElementById('back').onclick = () => go('home');
}
function unitQ() {
  if (TEST.i >= TEST.items.length) return unitResult();
  const it = TEST.items[TEST.i], q = buildQ(it.type, it.c, { which: it.which });
  renderQ(q, { head: `<div class="shead"><span>آزمون واحد</span><span>${nf(TEST.i + 1)}/${nf(TEST.items.length)}</span></div>`, seconds: q.mc ? 12 : q.build ? 35 : 20,
    onAnswer: r => { TEST.res.push({ c: it.c, ok: r.correct }); TEST.i++; setTimeout(unitQ, r.correct ? 350 : 900); } });
}
function unitResult() {
  const ok = TEST.res.filter(r => r.ok).length, score = ok / TEST.res.length, pass = score >= 0.85, u = TEST.u;
  const wrongIds = [...new Set(TEST.res.filter(r => !r.ok).map(r => r.c.id))];
  if (pass) { S.unitPass[u.id] = { t: Date.now(), score }; delete S.unitFail[u.id]; }
  else { S.unitFail[u.id] = Date.now(); }
  wrongIds.forEach(id => { const c = cs(id); c.ivl = 1; c.due = Date.now(); c.reps = Math.min(c.reps, 1); });
  save();
  const stageDone = pass && u.stage.units.every(x => S.unitPass[x.id]);
  $app().innerHTML = `<div class="page center"><div class="huge">${pass ? (stageDone ? '🏆' : '✅') : '⏳'}</div>
    <h2>${pass ? (stageDone ? 'مرحله کامل شد!' : 'قبول شدی!') : 'این بار نه'}</h2><p class="big">${pct(score)}</p>
    <p>${pass ? (UNITS.find(x => !S.unitPass[x.id]) ? 'واحد بعدی باز شد و از تمرین بعدی کلمه‌های جدیدش می‌آیند.' : 'همه‌ی واحدهای فعلی تمام شد!') : 'کارت‌هایی که غلط زدی برگشتند به مرور. ۱۲ ساعت دیگر دوباره امتحان بده.'}</p>
    ${wrongIds.length ? `<div class="wrongs">${wrongIds.map(id => { const c = CARDS[id]; return `<span class="chip en">${esc(c.en || c.l || c.a + '/' + c.b)}</span>`; }).join('')}</div>` : ''}
    <button class="primary wide" id="home">خانه</button></div>`;
  TEST = null;
  document.getElementById('home').onclick = () => go('home');
}

// ---------- آزمون جایابی (رد کردن واحدهای واقعاً بلد) ----------
let PLACE = null;
function placementIntro() {
  const first = UNITS.find(u => !S.unitPass[u.id]);
  if (!first) {
    $app().innerHTML = `<div class="page center"><h2>🎯 همه‌ی واحدها قبلاً رد شده‌اند</h2><p>برای مرور دوباره از تمرین روزانه استفاده کن.</p><button class="primary wide" id="home">خانه</button></div>`;
    document.getElementById('home').onclick = () => go('home'); return;
  }
  const fail = S.unitFail[first.id], failT = fail && (fail.t || fail);
  const failWait = typeof failT === 'number' ? failT + 12 * HOUR - Date.now() : 0;
  if (failWait > 0 || first.cards.some(c => stateOf(c.id) !== 'new')) {
    $app().innerHTML = `<div class="page center"><div class="huge">📝</div><h2>این واحد را داری یاد می‌گیری</h2><p>جایابی فقط برای رد کردن واحدهایی است که هنوز شروع نکرده‌ای. برای «${esc(first.title)}» از آزمون واحد در صفحه‌ی خانه استفاده کن${failWait > 0 ? ` (${fmtWait(failWait)} دیگر باز می‌شود)` : ''}.</p><button class="primary wide" id="home">خانه</button></div>`;
    document.getElementById('home').onclick = () => go('home'); return;
  }
  $app().innerHTML = `<div class="page"><button class="ghost sm" id="back">→ برگشت</button><h2>🎯 آزمون جایابی</h2>
    <p>از اولین واحدی که هنوز قبول نشده‌ای شروع می‌کنیم. در هر واحد چند سؤال می‌آید؛ برای رد کردنش باید حداقل ۸۵٪ درست جواب بدهی. آزمون در اولین واحدی که نیاز به تمرین دارد متوقف می‌شود.</p>
    <ul class="rules"><li>مرورهای قبلی پاک نمی‌شوند.</li><li>واحدهای قبول‌شده به‌عنوان کارت‌های مرور با فاصله‌ی طولانی ثبت می‌شوند.</li><li>اگر از صفحه بیرون بروی یا وقت سؤال تمام شود، آن سؤال غلط حساب می‌شود.</li></ul>
    <div class="notice">شروع از: ${esc(first.stage.title)} · ${esc(first.title)}</div>
    <button class="primary wide" id="go">شروع جایابی</button></div>`;
  document.getElementById('back').onclick = () => go('games');
  document.getElementById('go').onclick = startPlacement;
}
function startPlacement() {
  const units = UNITS.filter(u => !S.unitPass[u.id]);
  PLACE = { units, ui: 0, items: [], qi: 0, results: [] };
  placementUnit();
}
function placementUnit() {
  if (PLACE.ui >= PLACE.units.length) return placementDone();
  const u = PLACE.units[PLACE.ui];
  const chosen = pick(u.cards, Math.min(7, u.cards.length));
  PLACE.items = chosen.map((c, i) => ({ c, type: c.type === 'letter' ? (i % 2 ? 'firstLetter' : 'hearLetter') : c.type === 'pair' ? 'pairHear' : c.type === 'gram' ? (i % 3 || !c.gap ? 'build' : 'gapPick') : !canTypeEnglish(c) ? (i % 2 ? 'audioEn' : 'enfa') : (i % 3 === 0 ? 'enfa' : i % 3 === 1 ? 'faType' : 'dict') }));
  PLACE.qi = 0; PLACE.results = [];
  placementQ();
}
function placementQ() {
  if (PLACE.qi >= PLACE.items.length) return placementUnitResult();
  const u = PLACE.units[PLACE.ui], it = PLACE.items[PLACE.qi];
  const q = buildQ(it.type, it.c);
  renderQ(q, { lenient: true, seconds: q.mc ? 12 : q.build ? 35 : 22,
    head: `<div class="shead"><span>جایابی · ${esc(u.title)}</span><span>${nf(PLACE.qi + 1)}/${nf(PLACE.items.length)}</span></div>`,
    onAnswer: r => { PLACE.results.push({ c: it.c, ok: r.correct }); PLACE.qi++; setTimeout(placementQ, r.correct ? 350 : 800); } });
}
function placementUnitResult() {
  const u = PLACE.units[PLACE.ui], ok = PLACE.results.filter(r => r.ok).length;
  const score = ok / PLACE.results.length, pass = score >= 0.85;
  if (pass) {
    const now = Date.now(); S.unitPass[u.id] = { t: now, score, placed: true }; delete S.unitFail[u.id];
    // کارت‌های آزموده‌نشده هم در این واحد از سهم کارت جدید بیرون می‌آیند؛ مرورشان دیرتر می‌رسد.
    for (const card of u.cards) {
      const c = cs(card.id);
      if (c.state === 'new') Object.assign(c, { state: 'review', due: now + 30 * DAY, ivl: 30, ease: Math.max(c.ease || 2.4, 2.4), reps: 3, lapses: 0, intro: now, placed: true });
    }
    save(); PLACE.ui++;
    if (PLACE.ui < PLACE.units.length) return placementUnit();
    return placementDone();
  }
  const wrongIds = [...new Set(PLACE.results.filter(r => !r.ok).map(r => r.c.id))];
  wrongIds.forEach(id => { const c = cs(id); c.due = Date.now(); c.ivl = 1; });
  save();
  $app().innerHTML = `<div class="page center"><div class="huge">📍</div><h2>از این واحد شروع می‌کنیم</h2>
    <p class="big">${esc(u.title)} · ${pct(score)}</p><p>${PLACE.ui > 0 ? 'واحدهای قبلی به‌عنوان مرورهای سبک ثبت شدند. ' : ''}این واحد و واحدهای بعدی را با درس و مرور معمولی یاد می‌گیری.</p>
    <button class="primary wide" id="home">رفتن به درس‌ها</button></div>`;
  PLACE = null; document.getElementById('home').onclick = () => go('home');
}
function placementDone() {
  $app().innerHTML = `<div class="page center"><div class="huge">🏆</div><h2>همه‌ی واحدهای فعلی را بلدی</h2><p>کارت‌ها برای مرورهای سبک در برنامه ثبت شدند.</p><button class="primary wide" id="home">خانه</button></div>`;
  PLACE = null; document.getElementById('home').onclick = () => go('home');
}

// ---------- آزمون تعیین سطح (هر ۲۰ ساعت یک بار) ----------
let LT = null;
function levelLabel(v) {
  if (v < 300) return 'واژگان آغازین';
  if (v < 1000) return 'واژگان پایه';
  if (v < 2000) return 'واژگان رو به گسترش';
  if (v < 3250) return 'واژگان گسترده';
  if (v < 4500) return 'واژگان پیشرفته‌تر';
  return 'واژگان بسیار گسترده';
}
function levelIntro() {
  const last = S.levelTests[S.levelTests.length - 1];
  const wait = last ? last.t + 20 * HOUR - Date.now() : 0;
  $app().innerHTML = `<div class="page"><button class="ghost sm" id="back">→ برگشت</button><h2>🎴 محک سطح</h2>
    <p>این آزمون تعداد کلمه‌هایی را که واقعاً بلدی تخمین می‌زند و از ساده به سخت می‌رود. طوری ساخته شده که نشود گولش زد:</p>
    <ul class="rules">
      <li><b>جریمه‌ی حدس:</b> هر جواب غلط در سؤال چهارگزینه‌ای یک‌سوم جواب درست را کم می‌کند. پس حدس کورکورانه به‌طور میانگین هیچ امتیازی نمی‌آورد. «نمی‌دانم» جریمه ندارد.</li>
      <li><b>سؤال تایپی:</b> بخشی از سؤال‌ها را باید از حفظ تایپ کنی و این‌ها را نمی‌شود حدس زد. ${alphabetPassed() ? '' : 'تا الفبا را رد نکرده‌ای، به جای تایپ از روی معنی فارسی کلمه‌ی انگلیسی را انتخاب می‌کنی (با همان جریمه‌ی حدس).'}</li>
      <li><b>چک دوباره:</b> یکی از کلمه‌هایی که در چهارگزینه‌ای درست زدی، آخر همان دسته باید تایپ شود. اگر نتوانی، آن جواب «حدس» حساب و امتیازش برداشته می‌شود.</li>
      <li><b>زمان:</b> ۱۰ ثانیه برای چهارگزینه‌ای و ۲۵ ثانیه برای تایپ. جواب زیر ۰٫۶ ثانیه کلیک الکی حساب می‌شود.</li>
      <li><b>بیرون رفتن از صفحه</b> یعنی غلط. اگر سه بار تخلف ثبت شود، آزمون «نامعتبر» علامت می‌خورد.</li>
      <li>هر بار کلمه‌ها و ترتیبشان عوض می‌شوند. هر ۲۰ ساعت فقط یک بار می‌شود آزمون داد تا نتیجه واقعی بماند.</li>
    </ul>
    ${wait > 0 ? `<div class="notice">آزمون بعدی ${fmtWait(wait)} دیگر باز می‌شود.</div>` : `<button class="primary wide" id="go">شروع آزمون</button>`}
    ${levelHistory()}</div>`;
  document.getElementById('back').onclick = () => go('games');
  const g = document.getElementById('go'); if (g) g.onclick = startLevel;
}
function levelHistory() {
  if (!S.levelTests.length) return '';
  return `<h3>سابقه‌ی واژگان</h3><div class="hist">${S.levelTests.slice().reverse().map(t => `<div class="hrow ${t.invalid ? 'invalid' : ''}"><span>${new Date(t.t).toLocaleDateString('fa-IR')}</span><b>حدود ${nf(t.vocab)} کلمه</b><span>${levelLabel(t.vocab)}</span>${t.invalid ? '<span class="chip bad">نامعتبر</span>' : ''}</div>`).join('')}</div>`;
}
function startLevel() {
  LT = { b: 0, flags: { left: 0, fast: 0, guess: 0 }, bands: [], t0: Date.now() };
  levelBand();
}
function levelBand() {
  const bank = LEVEL_BANK[LT.b];
  const words = pick(bank.words, 9);
  const mc = words.slice(0, 6), typ = words.slice(6, 9);
  const noType = !alphabetPassed(); LT.noType = noType;
  const items = shuffle([...mc.map(w => ({ w, kind: 'mc' })), ...typ.map(w => ({ w, kind: noType ? 'rev' : 'type' }))]);
  LT.cur = { bank, items, i: 0, mcOk: [], mcBad: 0, typOk: 0, revBad: 0, recheck: null };
  levelQ();
}
function levelQ() {
  const cur = LT.cur;
  if (cur.i === cur.items.length && !cur.recheck && cur.mcOk.length) { cur.recheck = one(cur.mcOk); cur.items.push({ w: cur.recheck, kind: 'recheck', rev: !!LT.noType }); }
  if (cur.i >= cur.items.length) return levelBandEnd();
  const it = cur.items[cur.i], [en, fa] = it.w;
  let q;
  if (it.kind === 'mc') {
    const others = pick(cur.bank.words.filter(x => x[0] !== en), 3);
    q = { mc: true, speak: en, prompt: `<div class="big en">${esc(en)}</div><div class="hint">معنی؟</div>`, choices: shuffle([[en, fa], ...others]).map(x => ({ label: x[1], correct: x[0] === en })) };
  } else if (it.kind === 'rev' || it.rev) {
    // قبل از الفبا تایپ نمی‌خواهیم: معنی فارسی را می‌بینی و کلمه‌ی انگلیسی را انتخاب می‌کنی
    const others = pick(cur.bank.words.filter(x => x[0] !== en && x[1] !== fa), 3);
    q = { mc: true, prompt: `<div class="big">${esc(fa)}</div><div class="hint">${it.kind === 'recheck' ? 'چک دوباره: ' : ''}انگلیسی‌اش کدام است؟</div>`, choices: shuffle([[en, fa], ...others]).map(x => ({ label: x[0], en: true, correct: x[0] === en })) };
  } else q = { mc: false, answer: en, prompt: `<div class="big">${esc(fa)}</div><div class="hint">${it.kind === 'recheck' ? 'چک دوباره: ' : ''}انگلیسی‌اش را تایپ کن.</div>` };
  const done = cur.items.length + (cur.recheck || !cur.mcOk.length ? 0 : 1);
  renderQ(q, { lenient: true, seconds: q.mc ? 10 : 25,
    head: `<div class="shead"><span>محک سطح · ${esc(cur.bank.label)}</span><span>${nf(cur.i + 1)}/${nf(done)}</span></div>`,
    onAnswer: r => {
      if (r.left) LT.flags.left++;
      let ok = r.correct;
      if (q.mc && ok && r.ms < 600) { ok = false; LT.flags.fast++; toast('خیلی سریع بود؛ کلیک الکی حساب شد.'); }
      if (it.kind === 'mc') { if (ok) cur.mcOk.push(it.w); else if (!r.idk) cur.mcBad++; }
      else if (it.kind === 'type' || it.kind === 'rev') { if (ok) cur.typOk++; else if (it.kind === 'rev' && !r.idk) cur.revBad++; }
      else if (!ok) { cur.mcOk = cur.mcOk.filter(w => w !== it.w); LT.flags.guess++; }
      cur.i++; setTimeout(levelQ, q.mc ? 450 : 300);
    } });
}
function levelBandEnd() {
  const c = LT.cur;
  const mcScore = Math.max(0, c.mcOk.length - c.mcBad / 3) / 6;
  const frac = Math.min(1, Math.max(0, 0.5 * mcScore + 0.5 * Math.max(0, c.typOk - c.revBad / 3) / 3));
  LT.bands.push({ band: c.bank.band, label: c.bank.label, frac, size: c.bank.size });
  LT.b++;
  if (LT.b < LEVEL_BANK.length && frac >= 0.2) return levelBand();
  for (let b = LT.b; b < LEVEL_BANK.length; b++) LT.bands.push({ band: LEVEL_BANK[b].band, label: LEVEL_BANK[b].label, frac: 0, size: LEVEL_BANK[b].size, skipped: true });
  const vocab = Math.round(LT.bands.reduce((s, b) => s + b.frac * b.size, 0) / 10) * 10;
  const flagsN = LT.flags.left + LT.flags.fast;
  const rec = { t: Date.now(), vocab, bands: LT.bands.map(b => Math.round(b.frac * 100)), flags: LT.flags, invalid: flagsN >= 3 };
  S.levelTests.push(rec); save();
  const prev = S.levelTests.filter(t => !t.invalid).slice(-2, -1)[0];
  const band = levelLabel(vocab);
  $app().innerHTML = `<div class="page center"><div class="huge">🎴</div><h2>نتیجه‌ی محک سطح</h2>
    ${rec.invalid ? '<div class="notice bad">این آزمون به خاطر تخلف‌ها (بیرون رفتن از صفحه یا کلیک الکی) نامعتبر است و در اهداف حساب نمی‌شود.</div>' : ''}
    <p class="big">حدود <b>${nf(vocab)}</b> کلمه</p><p>برآورد واژگان: <b>${band}</b>${prev ? ` · قبلی: ${nf(prev.vocab)}` : ''}</p>
    <div class="bands">${LT.bands.map(b => `<div class="band"><span>${esc(b.label)}</span><div class="bbar"><i style="width:${b.frac * 100}%"></i></div><span>${b.skipped ? 'نرسیدی' : pct(b.frac)}</span></div>`).join('')}</div>
    <p class="hint">تخلف‌ها: بیرون رفتن ${nf(LT.flags.left)} · کلیک الکی ${nf(LT.flags.fast)} · حدسِ لو رفته ${nf(LT.flags.guess)}</p>
    <p class="hint">این آزمون فقط واژگان را تخمین می‌زند و سطح CEFR نیست؛ برای تعیین سطح واقعی باید شنیدن، خواندن، گفتن و نوشتن هم سنجیده شود.</p>
    <button class="primary wide" id="home">خانه</button></div>`;
  LT = null;
  document.getElementById('home').onclick = () => go('home');
}

// ---------- بازی‌ها ----------
function gamePool(min) {
  const intro = introducedWords();
  return intro.length >= min ? { pool: intro, base: false } : { pool: VOCAB_CARDS.slice(0, Math.max(min, 20)), base: true };
}
const best = (k, f = 'score') => S.games[k].reduce((m, g) => Math.max(m, g[f] || 0), 0);

// بازی ۱: درست یا غلط سرعتی. +۱ درست، −۲ غلط، پس حدس زدن ضرر دارد
function speedGame() {
  const { pool, base } = gamePool(8);
  let score = 0, n = 0, ok = 0, cur, t0 = Date.now(), over = false; const seen = new Set();
  const end = reason => {
    if (over) return; over = true; clearTimer(); ACTIVE = null; document.onkeydown = null;
    const voided = reason === "left";
    if (!voided) { S.games.speed.push({ t: Date.now(), score, acc: n ? ok / n : 0 }); save(); toastAdded(pool.filter(c => seen.has(c.id))); }
    $app().innerHTML = `<div class="page center"><div class="huge">⚡</div><h2>${voided ? 'بازی باطل شد' : 'امتیاز: <bdi dir="ltr">' + nf(score) + '</bdi>'}</h2>
      ${voided ? '<p>از صفحه بیرون رفتی.</p>' : `<p>دقت: ${pct(n ? ok / n : 0)} از ${nf(n)} کارت · بهترین: ${nf(best('speed'))}</p>`}
      <button class="primary wide" id="again">دوباره</button><button class="ghost wide" id="back">بازی‌ها</button></div>`;
    document.getElementById('again').onclick = speedGame; document.getElementById('back').onclick = () => go('games');
  };
  ACTIVE = { onLeave: () => end('left') };
  const next = () => {
    const c = one(pool), truth = Math.random() < 0.5;
    const shown = truth ? c.fa : one(pool.filter(x => x.fa !== c.fa)).fa;
    cur = { truth }; seen.add(c.id);
    document.getElementById('sw').innerHTML = `<div class="big en">${esc(c.en)}</div><div class="eq">=</div><div class="big">${esc(shown)}</div>`;
  };
  const answer = yes => {
    if (over) return; n++;
    const right = yes === cur.truth;
    if (right) { score++; ok++; } else score -= 2;
    document.getElementById('sc').textContent = nf(score);
    const el = document.getElementById('sw'); el.className = 'qcard speed ' + (right ? 'okflash' : 'badflash');
    setTimeout(() => { if (!over) el.className = 'qcard speed'; }, 200);
    next();
  };
  $app().innerHTML = `<div class="qwrap"><div class="shead"><span>⚡ سرعت</span><span>امتیاز: <b><bdi id="sc" dir="ltr">۰</bdi></b></span></div>
    <div class="tbar"><i id="tfill"></i></div>${base ? '<div class="hint center">هنوز کلمه‌ی زیادی یاد نگرفته‌ای؛ با کلمه‌های پایه بازی می‌کنی.</div>' : ''}
    <div class="qcard speed" id="sw"></div>
    <div class="choices two"><button class="choice yes" id="y">✓ درست</button><button class="choice no" id="n">✗ غلط</button></div>
    <p class="hint center">درست: <bdi dir="ltr">+۱</bdi> · غلط: <bdi dir="ltr">−۲</bdi>${matchMedia('(hover: hover)').matches ? ' · کیبورد: ← درست، → غلط' : ''}</p></div>`;
  document.getElementById('y').onclick = () => answer(true); document.getElementById('n').onclick = () => answer(false);
  document.onkeydown = e => { if (e.key === 'ArrowLeft') answer(true); if (e.key === 'ArrowRight') answer(false); };
  next();
  const fill = document.getElementById('tfill');
  TIMER = setInterval(() => { const left = 60000 - (Date.now() - t0); fill.style.width = Math.max(0, left / 600) + '%'; if (left < 15000) fill.classList.add('low'); if (left <= 0) end(); }, 100);
}

// بازی ۲: کارت‌های جفتی (حافظه)
function matchGame() {
  const { pool, base } = gamePool(6);
  const words = pick(pool, 6);
  const cards = shuffle(words.flatMap(w => [{ id: w.id, side: 'en', label: w.en }, { id: w.id, side: 'fa', label: w.fa }]));
  let open = [], moves = 0, matched = 0, lock = false; const t0 = Date.now();
  ACTIVE = { onLeave: () => { toast('از صفحه بیرون رفتی؛ بازی باطل شد.'); go('games'); } };
  $app().innerHTML = `<div class="qwrap"><div class="shead"><button class="ghost sm" id="back">✕</button><span>🃏 جفت‌ها</span><span>حرکت: <b id="mv">۰</b></span></div>
    ${base ? '<div class="hint center">با کلمه‌های پایه</div>' : ''}<div class="grid">${cards.map((c, i) => `<button class="mcard" data-i="${i}"><span class="${c.side === 'en' ? 'en' : ''}">${esc(c.label)}</span></button>`).join('')}</div>
    <p class="hint center">هر کلمه‌ی انگلیسی را با معنی‌اش جفت کن.</p></div>`;
  document.getElementById('back').onclick = () => { ACTIVE = null; go('games'); };
  const els = [...document.querySelectorAll('.mcard')];
  els.forEach(el => el.onclick = () => {
    const i = +el.dataset.i, c = cards[i];
    if (lock || el.classList.contains('up') || el.classList.contains('done')) return;
    el.classList.add('up'); if (c.side === 'en') speak(c.label);
    open.push(i);
    if (open.length < 2) return;
    moves++; document.getElementById('mv').textContent = nf(moves);
    const [a, b] = open; open = [];
    if (cards[a].id === cards[b].id && cards[a].side !== cards[b].side) {
      els[a].classList.add('done'); els[b].classList.add('done'); matched++;
      if (matched === 6) {
        ACTIVE = null;
        const secs = Math.round((Date.now() - t0) / 1000), stars = moves <= 9 ? 3 : moves <= 13 ? 2 : 1;
        S.games.match.push({ t: Date.now(), moves, secs, stars }); save(); toastAdded(words);
        setTimeout(() => {
          $app().innerHTML = `<div class="page center"><div class="huge">${'⭐'.repeat(stars)}</div><h2>تمام شد!</h2><p>${nf(moves)} حرکت در ${nf(secs)} ثانیه</p><p class="hint">۳ ستاره: ۹ حرکت یا کمتر</p>
            <button class="primary wide" id="again">دوباره</button><button class="ghost wide" id="back">بازی‌ها</button></div>`;
          document.getElementById('again').onclick = matchGame; document.getElementById('back').onclick = () => go('games');
        }, 500);
      }
    } else { lock = true; setTimeout(() => { els[a].classList.remove('up'); els[b].classList.remove('up'); lock = false; }, 900); }
  });
}

// بازی ۳: دیکته‌ی شنیداری
function dictGame() {
  if (!alphabetPassed()) {
    $app().innerHTML = `<div class="page center"><div class="huge">🔒</div><h2>دیکته بعد از الفبا باز می‌شود</h2><p>در دیکته باید انگلیسی تایپ کنی. اول درس‌های الفبا و صداها را رد کن.</p><button class="primary wide" id="back">بازی‌ها</button></div>`;
    document.getElementById('back').onclick = () => go('games'); return;
  }
  const { pool, base } = gamePool(10);
  const words = pick(pool, 10); let i = 0, ok = 0;
  const step = () => {
    if (i >= words.length) {
      S.games.dict.push({ t: Date.now(), score: ok }); save();
      $app().innerHTML = `<div class="page center"><div class="huge">🎧</div><h2>${nf(ok)} از ۱۰</h2><p>بهترین: ${nf(best('dict'))} از ۱۰</p>${base ? '<p class="hint">با کلمه‌های پایه</p>' : ''}
        <button class="primary wide" id="again">دوباره</button><button class="ghost wide" id="back">بازی‌ها</button></div>`;
      document.getElementById('again').onclick = dictGame; document.getElementById('back').onclick = () => go('games');
      return;
    }
    const q = buildQ('dict', words[i]);
    renderQ(q, { seconds: 20, head: `<div class="shead"><span>🎧 دیکته</span><span>${nf(i + 1)}/۱۰</span></div>`,
      onAnswer: r => { const added = addDeckCard(words[i]); if (r.correct) { ok++; if (added) toast('✅ درست بود؛ به لایتنر اضافه شد.'); } else toast('❌ درستش: ' + words[i].en + ' (' + words[i].fa + ')' + (added ? ' · به لایتنر اضافه شد.' : '')); i++; setTimeout(step, r.correct ? 300 : 1400); } });
  };
  step();
}

// ---------- تمرین آزاد: همان مبحث درس با جمله‌های دیگر، هر چند بار که بخواهی ----------
// روی برنامه‌ی مرور، هدف روزانه و آزمون‌ها اثری ندارد؛ فقط تعدادش ثبت می‌شود.
const practiceUnits = () => lessonUnits().filter(u => u.practice && u.practice.length);
function practicePick() {
  leaveRound();
  const list = practiceUnits(), cur = currentUnit(), n = S.practice[dayKey()] || 0;
  if (!list.length) return go('games');
  $app().innerHTML = `<div class="page"><button class="ghost sm" id="back">→ برگشت</button><h2>🔁 تمرین آزاد</h2>
    <p class="hint">هر وقت وقت داشتی، مبحث یک درس را با جمله‌های دیگر تمرین کن. هر دور ۱۰ جمله است و هر چند بار بخواهی می‌توانی تکرار کنی. این تمرین روی برنامه‌ی مرور و آزمون‌ها اثری ندارد.</p>
    ${n ? `<div class="notice">امروز ${nf(n)} جمله تمرین آزاد کرده‌ای. 👏</div>` : ''}
    ${list.slice().reverse().map(u => `<button class="gcard" data-p="${u.id}"><span class="gic">${u === cur ? '⭐' : '📐'}</span><div><b>درس ${nf(lessonNo(u))}: ${esc(u.title)}</b><small>${u.rule ? esc(u.rule.title) : ''}${u === cur ? ' · درس فعلی' : ''}</small></div></button>`).join('')}
  </div>${nav()}`;
  bindNav();
  document.getElementById('back').onclick = () => go('games');
  document.querySelectorAll('[data-p]').forEach(b => b.onclick = () => practiceMode(UNITS.find(x => x.id === b.dataset.p)));
}
const PRACTICE_MODES = [
  ['mix', '🎲', 'ترکیبی', 'همه‌ی نوع‌ها قاطی؛ بهترین برای شروع'], ['build', '🧩', 'جمله‌سازی', 'کلمه‌ها را مرتب کن؛ با خواندن یا شنیدن'],
  ['listen', '🎧', 'شنیداری', 'فقط گوش بده و بساز یا معنی را پیدا کن'], ['read', '🔍', 'تشخیص', 'معنی، جمله‌ی درست و جای خالی با گزینه'],
  ['type', '⌨️', 'تایپی', 'کلمه‌ی جاافتاده را تایپ کن (بعد از قبولی الفبا)'],
];
function practiceMode(u) {
  leaveRound();
  $app().innerHTML = `<div class="page"><button class="ghost sm" id="back">→ برگشت</button><h2>🔁 ${esc(u.title)}</h2>
    <p class="hint">چه جور تمرین کنیم؟ ${nf(u.practice.length)} جمله‌ی مختلف در این درس هست و هر دور ۱۰ تای آن را قاطی می‌کند.</p>
    ${PRACTICE_MODES.map(m => `<button class="gcard" data-m="${m[0]}"><span class="gic">${m[1]}</span><div><b>${m[2]}</b><small>${m[3]}</small></div></button>`).join('')}</div>${nav()}`;
  bindNav();
  document.getElementById('back').onclick = practicePick;
  document.querySelectorAll('[data-m]').forEach(b => b.onclick = () => practiceRound(u, b.dataset.m));
}
function practiceRound(u, mode = 'mix') {
  leaveRound(); const ep = EPOCH;
  const qs = pick(u.practice, 10).map(card => ({ card, wrong: false }));
  const typing = canTypeEnglish(qs[0].card);
  const kinds = c => {
    // «a coffee» و «some coffee» هر دو درست‌اند؛ پس گزینه‌ی a/some را به‌عنوان غلط نمی‌گذاریم
    const g = !!c.gap && !(/^(an?|some)$/i.test(c.gap) && c.opts.some(o => /^(an?|some)$/i.test(o))), m = {
      mix: ['build', 'hearBuild', 'trFa', 'hearFa', 'trEn', ...(g ? ['gapPick', 'correctPick', ...(typing ? ['typeGap'] : [])] : [])],
      build: ['build', 'hearBuild'],
      listen: ['hearBuild', 'hearFa'],
      read: ['trFa', 'trEn', ...(g ? ['gapPick', 'correctPick'] : [])],
      type: g && typing ? ['typeGap', 'typeGap', 'build'] : ['build'],
    };
    return m[mode] || m.mix;
  };
  let last = '';
  const total = qs.length; let i = 0, ok = 0;
  const head = () => `<div class="shead"><button class="ghost sm" id="quit">✕ خروج</button><span class="sm">🔁 ${esc(u.title)}</span><span class="sm">${nf(Math.min(i + 1, qs.length))}/${nf(qs.length)}</span></div>`;
  const bindQ = () => { const b = document.getElementById('quit'); if (b) b.onclick = () => { ACTIVE = null; clearTimer(); practicePick(); }; };
  const step = () => {
    if (ep !== EPOCH) return;
    if (i >= qs.length) return done();
    const it = qs[i], c = it.card;
    const opts = kinds(c).filter(t => t !== last), type = it.wrong ? 'build' : one(opts.length ? opts : kinds(c));
    last = type;
    const q = buildQ(type, c);
    renderQ(q, { head: head(), onAnswer: r => {
      if (ep !== EPOCH) return;
      const k = dayKey(); S.practice[k] = (S.practice[k] || 0) + 1;
      if (!it.wrong) S.practiceDeck[c.id] = { t: Date.now(), missed: !r.correct };
      const added = !it.wrong && addDeckCard(c); // هر جملهٔ تازه‌ای که تمرین می‌کنی وارد جعبه می‌شود
      save();
      if (r.correct) {
        if (!it.wrong) ok++;
        if (added) toast('✅ درست بود. این جمله برای مرور به لایتنر اضافه شد.');
        flashOk(); i++; setTimeout(step, added ? 1400 : 450); return;
      }
      if (!it.wrong) qs.push({ card: c, wrong: true }); // جمله‌ی غلط آخر دور دوباره می‌آید
      fb(c, r, added);
    } });
    bindQ();
  };
  const fb = (c, r, added) => {
    const why = r.left ? 'از صفحه بیرون رفتی.' : r.idk ? 'اشکالی ندارد؛ آخر همین دور دوباره می‌آید.' : 'آخر همین دور دوباره می‌آید.';
    const saved = inDeck(c);
    $app().innerHTML = `<div class="qwrap">${head()}<div class="qcard fb wrong"><div class="tag">❌ جواب درست</div>
      ${r.typed ? `<div class="hint">تو ساختی: <span class="en strike">${esc(r.typed)}</span></div>` : ''}
      <div class="sent en">${c.gap ? markGap(c.en, c.gap, `<b class="hl">${esc(c.gap)}</b>`) : esc(c.en)}</div><div class="big">${esc(c.fa)}</div>
      ${u.rule ? `<div class="tip">📐 ${esc(u.rule.title)}<div>❌ <span class="en">${esc(u.rule.bad)}</span></div><div>✅ <span class="en">${esc(u.rule.good)}</span></div></div>` : ''}
      <div class="hint">${why}</div>${added ? '<div class="hint">این جمله را برای اولین بار دیدی و برای مرور به لایتنر اضافه شد.</div>' : ''}<div class="audio"><button class="ghost" id="rp">🔊 دوباره بشنو</button><button class="ghost" id="practice-save" ${saved ? 'disabled' : ''}>${saved ? 'در جعبهٔ لایتنر' : 'افزودن به لایتنر'}</button></div></div>
      <button class="primary wide" id="cont">ادامه</button></div>`;
    bindQ(); speak(c.en);
    document.getElementById('rp').onclick = () => speak(c.en);
    document.getElementById('practice-save').onclick = e => {
      addDeckCard(c);
      e.currentTarget.disabled = true;
      e.currentTarget.textContent = 'در جعبهٔ لایتنر';
      toast('جمله به جعبه اضافه شد.');
    };
    document.getElementById('cont').onclick = () => { i++; step(); };
  };
  const done = () => {
    ACTIVE = null; clearTimer(); document.onkeydown = null;
    const p = ok / total;
    $app().innerHTML = `<div class="page center"><div class="huge">${p >= 0.9 ? '🌟' : p >= 0.7 ? '👍' : '💪'}</div><h2>${nf(ok)} از ${nf(total)} بار اول درست</h2>
      <p>${p >= 0.9 ? 'این مبحث را خوب گرفته‌ای.' : p >= 0.7 ? 'خوب است؛ یک دور دیگر محکم‌ترش می‌کند.' : 'هنوز جا نیفتاده؛ قاعده را یک بار دیگر بخوان و دوباره تمرین کن.'}</p>
      <p class="hint">امروز روی هم ${nf(S.practice[dayKey()] || 0)} جمله تمرین آزاد کرده‌ای.</p>
      <button class="primary wide" id="again">🔁 یک دور دیگر با همین درس</button>
      <button class="ghost wide" id="practice-deck">واژه‌ها و جمله‌های تمرین در لایتنر</button>
      <button class="ghost wide" id="mode">🎛 تغییر نوع تمرین</button>
      <button class="ghost wide" id="rule">📖 خواندن قاعده‌ی این درس</button>
      <button class="ghost wide" id="other">درس دیگر</button></div>`;
    document.getElementById('again').onclick = () => practiceRound(u, mode);
    document.getElementById('practice-deck').onclick = () => {
      const recent = recentPracticeCards(new Set(qs.map(it => it.card.id)));
      go('leitner');
      renderRecentDeck(recent);
      const section = document.getElementById('deck-recent');
      if (!section.hidden) { section.open = true; section.scrollIntoView({ block: 'start' }); }
    };
    document.getElementById('rule').onclick = () => { LESSON_ID = u.id; go('lesson'); };
    document.getElementById('other').onclick = practicePick;
    const md = document.getElementById('mode'); if (md) md.onclick = () => practiceMode(u);
  };
  step();
}


// ---------- تمرین گفتاری: جمله را بلند بگو؛ تشخیص گفتار مرورگر بررسی می‌کند ----------
// روی برنامه‌ی مرور و آزمون‌ها اثری ندارد. اگر تشخیص گفتار در دسترس نباشد، می‌شود با خودارزیابی ادامه داد.
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const CONTR = { 'i’m': 'i am', 'you’re': 'you are', 'we’re': 'we are', 'they’re': 'they are', 'he’s': 'he is', 'she’s': 'she is', 'it’s': 'it is', 'that’s': 'that is', 'what’s': 'what is', 'where’s': 'where is', 'how’s': 'how is', 'there’s': 'there is', 'let’s': 'let us',
  'i’d': 'i would', 'i’ll': 'i will', 'don’t': 'do not', 'doesn’t': 'does not', 'didn’t': 'did not', 'can’t': 'cannot', 'isn’t': 'is not', 'aren’t': 'are not', 'wasn’t': 'was not', 'weren’t': 'were not', 'won’t': 'will not', 'haven’t': 'have not', 'hasn’t': 'has not', 'hadn’t': 'had not', 'i’ve': 'i have', 'we’ll': 'we will', 'you’ll': 'you will', 'she’ll': 'she will', 'he’ll': 'he will', 'couldn’t': 'could not', 'wouldn’t': 'would not', 'shouldn’t': 'should not', 'who’s': 'who is', 'here’s': 'here is', 'you’ve': 'you have', 'we’ve': 'we have', 'they’ve': 'they have' };
const NUMW = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const spWords = t => String(t).toLowerCase().replace(/\b(10|[0-9])\b/g, d => ' ' + NUMW[+d] + ' ').replace(/['’]/g, '’').replace(/[^a-z0-9’\s]/g, ' ').split(/\s+/).filter(Boolean).map(w => CONTR[w] || w).join(' ').replace(/\bcan not\b/g, 'cannot').split(' ').filter(Boolean);
const NEGATION = new Set(['not', 'no', 'cannot', 'never', 'neither', 'nor', 'none', 'nothing', 'nobody', 'nowhere', 'without']);
const spNegation = words => words.flatMap((w, i) => NEGATION.has(w) ? [w + ' ' + (words[i + 1] || '')] : []).join('|');
// هم‌ترازی برای بازخورد است. امتیاز، کلمه‌های کم‌شده، عوض‌شده و اضافه را می‌سنجد.
function spScore(target, heard) {
  const a = spWords(target), b = spWords(heard), dp = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0));
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
  const hit = new Set(); let i = a.length, j = b.length;
  while (i > 0 && j > 0) { if (a[i - 1] === b[j - 1]) { hit.add(i - 1); i--; j--; } else if (dp[i - 1][j] >= dp[i][j - 1]) i--; else j--; }
  const negationChanged = spNegation(a) !== spNegation(b);
  const score = a.length && !negationChanged ? Math.max(0, 1 - lev(a, b) / a.length) : 0;
  return { score, words: a, hit, negationChanged };
}
const spCount = () => (S.speak && S.speak[dayKey()]) || 0;
function speakPick() {
  leaveRound();
  const list = practiceUnits(), cur = currentUnit();
  if (!list.length) return go('games');
  $app().innerHTML = `<div class="page"><button class="ghost sm" id="back">→ برگشت</button><h2>🎤 تمرین گفتاری</h2>
    <p class="hint">جمله‌های هر درس را بلند بگو. برنامه می‌شنود و می‌گوید کدام کلمه‌ها را درست گفتی. هر دور ۸ جمله است.</p>
    ${SR ? '' : '<div class="notice bad">مرورگر تو تشخیص گفتار ندارد (در کروم اندروید یا دسکتاپ کار می‌کند). این‌جا خودت قضاوت می‌کنی و فقط تمرین حساب می‌شود، نه بررسی واقعی.</div>'}
    ${spCount() ? `<div class="notice">امروز ${nf(spCount())} جمله بلند گفته‌ای. 👏</div>` : ''}
    ${list.slice().reverse().map(u => `<button class="gcard" data-p="${u.id}"><span class="gic">${u === cur ? '⭐' : '🎤'}</span><div><b>درس ${nf(lessonNo(u))}: ${esc(u.title)}</b><small>${u === cur ? 'درس فعلی' : ''}</small></div></button>`).join('')}
  </div>${nav()}`;
  bindNav();
  document.getElementById('back').onclick = () => go('games');
  document.querySelectorAll('[data-p]').forEach(b => b.onclick = () => speakMode(UNITS.find(x => x.id === b.dataset.p)));
}
function speakMode(u) {
  leaveRound();
  $app().innerHTML = `<div class="page"><button class="ghost sm" id="back">→ برگشت</button><h2>🎤 ${esc(u.title)}</h2>
    <button class="gcard main" data-m="repeat"><span class="gic">🗣</span><div><b>تکرار کن</b><small>جمله را می‌بینی و می‌شنوی، بعد خودت می‌گویی. برای شروع بهتر است.</small></div></button>
    <button class="gcard" data-m="say"><span class="gic">💬</span><div><b>خودت بگو</b><small>فقط معنی فارسی را می‌بینی و جمله‌ی انگلیسی را از حفظ می‌گویی. نشانه گرفتن ممکن است ولی حساب «بی‌نشانه» نمی‌شود.</small></div></button></div>${nav()}`;
  bindNav();
  document.getElementById('back').onclick = speakPick;
  document.querySelectorAll('[data-m]').forEach(b => b.onclick = () => speakRound(u, b.dataset.m));
}
function speakRound(u, mode) {
  leaveRound(); const ep = EPOCH;
  const qs = pick(u.practice, 8).map(card => ({ card, wrong: false })), total = qs.length;
  let i = 0, clean = 0, tries = 0, hinted = false, rec = null, self = !SR;
  const stopRec = () => {
    const active = rec;
    rec = null;
    if (SPK_REC === active) SPK_REC = null;
    if (active) { try { active.abort(); } catch (e) {} }
  };
  const head = () => `<div class="shead"><button class="ghost sm" id="quit">✕ خروج</button><span class="sm">🎤 ${esc(u.title)}</span><span class="sm">${nf(Math.min(i + 1, qs.length))}/${nf(qs.length)}</span></div>`;
  const bindQuit = () => { document.getElementById('quit').onclick = () => { stopRec(); window.speechSynthesis?.cancel(); speakPick(); }; };
  const mark = () => {
    if (qs[i].wrong) return;
    if (!S.speak) S.speak = {}; const k = dayKey(); S.speak[k] = (S.speak[k] || 0) + 1; save();
    if (addDeckCard(qs[i].card)) toast('این جمله برای مرور به لایتنر اضافه شد.');
  };
  const step = () => {
    if (ep !== EPOCH) return;
    stopRec(); tries = 0; hinted = false;
    if (i >= qs.length) return done();
    const c = qs[i].card, show = mode === 'repeat' || qs[i].wrong;
    $app().innerHTML = `<div class="qwrap">${head()}<div class="qcard">
      <div class="big">${esc(c.fa)}</div>
      <div class="sent en" id="en" style="${show ? '' : 'display:none'}">${esc(c.en)}</div>
      <div class="hint" id="msg" role="status">${self ? 'جمله را بلند بگو و بعد خودت جوابت را بررسی کن.' : show ? 'اول گوش بده، بعد با صدای بلند بگو.' : 'جمله را به انگلیسی بگو.'}</div>
      <div class="audio"><button class="ghost" id="lis" style="${show ? '' : 'display:none'}">🔊 بشنو</button><button class="ghost" id="slw" style="${show ? '' : 'display:none'}">🐢 آهسته</button>${show ? '' : '<button class="ghost" id="hnt">💡 نشانه</button>'}</div>
      <div class="audio" id="spactions"></div>
    </div></div>${nav()}`;
    bindNav(); bindQuit();
    const msg = document.getElementById('msg'), enEl = document.getElementById('en'), actions = document.getElementById('spactions');
    const reveal = () => { enEl.style.display = ''; ['lis', 'slw'].forEach(id => { const b = document.getElementById(id); if (b) b.style.display = ''; }); const h = document.getElementById('hnt'); if (h) h.remove(); };
    const lis = document.getElementById('lis'); if (lis) { lis.onclick = () => speak(c.en); document.getElementById('slw').onclick = () => speak(c.en, true); }
    const hnt = document.getElementById('hnt'); if (hnt) hnt.onclick = () => { hinted = true; reveal(); speak(c.en); };
    let started = false;
    if (show) setTimeout(() => { if (ep === EPOCH && enEl.isConnected && !started) speak(c.en); }, 250);
    const selfPrompt = () => {
      actions.innerHTML = '<button class="primary" id="shw">بلند گفتم؛ جواب را نشان بده</button>';
      document.getElementById('shw').onclick = () => selfCheck(c);
    };
    if (self) return selfPrompt();
    actions.innerHTML = '<button class="primary" id="mic">🎤 بگو</button><button class="ghost" id="self" hidden>ادامه با خودارزیابی</button>';
    const mic = document.getElementById('mic');
    const fallback = document.getElementById('self');
    const retry = message => {
      mic.disabled = false;
      mic.textContent = '🎤 دوباره بگو';
      fallback.hidden = false;
      msg.textContent = message;
    };
    fallback.onclick = () => {
      stopRec();
      self = true;
      msg.textContent = 'جمله را بلند بگو و بعد خودت جوابت را بررسی کن.';
      selfPrompt();
    };
    mic.onclick = () => {
      started = true;
      window.speechSynthesis?.cancel();
      stopRec();
      try {
        const recognition = new SR();
        rec = SPK_REC = recognition;
        recognition.lang = 'en-US';
        recognition.maxAlternatives = 5;
        recognition.interimResults = false;
        recognition.continuous = false;
        let settled = false;
        const current = () => ep === EPOCH && rec === recognition && !settled;
        recognition.onresult = e => {
          if (!current()) return;
          settled = true;
          const alts = Array.from(e.results[e.resultIndex || 0] || [], a => a.transcript).filter(Boolean);
          if (alts.length) evaluate(alts);
          else retry('چیزی دریافت نشد. دوباره بگو.');
        };
        recognition.onerror = e => {
          if (!current()) return;
          settled = true;
          const messages = {
            'not-allowed': 'اجازهٔ میکروفون داده نشده. می‌توانی آن را در تنظیمات مرورگر فعال کنی.',
            'service-not-allowed': 'سرویس تشخیص گفتار اجازهٔ اجرا ندارد.',
            'audio-capture': 'میکروفونی در دسترس نیست.',
            'no-speech': 'صدایی نشنیدم. نزدیک‌تر و واضح‌تر بگو.',
            network: 'ارتباط با سرویس تشخیص گفتار برقرار نشد.',
          };
          retry(messages[e.error] || 'تشخیص گفتار انجام نشد. دوباره امتحان کن.');
        };
        recognition.onend = () => {
          if (current()) retry('چیزی دریافت نشد. دوباره بگو.');
          if (rec === recognition) rec = SPK_REC = null;
        };
        mic.disabled = true;
        fallback.hidden = true;
        mic.textContent = '🔴 گوش می‌دهم…';
        msg.textContent = 'بگو…';
        recognition.start();
      } catch (e) {
        stopRec();
        retry('میکروفون باز نشد. دوباره امتحان کن یا خودارزیابی را بزن.');
      }
    };
    const evaluate = alts => {
      const best = alts.map(t => ({ t, r: spScore(c.en, t) })).sort((a, b) => b.r.score - a.r.score)[0];
      const need = best.r.words.length <= 3 ? 1 : 0.8;
      if (best.r.score >= need) {
        mark(); if (tries === 0 && !hinted && !qs[i].wrong) clean++;
        flashOk(); $app().querySelector('.qcard').insertAdjacentHTML('beforeend', `<div class="hint">✅ درست گفتی: <span class="en">${esc(best.t)}</span></div>`);
        setTimeout(() => { i++; step(); }, 900); return; // step() ignores a round that was left
      }
      tries++;
      const words = best.r.words.map((w, k) => best.r.hit.has(k) ? `<span class="en">${esc(w)}</span>` : `<b class="hl en">${esc(w)}</b>`).join(' ');
      mic.disabled = false; mic.textContent = '🎤 دوباره بگو';
      const feedback = best.r.negationChanged ? 'مثبت یا منفی بودن جمله را با جواب مقایسه کن.'
        : best.r.hit.size === best.r.words.length ? 'چند کلمهٔ اضافه شنیدم. با جملهٔ نمونه مقایسه کن.'
        : `کلمه‌های پررنگ را دوباره بررسی کن:<br>${words}`;
      msg.innerHTML = `شنیدم: «<span class="en">${esc(best.t)}</span>»<br>${feedback}`;
      reveal(); hinted = true;
      if (tries >= 3) {
        mark();
        if (!qs[i].wrong) {
          qs.push({ card: c, wrong: true });
          msg.innerHTML += '<br>این جمله آخر دور دوباره می‌آید.';
        }
        actions.innerHTML = '<button class="primary" id="nx">ادامه</button>';
        document.getElementById('nx').onclick = () => { i++; step(); };
        speak(c.en);
      }
    };
  };
  const selfCheck = c => {
    const enEl = document.getElementById('en'); enEl.style.display = ''; speak(c.en);
    document.getElementById('spactions').innerHTML = '<button class="primary" id="yes">درست گفتم</button><button class="ghost" id="no">نه، اشتباه بود</button>';
    document.getElementById('yes').onclick = () => { mark(); i++; step(); };
    document.getElementById('no').onclick = () => { mark(); if (!qs[i].wrong) qs.push({ card: c, wrong: true }); i++; step(); };
  };
  const done = () => {
    stopRec();
    $app().innerHTML = `<div class="page center"><div class="huge">${self ? '🎤' : clean >= total * 0.8 ? '🌟' : '👍'}</div><h2>${self ? 'دور تمام شد' : `${nf(clean)} از ${nf(total)} جمله بار اول و بی‌نشانه درست`}</h2>
      ${self ? `<p class="hint">${SR ? `تشخیص گفتار: ${nf(clean)} پاسخ درست در تلاش اول و بی‌نشانه. ادامهٔ دور با خودارزیابی انجام شد.` : 'این دور با خودارزیابی انجام شد.'}</p>` : ''}
      <p class="hint">امروز روی هم ${nf(spCount())} جمله بلند گفته‌ای.</p>
      <button class="primary wide" id="again">🎤 یک دور دیگر</button><button class="ghost wide" id="other">درس دیگر</button></div>${nav()}`;
    bindNav();
    document.getElementById('again').onclick = () => speakRound(u, mode);
    document.getElementById('other').onclick = speakPick;
  };
  step();
}

// ---------- اهداف ----------
function weekMet() { let n = 0; for (let i = 0; i < 7; i++) { const L = S.log[addDays(dayKey(), -i)]; if (L && L.met) n++; } return n; }
const stageDone = id => STAGES.find(s => s.id === id).units.every(u => S.unitPass[u.id]);
const totalAns = () => Object.values(S.log).reduce((s, L) => s + (L.ans || 0), 0);
const validTests = () => S.levelTests.filter(t => !t.invalid);
const MILESTONES = [
  { id: 'first', icon: '🌱', t: 'اولین جلسه‌ی تمرین', p: () => [Math.min(1, totalAns()), 1] },
  { id: 'st3', icon: '🔥', t: '۳ روز پشت سر هم', p: () => [S.bestStreak || 0, 3] },
  { id: 'st7', icon: '🔥', t: '۷ روز پشت سر هم (جایزه: یخ رکورد)', p: () => [S.bestStreak || 0, 7] },
  { id: 'wk5', icon: '📅', t: 'هفته‌ی موفق: ۵ روز از ۷ روز اخیر', p: () => [weekMet(), 5] },
  { id: 'starter', icon: '💬', t: 'اتمام درس‌های گفت‌وگوی روزمره', p: () => { const us = STAGES.filter(x => x.id === 's0' || x.id === 's0b').flatMap(x => x.units); return [us.filter(u => S.unitPass[u.id]).length, us.length]; } },
  { id: 'alpha', icon: '🔤', t: 'قبولی در کل مرحله‌ی الفبا', p: () => { const s = STAGES.find(x => x.id === 's1'); const n = s.units.filter(u => S.unitPass[u.id]).length; return [n, s.units.length]; } },
  { id: 'lvl1', icon: '🎴', t: 'اولین محک سطح معتبر', p: () => [Math.min(1, validTests().length), 1] },
  { id: 'w25', icon: '📗', t: '۲۵ کلمه یاد گرفته', p: () => [learnedWords(), 25] },
  { id: 'st14', icon: '🔥', t: '۱۴ روز پشت سر هم', p: () => [S.bestStreak || 0, 14] },
  { id: 'w50', icon: '📗', t: '۵۰ کلمه یاد گرفته', p: () => [learnedWords(), 50] },
  { id: 'spd15', icon: '⚡', t: 'امتیاز ۱۵ در بازی سرعت', p: () => [Math.max(0, best('speed')), 15] },
  { id: 'm3', icon: '🃏', t: '۳ ستاره در بازی جفت‌ها', p: () => [S.games.match.reduce((m, g) => Math.max(m, g.stars), 0), 3] },
  { id: 'str30', icon: '💪', t: '۳۰ کارت «محکم» (فاصله‌ی مرور ۲۱ روز یا بیشتر)', p: () => [strongCards(), 30] },
  { id: 'st30', icon: '🏅', t: '۳۰ روز پشت سر هم', p: () => [S.bestStreak || 0, 30] },
  { id: 'w120', icon: '📘', t: 'یادگیری همه‌ی واژه‌های اصلی مسیر', p: () => [learnedWords(), VOCAB_CARDS.length] },
  { id: 'lvlup', icon: '📈', t: '۳۰۰ کلمه بیشتر از اولین محک سطح', p: () => { const v = validTests(); return v.length < 2 ? [0, 300] : [Math.max(0, v[v.length - 1].vocab - v[0].vocab), 300]; } },
];
function checkMilestones() {
  for (const m of MILESTONES) { const [a, b] = m.p(); if (a >= b && !S.achieved[m.id]) { S.achieved[m.id] = Date.now(); save(); toast(`${m.icon} هدف رسید: ${m.t}`); } }
}
function nextGoals(n) {
  return MILESTONES.filter(m => !S.achieved[m.id]).map(m => { const [a, b] = m.p(); return { m, a, b, r: a / b }; }).sort((x, y) => y.r - x.r).slice(0, n);
}
const goalRow = ({ m, a, b }) => `<div class="goal"><span class="gi">${m.icon}</span><div><div>${esc(m.t)}</div><div class="gbar"><i style="width:${Math.min(100, a / b * 100)}%"></i></div></div><span class="sm">${nf(Math.min(a, b))}/${nf(b)}</span></div>`;

// ---------- صفحه‌ها ----------
let VIEW = 'home';
let EPOCH = 0, SPK_REC = null;
const leaveRound = () => { EPOCH++; document.onkeydown = null; if (SPK_REC) { try { SPK_REC.abort(); } catch (e) {} SPK_REC = null; } };
function go(v) { leaveRound(); VIEW = v; ACTIVE = null; clearTimer(); document.onkeydown = null; if ('speechSynthesis' in window) speechSynthesis.cancel(); render(); window.scrollTo(0, 0); }
function nav() {
  const items = [['home', '🏠', 'خانه'], ['leitner', '🗂️', 'لایتنر'], ['games', '🎴', 'بازی و محک'], ['goals', '🎯', 'اهداف'], ['rules', '📜', 'قوانین']];
  return `<nav class="nav">${items.map(([k, i, t]) => `<button class="${VIEW === k ? 'on' : ''}" data-v="${k}"><span>${i}</span>${t}</button>`).join('')}</nav>`;
}
function bindNav() { document.querySelectorAll('.nav [data-v]').forEach(b => b.onclick = () => go(b.dataset.v)); }

function render() {
  if (!S.setup) return renderSetup();
  if (VIEW === 'leitner') return renderLeitner();
  if (VIEW === 'words') return renderWordStudy();
  if (VIEW === 'games') return renderGames();
  if (VIEW === 'goals') return renderGoals();
  if (VIEW === 'rules') return renderRules();
  if (VIEW === 'lesson') return renderLesson();
  return renderHome();
}

// ---------- جعبه‌ی لایتنر ----------
const reviewDate = new Intl.DateTimeFormat('fa-IR', { month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' });
const suggestionInterval = 2 * HOUR;
const suggestionVersion = 4;
const deckTime = new Intl.DateTimeFormat('fa-IR', { hour: '2-digit', minute: '2-digit' });
const activeDeckCards = () => Object.keys(S.cards).filter(id => stateOf(id) !== 'new').map(deckCard).filter(Boolean);
const inDeck = card => activeDeckCards().some(c => c.en && deckPair(c) === deckPair(card));

function addDeckCard(card) {
  if (inDeck(card)) return false;
  const key = deckPair(card);
  const existing = TEXT_CARDS.find(c => deckPair(c) === key);
  if (existing) card = existing;
  else {
    let n = Object.keys(S.personalCards).length + 1;
    while (S.personalCards[`M_${n}`] || S.cards[`M_${n}`]) n++;
    card = deckTextCard(`M_${n}`, card.en, card.fa);
    S.personalCards[card.id] = card;
  }
  const now = Date.now();
  Object.assign(cs(card.id), { state: 'learning', due: now, intro: now, learnNeed: 2 });
  save();
  return true;
}

function recentPracticeCards(only = null) {
  const practiced = Object.entries(S.practiceDeck)
    .filter(([id, result]) => PRACTICE_CARDS.has(id) && Number.isFinite(result?.t) && (!only || only.has(id)))
    .sort((a, b) => Number(!!b[1].missed) - Number(!!a[1].missed) || b[1].t - a[1].t);
  const vocab = new Map([...ALL_DECK_WORDS, ...VOCAB_CARDS].map(c => [deckEnglish(c.en), c]));
  const cards = new Map();
  for (const [id] of practiced) {
    const c = PRACTICE_CARDS.get(id);
    if (!cards.has(deckEnglish(c.en))) cards.set(deckEnglish(c.en), c);
    for (const token of deckEnglish(c.en).split(' ')) {
      if (!cards.has(token) && vocab.has(token)) cards.set(token, vocab.get(token));
    }
  }
  return [...cards.values()];
}

function deckSuggestions(now = Date.now()) {
  const slot = Math.floor(now / suggestionInterval);
  if (S.deckSuggestions?.version === suggestionVersion && S.deckSuggestions.slot === slot && Array.isArray(S.deckSuggestions.ids)) return S.deckSuggestions;
  const studied = new Set(activeDeckCards().filter(c => c.en).map(c => deckEnglish(c.en)));
  const recent = recentPracticeCards();
  const rotate = (cards, count) => {
    const offset = (slot * count) % cards.length;
    return cards.slice(offset).concat(cards.slice(0, offset));
  };
  const ids = [];
  const offer = (pool, count) => {
    let remaining = count;
    for (const c of pool) {
      if (!remaining) break;
      const key = deckEnglish(c.en);
      if (studied.has(key)) continue;
      studied.add(key);
      ids.push(c.id);
      remaining--;
    }
  };
  const unseenRules = GRAMMAR_FIRST.filter(c => !GRAMMAR_CARDS.some(g => g.deckRule === c.deckRule && studied.has(deckEnglish(g.en))));
  offer(unseenRules.length ? unseenRules : rotate(GRAMMAR_CARDS, 1), 1);
  offer(rotate(VERB_SUGGESTIONS, 2), 2);
  offer(rotate(STRUCTURE_SUGGESTIONS, 2), 2);
  const recentWords = recent.filter(isVocab);
  const recentSentences = recent.filter(c => !isVocab(c));
  offer([...recentWords.slice(0, 1), ...rotate([...BASIC_DECK_WORDS, ...COMMON_WORDS], 1),
    ...EXTRA_WORDS, ...recentWords.slice(1), ...VERB_SUGGESTIONS, ...STRUCTURE_SUGGESTIONS], 6 - ids.length);
  offer([...recentSentences.slice(0, 1), ...rotate(EXTRA_SENTENCES, 2),
    ...practiceUnits().flatMap(u => u.practice), ...recentSentences.slice(1)], 2);
  S.deckSuggestions = { version: suggestionVersion, slot, ids };
  save();
  return S.deckSuggestions;
}

function deckOfferRows(cards) {
  return cards.map(c => {
    const saved = inDeck(c);
    const example = isVocab(c) && c.ex && c.exFa ? `<details class="deck-example"><summary>مثال در جمله</summary>
      <div class="en">${esc(c.ex)}</div><small>${esc(c.exFa)}</small></details>` : '';
    const rule = c.deckRule ? `<details class="deck-example"><summary>گرامر: ${esc(c.deckRule.title)}</summary><small>${esc(c.deckRule.tip)}</small>${c.deckRule.examples.map(([e, f]) => `<div class="en">${esc(e)}</div><small>${esc(f)}</small>`).join('')}</details>` : '';
    return `<li><div><b class="en">${esc(c.en)}</b><small>${esc(c.fa)}</small>${example}${rule}</div>
      <button class="ghost sm deck-add" data-deck-add="${esc(c.id)}" aria-label="${saved ? 'در جعبهٔ لایتنر' : 'افزودن به لایتنر'} · ${esc(c.en)}" ${saved ? 'disabled' : ''}>${saved ? 'در جعبه' : 'افزودن'}</button></li>`;
  }).join('');
}

function renderRecentDeck(cards = recentPracticeCards()) {
  const section = document.getElementById('deck-recent');
  section.hidden = !cards.length;
  const sentences = cards.filter(c => !isVocab(c));
  const words = cards.filter(isVocab);
  document.getElementById('deck-recent-items').innerHTML = deckOfferRows([...sentences.slice(0, 10), ...words.slice(0, 10)]);
}

const refreshView = () => VIEW === 'home' ? renderHome() : renderLeitner();
function renderDeckSuggestions() {
  const panel = document.getElementById('deck-suggestions');
  if (!panel) return;
  const { slot, ids } = deckSuggestions();
  const cards = ids.map(deckCard).filter(Boolean);
  panel.dataset.slot = slot;
  panel.innerHTML = `<h3>پیشنهادهای دوساعته</h3>
    <p class="hint">یک نکتهٔ گرامری، فعل‌ها، واژه‌های جمله‌ساز و جمله‌های تمرینی. نوبت بعدی ساعت ${deckTime.format((slot + 1) * suggestionInterval)}.</p>
    ${cards.length ? `<ul>${deckOfferRows(cards)}</ul>
      <button class="ghost wide" id="deck-add-all" ${cards.every(inDeck) ? 'disabled' : ''}>افزودن همهٔ پیشنهادها</button>`
      : '<p class="hint">همهٔ کارت‌های موجود را به جعبه اضافه کرده‌ای.</p>'}`;
  const addAll = document.getElementById('deck-add-all');
  if (addAll) addAll.onclick = () => {
    const count = cards.filter(addDeckCard).length;
    refreshView();
    if (count) toast(`${nf(count)} کارت به جعبه اضافه شد.`);
  };
  if (VIEW === 'home') panel.onclick = e => {
    const button = e.target.closest('[data-deck-add]');
    const card = button && deckCard(button.dataset.deckAdd);
    if (card && addDeckCard(card)) { refreshView(); toast('کارت اضافه شد و آمادهٔ مرور است.'); }
  };
}

function refreshDeckSuggestions() {
  const panel = document.getElementById('deck-suggestions');
  if (panel && !LOCKED && Number(panel.dataset.slot) !== Math.floor(Date.now() / suggestionInterval)) renderDeckSuggestions();
}

function reviewRows(ids, ready) {
  return ids.map(id => {
    const c = deckCard(id), state = S.cards[id];
    const label = c.type === 'letter' ? c.l : c.type === 'pair' ? c.a + ' / ' + c.b : c.en;
    const detail = c.fa || unitOf(c)?.title || '';
    const status = state.state === 'learning' ? 'در حال یادگیری' : ready ? 'آمادهٔ مرور' : reviewDate.format(state.due);
    return `<li><div><b class="en">${esc(label)}</b><small>${esc(detail)}</small></div><span class="sm">${status}</span></li>`;
  }).join('');
}

function renderLeitner({ clearForm = false } = {}) {
  rollover();
  const previous = document.getElementById('deck-manual');
  const draft = previous && !clearForm ? new FormData(previous) : null;
  const manualOpen = document.getElementById('deck-manual-box')?.open;
  const recentOpen = document.getElementById('deck-recent')?.open;
  const now = Date.now(), due = dueCards();
  const active = activeDeckCards();
  const reviewed = active.filter(c => stateOf(c.id) === 'review').map(c => c.id);
  const later = active.map(c => c.id).filter(id => Number.isFinite(S.cards[id].due) && S.cards[id].due > now).sort((a, b) => S.cards[a].due - S.cards[b].due);
  const lessons = UNITS.filter(u => u.dialog && u.cards.some(c => isVocab(c) && stateOf(c.id) === 'review'));
  const weak = reviewed.filter(id => S.cards[id].lapses > 0).sort((a, b) => S.cards[b].lapses - S.cards[a].lapses);
  $app().innerHTML = `<div class="page"><h2>🗂️ جعبهٔ لایتنر</h2>
    <div class="stats3"><div><b>${nf(due.length)}</b><span>نوبت رسیده</span></div><div><b>${nf(later.length)}</b><span>مرورهای بعدی</span></div><div><b>${nf(active.length)}</b><span>کارت در جعبه</span></div></div>
    <p class="hint">${later.length ? `نزدیک‌ترین مرور بعدی ${reviewDate.format(S.cards[later[0]].due)} است.` : 'مرور بعدی بعد از تمرین کارت‌ها مشخص می‌شود.'}</p>
    <button class="primary wide" id="deck-today" ${due.length ? '' : 'disabled'}>مرور امروز${due.length ? ` · ${nf(due.length)} کارت` : ''}</button>
    ${!due.length ? '<p class="hint">فعلاً نوبت هیچ کارتی نرسیده.</p>' : ''}
    <details class="box deck-list" id="deck-manual-box" ${manualOpen ? 'open' : ''}><summary>افزودن واژه یا جمله</summary>
      <form class="setup" id="deck-manual" autocomplete="off">
        <label>واژه یا جملهٔ انگلیسی<input name="en" dir="ltr" lang="en" maxlength="180" required></label>
        <label>معنی فارسی<input name="fa" maxlength="180" required></label>
        <button class="primary">افزودن به لایتنر</button>
        <p class="hint" id="deck-manual-status" role="status"></p>
      </form>
    </details>
    <section class="box deck-list" id="deck-suggestions"></section>
    <details class="box deck-list" id="deck-recent" ${recentOpen ? 'open' : ''} hidden><summary>از تمرین آزاد</summary><ul id="deck-recent-items"></ul></details>
    <section class="box"><h3>مرور دلخواه</h3>
      ${reviewed.length ? `<p class="hint">پاسخ‌ها در فعالیت امروز ثبت می‌شوند. موعد هر کارت بر اساس مرور سرموعد تعیین می‌شود.</p>
        <form class="setup" id="deck-extra">
          <label>کدام کارت‌ها؟<select name="group"><option value="random">تصادفی از جعبه</option>${weak.length ? '<option value="weak">کارت‌های پراشتباه</option>' : ''}${lessons.map(u => `<option value="${u.id}">واژه‌های درس ${nf(lessonNo(u))} · ${esc(u.title)}</option>`).join('')}</select></label>
          <label>اندازهٔ دور<select name="count"><option value="5">تا ۵ کارت</option><option value="10">تا ۱۰ کارت</option></select></label>
          <button class="ghost">شروع مرور دلخواه</button>
        </form>` : '<p class="hint">بعد از یادگیری اولین کارت، می‌توانی اینجا بیرون از برنامه هم مرور کنی.</p>'}
    </section>
    ${due.length ? `<details class="box deck-list"><summary>کارت‌هایی که نوبتشان رسیده · ${nf(due.length)}</summary><ul>${reviewRows(due, true)}</ul></details>` : ''}
    ${later.length ? `<details class="box deck-list"><summary>کارت‌های آینده و زمان مرور · ${nf(later.length)}</summary><ul>${reviewRows(later, false)}</ul></details>` : ''}
    <button class="ghost wide" id="deck-words">یادگیری واژه‌ها</button></div>${nav()}`;
  bindNav();
  renderDeckSuggestions();
  renderRecentDeck();
  const manual = document.getElementById('deck-manual');
  if (draft) for (const [name, value] of draft) manual.elements[name].value = value;
  manual.onsubmit = e => {
    e.preventDefault();
    const en = manual.elements.en.value.trim().replace(/\s+/g, ' '), fa = manual.elements.fa.value.trim();
    const status = document.getElementById('deck-manual-status');
    if (!/[a-z]/i.test(en) || !fa) { status.textContent = 'یک واژه یا جملهٔ انگلیسی و معنی آن را وارد کن.'; return; }
    if (!addDeckCard({ en, fa })) { status.textContent = 'این کارت در جعبه هست.'; return; }
    renderLeitner({ clearForm: true });
    document.getElementById('deck-manual-status').textContent = 'کارت اضافه شد و آمادهٔ مرور است.';
    document.getElementById('deck-manual').elements.en.focus();
  };
  document.querySelector('.page').onclick = e => {
    const button = e.target.closest('[data-deck-add]');
    if (!button) return;
    const card = deckCard(button.dataset.deckAdd);
    if (card && addDeckCard(card)) { renderLeitner(); toast('کارت اضافه شد و آمادهٔ مرور است.'); }
  };
  document.getElementById('deck-today').onclick = () => {
    const queue = dueCards().slice(0, S.comeback > 0 ? 30 : 150).map(id => studyItem(id));
    if (queue.length) startStudy(queue, { returnTo: 'leitner' });
    else renderLeitner();
  };
  const form = document.getElementById('deck-extra');
  if (form) form.onsubmit = e => {
    e.preventDefault();
    rollover();
    const { group, count } = Object.fromEntries(new FormData(form));
    const pool = group === 'weak' ? weak : group === 'random' ? shuffle(reviewed)
      : shuffle(reviewed.filter(id => deckCard(id).unit === group && isVocab(deckCard(id))));
    if (pool.length) startStudy(pool.slice(0, Number(count)).map(id => studyItem(id)), { bonus: true, returnTo: 'leitner' });
  };
  document.getElementById('deck-words').onclick = openWordStudy;
}

// ---------- یادگیری واژه ----------
let WORD_TRACK = null;
function openWordStudy() {
  WORD_TRACK = null;
  go('words');
}
function renderWordStudy() {
  rollover();
  const current = currentUnit(), lesson = current?.dialog ? current : lessonUnits().slice(-1)[0];
  if (!WORD_TRACK || (WORD_TRACK === 'lesson' && !lesson)) {
    $app().innerHTML = `<div class="page"><h2>یادگیری واژه‌ها</h2>
      ${lesson ? `<button class="gcard main" data-word-track="lesson"><span class="gic">📖</span><div><b>${lesson === current ? 'واژه‌های درس فعلی' : 'واژه‌های آخرین درس در دسترس'}</b><small>درس ${nf(lessonNo(lesson))} · ${esc(lesson.title)}</small></div></button>` : ''}
      <button class="gcard" data-word-track="common"><span class="gic">💬</span><div><b>واژه‌های پرکاربرد</b><small>با واژه‌های پایهٔ مکالمه آشنا شو و مواردی را که بلد نیستی تمرین کن.</small></div></button></div>${nav()}`;
    bindNav();
    document.querySelectorAll('[data-word-track]').forEach(b => b.onclick = () => { WORD_TRACK = b.dataset.wordTrack; go('words'); });
    return;
  }
  const common = WORD_TRACK === 'common', key = common ? 'common' : lesson.id;
  const source = common ? COMMON_WORDS : lesson.cards.filter(isVocab);
  const freshWords = source.filter(c => stateOf(c.id) === 'new');
  const size = (S.wordRounds[key] || 0) < 3 ? 12 : 6;
  const scan = freshWords.filter(c => !S.wordChecks[c.id]).slice(0, size);
  const needsPractice = freshWords.filter(c => S.wordChecks[c.id] === 'practice');
  const { due, cap } = dailyOptions();
  const study = needsPractice.slice(0, due.length > cap ? 0 : Math.min(newAllowance(), 5));
  const sameTitle = common ? 'واژه‌های پرکاربرد' : esc(lesson.title);
  $app().innerHTML = `<div class="page"><button class="ghost sm" id="words-back">→ هر دو مسیر</button><h2>${sameTitle}</h2>
    ${scan.length ? `<p class="hint">با چند سؤال کوتاه مشخص کن کدام واژه‌ها تمرین بیشتری می‌خواهند. اگر مطمئن نیستی، همان گزینه را بزن.</p>
      <button class="primary wide" id="word-check">بررسی ${nf(scan.length)} واژه</button>` : '<p class="hint">واژهٔ بررسی‌نشده‌ای در این مسیر نمانده.</p>'}
    ${needsPractice.length ? `<section class="box deck-list"><h3>واژه‌های آمادهٔ یادگیری · ${nf(needsPractice.length)}</h3>
      <ul>${(study.length ? study : needsPractice.slice(0, 5)).map(c => `<li><div><b class="en">${esc(c.en)}</b><small>${esc(c.fa)}</small></div></li>`).join('')}</ul>
      ${study.length ? `<button class="primary wide" id="word-learn">یادگیری ${nf(study.length)} واژه</button><p class="hint">بعد از دو پاسخ درست، هر واژه در جعبهٔ لایتنر نوبت مرور می‌گیرد.</p>`
        : `<p class="hint">${due.length > cap ? 'اول مرورهای عقب‌افتاده را انجام بده.' : newReason() || 'سهم کارت جدید امروز تمام شده. این واژه‌ها برای بعد اینجا می‌مانند.'}</p>`}
    </section>` : ''}
    <button class="ghost wide" id="words-deck">رفتن به جعبهٔ لایتنر</button>
  </div>${nav()}`;
  bindNav();
  document.getElementById('words-back').onclick = openWordStudy;
  const check = document.getElementById('word-check');
  if (check) check.onclick = () => wordCheckRound(scan, key);
  const learn = document.getElementById('word-learn');
  if (learn) learn.onclick = () => {
    rollover();
    const { due, cap } = dailyOptions();
    const queue = study.filter(c => stateOf(c.id) === 'new').slice(0, due.length > cap ? 0 : newAllowance()).map(c => studyItem(c.id, true));
    if (queue.length) startStudy(queue, { returnTo: 'words' });
    else renderWordStudy();
  };
  document.getElementById('words-deck').onclick = () => go('leitner');
}

function wordCheckRound(cards, key) {
  leaveRound();
  const epoch = EPOCH;
  let i = 0, practice = 0;
  function step() {
    if (epoch !== EPOCH) return;
    if (i === cards.length) {
      S.wordRounds[key] = (S.wordRounds[key] || 0) + 1;
      save();
      go('words');
      toast(practice ? `${nf(practice)} واژه را برای یادگیری پیشنهاد کردیم؛ بقیه به لایتنر رفتند.` : 'همهٔ واژه‌های این نوبت را شناختی و به لایتنر رفتند.');
      return;
    }
    const card = cards[i], q = buildQ('enfa', card);
    renderQ(q, {
      head: `<div class="shead"><button class="ghost sm" id="quit">→ برگشت</button><span>آشنایی با واژه‌ها · ${nf(i + 1)} از ${nf(cards.length)}</span></div>`,
      idkLabel: 'مطمئن نیستم',
      onAnswer: r => {
        S.wordChecks[card.id] = r.correct ? 'known' : 'practice';
        if (!r.correct) practice++;
        const added = r.correct && addDeckCard(card); // واژه‌ای که بلدی هم برای مرور وارد جعبه می‌شود
        save();
        toast(r.correct ? (added ? '✅ درست بود. این واژه برای مرور به لایتنر اضافه شد.' : '✅ درست بود.')
          : `❌ درست: ${card.fa}. این واژه در بخش «واژه‌های آمادهٔ یادگیری» می‌ماند و بعد از یادگیری وارد لایتنر می‌شود.`);
        i++;
        step();
      },
    });
    ACTIVE = null;
    document.getElementById('quit').onclick = () => go('words');
  }
  step();
}

function weekStrip() {
  let h = '', practiced = 0, completed = 0;
  for (let i = 6; i >= 0; i--) {
    const k = addDays(dayKey(), -i), L = S.log[k], d = keyDate(k);
    if (L?.ans > 0) practiced++;
    if (L?.met) completed++;
    const cls = L && L.met ? 'met' : L && L.frozen ? 'frozen' : L && L.ans ? 'part' : i === 0 ? 'today' : 'miss';
    const weekday = WEEKDAYS[d.getDay()], status = L?.met ? 'هدف کامل' : L?.ans ? `${nf(L.ans)} پاسخ` : 'بدون تمرین';
    h += `<div class="wd ${cls}" title="${weekday}، ${status}"><i>${L && L.met ? '✓' : L && L.frozen ? '❄' : ''}</i><span>${weekday.slice(0, 1)}</span></div>`;
  }
  return `<div class="week">${h}</div><div class="hint">${nf(practiced)} روز تمرین · ✓ ${nf(completed)} روز با هدف کامل</div>`;
}

function coachMsg() {
  const L = todayLog(), now = new Date(), [hh, mm] = S.setup.time.split(':').map(Number);
  const past = now.getHours() * 60 + now.getMinutes() > hh * 60 + mm;
  if (S.comebackNote) { const n = S.comebackNote; delete S.comebackNote; save(); return { cls: 'warm', t: `👋 خوش برگشتی! ${nf(n)} روز نبودی و اشکالی ندارد. مهم برگشتن است. تا دو روز هدفت نصف است و مرورها سقف ۳۰ دارند تا زیر کارهای عقب‌افتاده له نشوی.` }; }
  if (S.freezeNote) { const n = S.freezeNote; delete S.freezeNote; save(); return { cls: 'cool', t: `❄️ ${nf(n)} یخ رکورد مصرف شد و رکوردت نسوخت. امروز را از دست نده.` }; }
  if (L.met) return { cls: 'ok', t: `✅ هدف امروز انجام شد. قرار بعدی: فردا ساعت ${S.setup.time}، ${S.setup.cue}.` };
  if (past) return { cls: 'warn', t: `⏰ ساعت قرارت (${S.setup.time}) گذشته. لازم نیست کامل باشد: فقط ۲ دقیقه شروع کن.` };
  return { cls: '', t: `📌 قرارت: ساعت ${S.setup.time}، ${S.setup.cue}.` };
}

function renderHome() {
  rollover();
  const L = todayLog(), { due, cap, candidates, newCards, extra, left } = dailyOptions();
  const nNew = newCards.length, regular = due.length || nNew;
  const u = currentUnit(), ts = u ? unitTestStatus(u) : null;
  const s = streak(), acc = recentAcc(), lastLvl = validTests().slice(-1)[0];
  const msg = coachMsg(), r = Math.min(1, L.ans / target());
  const unitPos = u ? `${esc(u.stage.title)} · ${u.id.startsWith('f0_') ? `درس ${nf(lessonNo(u))} از ${nf(UNITS.filter(x => x.id.startsWith('f0_')).length)}` : `واحد ${nf(u.stage.units.indexOf(u) + 1)} از ${nf(u.stage.units.length)}`}: <b>${esc(u.title)}</b>` : 'همه‌ی واحدهای موجود تمام شده! 🎉';
  const unitProg = u ? u.cards.filter(c => stateOf(c.id) !== 'new').length / u.cards.length : 1;
  const reason = !nNew && candidates.length ? (due.length > cap ? 'اول باید مرورهای عقب‌افتاده تمام شوند.' : newReason() || (L.newc ? 'سهم کارت جدید امروز تمام شد.' : '')) : '';
  $app().innerHTML = `<div class="page">
    <header class="top"><div><div class="streak">🔥 <b>${nf(s)}</b> روز ${S.freezes ? `<span class="fz">❄️×${nf(S.freezes)}</span>` : ''}</div><div class="hint">رکورد هدف روزانه</div></div>
      <div class="ring" style="--p:${r * 360}deg"><div><b>${nf(Math.min(L.ans, target()))}</b><span>/${nf(target())}</span></div></div></header>
    <div class="coach ${msg.cls}">${msg.t}</div>
    <button class="primary wide hero" id="start" ${!regular && !extra.length ? 'disabled' : ''}>
      ${regular ? `▶ تمرین امروز<small>${nf(Math.min(due.length, cap))} مرور${nNew ? ` + ${nf(nNew)} کارت جدید` : ''}</small>`
        : extra.length ? `▶ مرور تکمیلی<small>${nf(left)} پاسخ تا هدف امروز، با کارت‌های قبلی</small>`
        : `✓ فعلاً کارتی برای تمرین نیست<small>${ts?.ready ? 'آزمون واحد آماده است' : 'می‌توانی سراغ تمرین آزاد یا بازی‌ها بروی'}</small>`}</button>
    ${learnedCards() || regular ? '<button class="ghost wide" id="mini">⏱ ۵ دقیقه امروز <small>فقط ۸ کارت، همین الان</small></button>' : ''}
    ${reason ? `<div class="hint center">${reason}</div>` : ''}
    ${dueCards().length ? `<section class="box deck-list"><h3>🗂️ ${nf(dueCards().length)} کارت لایتنر نوبتش رسیده</h3>
      <p class="hint">کارت‌ها یکی‌یکی و پشت سر هم نشانت داده می‌شوند.</p>
      <button class="primary wide" id="home-deck-review">مرور کارت‌ها · ${nf(dueCards().length)}</button><button class="ghost wide" id="home-deck">رفتن به جعبهٔ لایتنر</button></section>` : ''}
    <section class="box deck-list" id="deck-suggestions"></section>
    <button class="ghost wide" id="home-words">💬 یادگیری واژه‌ها</button>
    <section class="box"><div class="hint">کجای مسیری؟</div><div>${unitPos}</div>
      ${lessonUnits().length ? `<button class="ghost sm lessonBtn" id="lsn">📖 متن درس‌ها: گفت‌وگو، قاعده و کلمه‌ها</button>` : ''}
      ${practiceUnits().length ? `<button class="ghost sm lessonBtn" id="sph">🎤 تمرین گفتاری: بلند بگو</button>` : ''}
      ${practiceUnits().length ? `<button class="ghost sm lessonBtn" id="prh">🔁 وقت داری؟ تمرین آزاد با جمله‌های دیگر</button>` : ''}
      ${u ? `<div class="gbar"><i style="width:${unitProg * 100}%"></i></div>
      <div class="unitTest">${ts.ready ? `<button class="primary" id="utest">📝 آزمون واحد (برای باز شدن واحد بعدی)</button>` : `<span class="sm">🔒 آزمون واحد: ${ts.why}${ts.wait ? ` (${fmtWait(ts.wait)} دیگر)` : ''}</span>`}</div>` : ''}
    </section>
    <section class="stats4">
      <div><b>${nf(learnedCards())}</b><span>کارت یاد گرفته</span></div>
      <div><b>${nf(strongCards())}</b><span>کارت محکم${Object.values(S.cards).some(c => c.placed) ? ' (بدون جایابی)' : ''}</span></div>
      <div><b>${acc === null ? '—' : pct(acc)}</b><span>دقت مرور (۷ روز)</span></div>
      <div><b>${lastLvl ? levelLabel(lastLvl.vocab) : '—'}</b><span>${lastLvl ? 'تخمین واژه‌ها: ' + nf(lastLvl.vocab) : 'محک واژگان نداده‌ای'}</span></div>
    </section>
    <section class="box"><div class="hint">این هفته (هدف: ۵ روز از ۷)</div>${weekStrip()}</section>
    <section class="box"><div class="hint">هدف‌های بعدی</div>${nextGoals(3).map(goalRow).join('')}</section>
    ${S.setup.why ? `<div class="why">«${esc(S.setup.why)}»<span>دلیل خودت برای شروع</span></div>` : ''}
  </div>${nav()}`;
  bindNav();
  const st = document.getElementById('start'); if (st) st.onclick = () => startSession(false);
  const mi = document.getElementById('mini'); if (mi) mi.onclick = startFive;
  document.getElementById('home-words').onclick = openWordStudy;
  renderDeckSuggestions();
  const hd = document.getElementById('home-deck'); if (hd) hd.onclick = () => go('leitner');
  const hr = document.getElementById('home-deck-review');
  if (hr) hr.onclick = () => { const queue = dueCards().slice(0, S.comeback > 0 ? 30 : 150).map(id => studyItem(id)); if (queue.length) startStudy(queue, { returnTo: 'home' }); };
  const ut = document.getElementById('utest'); if (ut) ut.onclick = () => startUnitTest(u);
  const ls = document.getElementById('lsn'); if (ls) ls.onclick = () => { LESSON_ID = null; go('lesson'); };
  const ph = document.getElementById('prh'); if (ph) ph.onclick = practicePick;
  const sh = document.getElementById('sph'); if (sh) sh.onclick = speakPick;
  checkMilestones();
}

// ---------- داستان‌های شنیداری: اول فقط گوش بده، بعد متن و ترجمه، بعد سؤال. روی برنامهٔ مرور اثری ندارد ----------
const storyDone = id => (S.stories && S.stories[id]) || null;
function storyList() {
  leaveRound();
  $app().innerHTML = `<div class="page"><button class="ghost sm" id="back">→ برگشت</button><h2>🎧 داستان‌های شنیداری</h2>
    <p class="hint">هر داستان ۵ جمله است. اول فقط گوش بده، بعد اگر لازم شد متن و ترجمه را ببین و به ۳ سؤال جواب بده. این بخش روی برنامهٔ مرور اثری ندارد.</p>
    ${STORIES.map(st => { const d = storyDone(st.id); return `<button class="gcard" data-s="${st.id}"><span class="gic">${d ? '✅' : '🎧'}</span><div><b>${esc(st.title)}</b><small>${esc(st.fa)}${d ? ` · بهترین: ${nf(d.best)} از ${nf(st.qs.length)}` : ''}</small></div></button>`; }).join('')}
  </div>${nav()}`;
  bindNav();
  document.getElementById('back').onclick = () => go('games');
  document.querySelectorAll('[data-s]').forEach(b => b.onclick = () => storyPlay(STORIES.find(x => x.id === b.dataset.s)));
}
function storyPlay(st) {
  leaveRound(); let show = false, fa = false, i = -1, playing = false;
  const draw = () => {
    $app().innerHTML = `<div class="page"><button class="ghost sm" id="back">→ برگشت</button><h2>🎧 ${esc(st.title)}</h2>
      <section class="box"><div class="lines">${st.lines.map((l, k) => `<div class="sl ${k === i ? 'on' : ''}"><button class="ghost sm" data-k="${k}">🔊</button>
        <div>${show ? `<div class="en sent">${esc(l[0])}</div>` : `<div class="hint">جملهٔ ${nf(k + 1)}</div>`}${show && fa ? `<div class="hint">${esc(l[1])}</div>` : ''}</div></div>`).join('')}</div></section>
      <button class="primary wide" id="all">${playing ? '⏹ توقف' : '▶ پخش همهٔ داستان'}</button>
      <button class="ghost wide" id="slow">🐢 پخش آهسته</button>
      <button class="ghost wide" id="show">${show ? 'پنهان کردن متن' : '👁 نمایش متن انگلیسی'}</button>
      ${show ? `<button class="ghost wide" id="fa">${fa ? 'پنهان کردن ترجمه' : 'نمایش ترجمهٔ فارسی'}</button>` : ''}
      <button class="primary wide" id="quiz">✍️ سؤال‌ها</button></div>${nav()}`;
    bindNav();
    document.getElementById('back').onclick = () => { stop(); storyList(); };
    document.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { stop(); speak(st.lines[+b.dataset.k][0]); });
    document.getElementById('all').onclick = () => playing ? stop() : run(false);
    document.getElementById('slow').onclick = () => { stop(); run(true); };
    document.getElementById('show').onclick = () => { show = !show; if (!show) fa = false; draw(); };
    const f = document.getElementById('fa'); if (f) f.onclick = () => { fa = !fa; draw(); };
    document.getElementById('quiz').onclick = () => { stop(); storyQuiz(st); };
  };
  const stop = () => { playing = false; i = -1; if ('speechSynthesis' in window) speechSynthesis.cancel(); };
  const run = slow => {
    if (!('speechSynthesis' in window)) return toast('این مرورگر صدا ندارد؛ متن را نشان بده و بخوان.');
    const ep = EPOCH; playing = true; i = 0; draw();
    const next = () => {
      if (ep !== EPOCH || !playing) return;
      if (i >= st.lines.length) { playing = false; i = -1; return draw(); }
      const u = new SpeechSynthesisUtterance(st.lines[i][0]); u.lang = 'en-US'; if (VOICE) u.voice = VOICE; u.rate = slow ? 0.55 : 0.85;
      u.onend = () => { if (ep !== EPOCH || !playing) return; i++; setTimeout(() => { if (ep === EPOCH && playing) { draw(); next(); } }, 500); };
      u.onerror = () => { playing = false; };
      speechSynthesis.cancel(); speechSynthesis.speak(u);
    };
    next();
  };
  draw();
}
function storyQuiz(st) {
  leaveRound(); let n = 0, ok = 0;
  const step = () => {
    if (n >= st.qs.length) return end();
    const [q, opts, a] = st.qs[n], order = shuffle(opts.map((t, k) => ({ t, k })));
    $app().innerHTML = `<div class="qwrap"><div class="shead"><button class="ghost sm" id="quit">✕ خروج</button><span class="sm">${esc(st.title)}</span><span class="sm">${nf(n + 1)}/${nf(st.qs.length)}</span></div>
      <div class="qcard"><div class="big">${esc(q)}</div></div>
      <div class="choices">${order.map((o, j) => `<button class="choice" data-j="${j}">${esc(o.t)}</button>`).join('')}</div></div>`;
    document.getElementById('quit').onclick = () => storyPlay(st);
    const btns = [...document.querySelectorAll('.choice')];
    btns.forEach((b, j) => b.onclick = () => {
      if (b.disabled) return; const right = order[j].k === a; if (right) ok++;
      btns.forEach((x, y) => { x.disabled = true; x.classList.add(order[y].k === a ? 'right' : y === j ? 'wrong' : 'dim'); });
      setTimeout(() => { n++; step(); }, right ? 700 : 1400);
    });
  };
  const end = () => {
    if (!S.stories) S.stories = {}; const d = S.stories[st.id] || { best: 0, times: 0 };
    S.stories[st.id] = { best: Math.max(d.best, ok), times: d.times + 1 }; save();
    $app().innerHTML = `<div class="page center"><div class="huge">${ok === st.qs.length ? '🌟' : ok ? '👍' : '💪'}</div><h2>${nf(ok)} از ${nf(st.qs.length)} درست</h2>
      <p>${ok === st.qs.length ? 'همه را فهمیدی.' : 'یک بار دیگر داستان را گوش بده؛ این بار با متن.'}</p>
      <button class="primary wide" id="again">🎧 دوباره گوش بده</button><button class="ghost wide" id="list">داستان دیگر</button></div>${nav()}`;
    bindNav();
    document.getElementById('again').onclick = () => storyPlay(st); document.getElementById('list').onclick = storyList;
  };
  step();
}

function renderGames() {
  const last = S.levelTests[S.levelTests.length - 1], lvlWait = last ? last.t + 20 * HOUR - Date.now() : 0;
  $app().innerHTML = `<div class="page"><h2>بازی‌ها و محک سطح</h2>
    <button class="gcard main" id="place"><span class="gic">🎯</span><div><b>آزمون جایابی</b><small>واحدهای بلد را رد کن و از اولین جایی که نیاز به یادگیری داری شروع کن.</small></div></button>
    <button class="gcard main" id="lvl"><span class="gic">🎴</span><div><b>محک سطح</b><small>تخمین تعداد کلمه‌هایی که واقعاً بلدی، با جریمه‌ی حدس و چک دوباره. ${lvlWait > 0 ? `باز می‌شود تا ${fmtWait(lvlWait)} دیگر.` : 'الان آماده است.'}</small></div></button>
    ${practiceUnits().length ? `<button class="gcard main" id="prc"><span class="gic">🔁</span><div><b>تمرین آزاد درس‌ها</b><small>مبحث هر درس را با جمله‌های دیگر، هر چند بار که بخواهی تمرین کن.</small></div></button>` : ''}
    ${practiceUnits().length ? `<button class="gcard main" id="spk"><span class="gic">🎤</span><div><b>تمرین گفتاری</b><small>جمله‌های درس را بلند بگو؛ برنامه می‌شنود و کلمه‌های اشتباه را نشان می‌دهد.</small></div></button>` : ''}
    <button class="gcard main" id="mis"><span class="gic">🩹</span><div><b>اشتباه‌های من</b><small>${myMistakes().length ? `${nf(Math.min(10, myMistakes().length))} کارتی که بیشتر غلط زده‌ای؛ مرور سبک، بدون اثر روی برنامه.` : 'هنوز اشتباهی ثبت نشده.'}</small></div></button>
    <button class="gcard main" id="sty"><span class="gic">🎧</span><div><b>داستان‌های شنیداری</b><small>داستان‌های کوتاه؛ گوش بده، بعد به سؤال‌ها جواب بده. ${nf(STORIES.filter(x => storyDone(x.id)).length)} از ${nf(STORIES.length)} انجام شده.</small></div></button>
    <button class="gcard" id="spd"><span class="gic">⚡</span><div><b>سرعت: درست یا غلط</b><small>۶۰ ثانیه. درست ۱+، غلط ۲−، پس حدس زدن ضرر دارد. بهترین: ${nf(best('speed'))}</small></div></button>
    <button class="gcard" id="mt"><span class="gic">🃏</span><div><b>جفت‌ها</b><small>کارت‌های رو‌به‌پایین؛ هر کلمه را با معنی‌اش جفت کن.</small></div></button>
    <button class="gcard" id="dc"><span class="gic">🎧</span><div><b>دیکته‌ی شنیداری</b><small>۱۰ کلمه می‌شنوی و تایپ می‌کنی. بهترین: ${nf(best('dict'))}/۱۰</small></div></button>
    <p class="hint">بازی‌ها با کلمه‌هایی است که تا حالا دیده‌ای و روی برنامه‌ی مرور اثری ندارند، فقط نشان می‌دهند واقعاً کجایی. بیرون رفتن از صفحه وسط بازی، بازی را باطل می‌کند.</p>
  </div>${nav()}`;
  bindNav();
  document.getElementById('lvl').onclick = levelIntro;
  document.getElementById('place').onclick = placementIntro;
  document.getElementById('spd').onclick = speedGame;
  document.getElementById('mt').onclick = matchGame;
  document.getElementById('dc').onclick = dictGame;
  document.getElementById('mis').onclick = startMistakes;
  document.getElementById('sty').onclick = storyList;
  const pr = document.getElementById('prc'); if (pr) pr.onclick = practicePick;
  const sp = document.getElementById('spk'); if (sp) sp.onclick = speakPick;
}

function renderGoals() {
  const all = MILESTONES.map(m => { const [a, b] = m.p(); return { m, a, b }; });
  const days = []; for (let i = 13; i >= 0; i--) { const k = addDays(dayKey(), -i); days.push({ k, L: S.log[k] }); }
  const maxA = Math.max(target(), ...days.map(d => (d.L && d.L.ans) || 0));
  $app().innerHTML = `<div class="page"><h2>اهداف</h2>
    ${weekReport()}
    ${reminderBox()}
    <section class="box"><div class="hint">۱۴ روز اخیر (خط = هدف روزانه)</div>
      <div class="chart" style="--goal:${target() / maxA * 100}%">${days.map(d => { const a = (d.L && d.L.ans) || 0; return `<div class="col ${d.L && d.L.met ? 'met' : ''}" title="${d.k}: ${a}"><i style="height:${a / maxA * 100}%"></i></div>`; }).join('')}</div></section>
    <section class="box"><div class="hint">رکوردها</div><div class="stats3"><div><b>${nf(streak())}</b><span>رکورد فعلی</span></div><div><b>${nf(S.bestStreak || 0)}</b><span>بهترین رکورد</span></div><div><b>${nf(totalAns())}</b><span>کل جواب‌ها</span></div></div></section>
    <section class="box">${all.map(g => S.achieved[g.m.id] ? `<div class="goal done"><span class="gi">${g.m.icon}</span><div>${esc(g.m.t)}</div><span class="sm">✓ ${new Date(S.achieved[g.m.id]).toLocaleDateString('fa-IR')}</span></div>` : goalRow(g)).join('')}</section>
    ${levelHistory()}
  </div>${nav()}`;
  bindNav(); bindReminder();
}

function renderRules() {
  const p = S.setup;
  $app().innerHTML = `<div class="page"><h2>📜 قوانین</h2>
    <ol class="rules">
      <li><b>اول مرور، بعد کلمه‌ی جدید.</b> تا مرورهای عقب‌افتاده تمام نشوند، کلمه‌ی جدید نمی‌آید.</li>
      <li><b>نمره را برنامه می‌دهد، نه خودت.</b> هیچ دکمه‌ی «بلد بودم» وجود ندارد. یا درست جواب می‌دهی یا نه.</li>
      <li><b>هر کارت جدید باید دو بار درست جواب داده شود</b> تا وارد برنامه‌ی مرور شود.</li>
      <li><b>غلط یعنی برگشت به روز اول.</b> کارتی که غلط بزنی فردا دوباره می‌آید، و برای ادامه باید شکل درستش را تایپ کنی.</li>
      <li><b>«نمی‌دانم»، تمام شدن وقت و بیرون رفتن از صفحه غلط حساب می‌شوند.</b> مترجم باز کردن وسط سؤال فایده‌ای ندارد.</li>
      <li><b>سرعت را دقتت تعیین می‌کند.</b> دقت مرور زیر ۸۰٪ یعنی کلمه‌ی جدید نصف، و زیر ۶۵٪ یعنی روز تثبیت بدون کلمه‌ی جدید. اگر در یک جلسه دقت مرورها زیر ۷۰٪ باشد، کلمه‌های جدید همان جلسه حذف می‌شوند.</li>
      <li><b>دروازه‌ی هر واحد آزمون است:</b> حداقل ۸۵٪، دست‌کم ۱۲ ساعت بعد از دیدن آخرین کارت. اگر رد شوی، ۱۲ ساعت صبر و مرور.</li>
      <li><b>محک سطح هر ۲۰ ساعت یک بار</b>، با جریمه‌ی حدس و چک دوباره.</li>
      <li><b>رکورد روزانه</b> یعنی رسیدن به هدف روزانه. هر ۷ روز پشت سر هم یک «یخ رکورد» می‌گیری (حداکثر ۲) که یک روز جاافتاده را می‌پوشاند.</li>
      <li><b>حالت بازگشت:</b> اگر ۲ روز یا بیشتر نبودی، تنبیه نمی‌شوی. ۲ روز هدف نصف است و مرورها سقف ۳۰ دارند تا راحت برگردی.</li>
    </ol>
    <button class="primary wide" id="placement">🎯 آزمون جایابی و شروع از سطح خودم</button>
    <h2>⚙️ برنامه‌ی من</h2>
    <form id="sf" class="setup">
      <label>ساعت قرار روزانه<input type="time" name="time" value="${p.time}"></label>
      <label>بعد از چه کاری / کجا؟<input name="cue" value="${esc(p.cue)}"></label>
      <label>سرعت یادگیری<select name="pace">${Object.entries(PACES).map(([k, v]) => `<option value="${k}" ${p.pace === k ? 'selected' : ''}>${v.t}: ${v.d}</option>`).join('')}</select></label>
      <label>هدف روزانه (تعداد جواب)<select name="target">${Object.entries(TARGETS).map(([k, v]) => `<option value="${k}" ${+p.target === +k ? 'selected' : ''}>${nf(k)}: ${v}</option>`).join('')}</select></label>
      <label>دلیل من<input name="why" value="${esc(p.why)}"></label>
      <button class="primary">ذخیره</button></form>
    <button class="ghost wide" id="chpass">🔑 تغییر رمز ورود</button>
    <button class="ghost wide" id="ics">📅 یادآور روزانه در تقویم گوشی (فایل ics.)</button>
    <button class="ghost wide" id="exp">💾 پشتیبان‌گیری از پیشرفت</button>
    <label class="ghost wide filebtn">📂 بازگردانی از پشتیبان<input type="file" id="imp" accept=".json" hidden></label>
    <p class="hint">پیشرفتت فقط روی همین مرورگر ذخیره می‌شود. هر چند وقت یک بار پشتیبان بگیر.</p>
    <button class="link danger" id="reset">پاک کردن همه‌چیز و شروع از اول</button>
  </div>${nav()}`;
  bindNav();
  document.getElementById('placement').onclick = placementIntro;
  document.getElementById('sf').onsubmit = e => { e.preventDefault(); const f = new FormData(e.target); Object.assign(S.setup, { time: f.get('time'), cue: f.get('cue'), pace: f.get('pace'), target: +f.get('target'), why: f.get('why') }); save(); toast('ذخیره شد'); };
  document.getElementById('chpass').onclick = () => hasCrypto ? lockScreen('change') : toast('تغییر رمز فقط روی نسخه‌ی آنلاین (https) ممکن است.');
  document.getElementById('ics').onclick = downloadICS;
  document.getElementById('exp').onclick = () => download('english-backup-' + dayKey() + '.json', JSON.stringify(S), 'application/json');
  document.getElementById('imp').onchange = e => { const f = e.target.files[0]; if (!f) return; f.text().then(async t => { let s = null; try { s = normalize(JSON.parse(t)); } catch (er) {} if (!s || !s.setup) return toast('فایل معتبر نیست.'); if (!(await ask('پیشرفت فعلی با فایل پشتیبان جایگزین شود؟'))) return; S = s; save(); go('home'); toast('بازگردانی شد'); }); };
  document.getElementById('reset').onclick = async () => { if (await ask('همه‌ی پیشرفت پاک شود؟') && await ask('مطمئنی؟ این کار برگشت ندارد.', 'پاک کن', 'نه')) { localStorage.removeItem(KEY); localStorage.removeItem(LOCK_KEY); S = fresh(); VIEW = 'home'; if (hasCrypto) lockScreen('new', render); else go('home'); } };
}

// ---------- یادآور هوشمند ----------
// برنامه سرور ندارد؛ پس وضعیت امروز در کش نوشته می‌شود و service worker (اگر مرورگر اجازه بدهد) فقط وقتی هدف امروز انجام نشده اعلان می‌دهد.
// اندروید کروم با برنامهٔ نصب‌شده این را پشتیبانی می‌کند، ولی زمان دقیق اجرا دست مرورگر است. تقویم گوشی تنها راه دقیق است.
function syncReminder() {
  if (!S.setup || !('caches' in window)) return;
  const L = S.log[dayKey()], s = streak();
  caches.open(CACHE_NAME).then(async c => {
    const old = await c.match('reminder-state').then(r => r && r.json()).catch(() => null);
    const st = { on: !!S.remind, time: S.setup.time, cue: S.setup.cue, day: dayKey(), met: !!(L && L.met), streak: s };
    if (old && old.notified) st.notified = old.notified;
    return c.put('reminder-state', new Response(JSON.stringify(st)));
  }).catch(() => {});
}
async function setReminder(on) {
  if (!on) { S.remind = false; save(); syncReminder(); return 'off'; }
  if (!('Notification' in window)) return 'unsupported';
  const perm = Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission();
  if (perm !== 'granted') return 'denied';
  S.remind = true; save(); syncReminder();
  try { const reg = await navigator.serviceWorker.ready; if (reg.periodicSync) { await reg.periodicSync.register('remind', { minInterval: 3600e3 }); return 'periodic'; } } catch (e) {}
  return 'noperiodic';
}
function reminderBox() {
  const st = !('Notification' in window) ? 'این مرورگر اعلان ندارد.' : S.remind ? 'روشن است.' : 'خاموش است.';
  return `<section class="box"><div class="hint">⏰ یادآور</div><p>ساعت قرارت: <b>${esc(S.setup.time.replace(/\d/g, d => "۰۱۲۳۴۵۶۷۸۹"[d]))}</b> · ${esc(S.setup.cue)}</p>
    <p class="hint">اعلان فقط وقتی می‌آید که هدف امروزت انجام نشده باشد؛ اگر رکوردت در خطر باشد، همین را می‌گوید. اعلان ${st}</p>
    <button class="ghost wide" id="rm-toggle">${S.remind ? '🔕 خاموش کردن اعلان' : '🔔 روشن کردن اعلان'}</button>
    <button class="ghost wide" id="rm-ics">📅 افزودن به تقویم گوشی (دقیق‌ترین راه)</button>
    <p class="hint" id="rm-note">اعلان برنامه روی گوشی فقط در حالت «نصب‌شده» و در اندروید کروم کار می‌کند و ساعتش دقیق نیست. اگر باید حتماً سر ساعت یادآوری شوی، تقویم را هم اضافه کن.</p></section>`;
}
function bindReminder() {
  const t = document.getElementById('rm-toggle'), i = document.getElementById('rm-ics');
  if (i) i.onclick = downloadICS;
  if (t) t.onclick = async () => {
    const r = await setReminder(!S.remind);
    const msg = { off: 'اعلان خاموش شد.', unsupported: 'این مرورگر اعلان ندارد؛ تقویم را استفاده کن.', denied: 'اجازهٔ اعلان داده نشد. از تنظیمات مرورگر باید باز شود.',
      periodic: 'اعلان روشن شد. یادآور در پس‌زمینه ثبت شد؛ ساعتش دقیق نیست.', noperiodic: 'اعلان روشن شد، ولی این مرورگر پس‌زمینه را پشتیبانی نمی‌کند؛ برای یادآوری سر ساعت تقویم را اضافه کن.' }[r];
    toast(msg); renderGoals();
  };
}
function download(name, text, type) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name;
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
function downloadICS() {
  const [h, m] = S.setup.time.split(':'), d = new Date(), z = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//english-coach//FA', 'BEGIN:VEVENT', 'UID:english-coach-' + Date.now(), 'DTSTAMP:' + z,
    `DTSTART:${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(h)}${pad(m)}00`, 'DURATION:PT15M', 'RRULE:FREQ=DAILY',
    'SUMMARY:تمرین انگلیسی 🔥', 'DESCRIPTION:' + (S.setup.cue + ' — فقط ۲ دقیقه شروع کن.').replace(/[,;]/g, ' '),
    'BEGIN:VALARM', 'TRIGGER:PT0M', 'ACTION:DISPLAY', 'DESCRIPTION:تمرین انگلیسی', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  download('english-reminder.ics', ics, 'text/calendar');
}

// ---------- راه‌اندازی اول ----------
function renderSetup() {
  $app().innerHTML = `<div class="page"><div class="huge center">🇬🇧</div><h1 class="center">مربی انگلیسی</h1>
    <p class="center">قبل از شروع، چهار سؤال کوتاه. این‌ها برای وقتی است که حوصله نداری؛ آن‌وقت همین جواب‌ها کمکت می‌کنند ادامه بدهی.</p>
    <form id="setup" class="setup">
      <label>۱. چرا می‌خواهی انگلیسی یاد بگیری؟ (دلیل واقعی خودت)<input name="why" required placeholder="مثلاً: می‌خواهم بدون زیرنویس فیلم ببینم"></label>
      <label>۲. هر روز چه ساعتی؟<input type="time" name="time" value="21:00" required></label>
      <label>۳. بعد از چه کاری یا کجا؟ (قرار گذاشتن با یک کار ثابت، احتمال انجامش را خیلی بالا می‌برد)<input name="cue" required placeholder="مثلاً: بعد از شام، روی مبل"></label>
      <label>۴. سرعت یادگیری<select name="pace">${Object.entries(PACES).map(([k, v]) => `<option value="${k}" ${k === 'slow' ? 'selected' : ''}>${v.t}: ${v.d}</option>`).join('')}</select></label>
      <label>هدف روزانه<select name="target">${Object.entries(TARGETS).map(([k, v]) => `<option value="${k}" ${k === '20' ? 'selected' : ''}>${nf(k)} جواب: ${v}</option>`).join('')}</select></label>
      <div class="hint">پیشنهاد برای شروع: سرعت «آرام» و هدف «سبک». بعداً می‌شود بیشترش کرد. شروع کوچک یعنی ادامه دادن.</div>
      <label class="check"><input type="checkbox" required> قبول دارم که نمره را برنامه می‌دهد، «نمی‌دانم» را صادقانه می‌زنم و اگر چند روز جا ماندم، به جای ول کردن فقط برمی‌گردم.</label>
      <button class="primary wide">شروع</button></form></div>`;
  document.getElementById('setup').onsubmit = e => {
    e.preventDefault(); const f = new FormData(e.target);
    S.setup = { why: f.get('why').trim(), time: f.get('time'), cue: f.get('cue').trim(), pace: f.get('pace'), target: +f.get('target') };
    S.created = Date.now(); S.lastOpen = dayKey(); save(); go('home');
    setTimeout(() => toast('اگر از قبل انگلیسی بلدی، از بخش «بازی و محک» آزمون جایابی را شروع کن تا درس‌های بلد را رد کنی.'), 800);
  };
}

// ---------- رمز ورود (قفل روی همین دستگاه) ----------
const LOCK_KEY = 'englishCoach.lock', RELOCK_MS = 3 * 6e4;
const hasCrypto = !!(window.crypto && crypto.subtle);
function lockRec() { try { return JSON.parse(localStorage.getItem(LOCK_KEY)); } catch (e) { return null; } }
const b64 = u8 => btoa(String.fromCharCode(...u8));
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function hashPass(pass, salt, iter) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveBits']);
  return b64(new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: iter }, k, 256)));
}
async function setPass(pass) {
  const salt = crypto.getRandomValues(new Uint8Array(16)), iter = 150000;
  const rec = { salt: b64(salt), iter, hash: await hashPass(pass, salt, iter), fails: 0, until: 0 };
  localStorage.setItem(LOCK_KEY, JSON.stringify(rec));
}
async function checkPass(pass) { const r = lockRec(); return !!r && (await hashPass(pass, unb64(r.salt), r.iter)) === r.hash; }
const toEnDigits = s => String(s).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));

let LOCKED = false, HIDDEN_AT = 0, BOOTED = false;
function lockScreen(mode, done) {
  // mode: 'new' (اولین بار) | 'open' (ورود) | 'change' (تغییر رمز)
  LOCKED = mode !== 'change';
  document.querySelector('.lock')?.remove();
  if (LOCKED) $app().style.visibility = 'hidden';
  const w = document.createElement('div'); w.className = 'lock';
  const field = (n, ph) => `<input type="password" name="${n}" inputmode="text" autocomplete="${n === 'p' && mode === 'open' ? 'current-password' : 'new-password'}" placeholder="${ph}" required>`;
  const body = {
    new: `<h2>🔒 یک رمز ورود بگذار</h2><p class="hint">از این به بعد برنامه بدون این رمز باز نمی‌شود. حداقل ۴ حرف یا عدد. رمز قابل بازیابی نیست؛ اگر فراموشش کنی باید پیشرفت را پاک کنی و از فایل پشتیبان برگردانی.</p>${field('n', 'رمز تازه')}${field('r', 'تکرار رمز')}<button class="primary wide">ذخیره‌ی رمز</button>`,
    open: `<h2>🔒 مربی انگلیسی</h2><p class="hint">رمز ورود را بزن.</p>${field('p', 'رمز')}<button class="primary wide">ورود</button><button type="button" class="link" data-forgot>رمز را فراموش کردم</button>`,
    change: `<h2>🔑 تغییر رمز</h2>${field('p', 'رمز فعلی')}${field('n', 'رمز تازه')}${field('r', 'تکرار رمز تازه')}<button class="primary wide">ذخیره</button><button type="button" class="ghost wide" data-cancel>انصراف</button>`,
  }[mode];
  w.innerHTML = `<form class="lbox setup" autocomplete="on">${body}<div class="lerr" aria-live="polite"></div></form>`;
  document.body.appendChild(w);
  const f = w.querySelector('form'), err = w.querySelector('.lerr'), btn = f.querySelector('.primary');
  const say = m => { err.textContent = m; };
  setTimeout(() => f.querySelector('input')?.focus(), 50);
  const finish = () => { w.remove(); LOCKED = false; $app().style.visibility = ''; done && done(); };
  const cancel = w.querySelector('[data-cancel]'); if (cancel) cancel.onclick = () => { w.remove(); };
  const forgot = w.querySelector('[data-forgot]');
  if (forgot) forgot.onclick = async () => {
    if (!(await ask('بدون رمز فقط یک راه هست: همه‌ی پیشرفت روی این گوشی پاک شود. بعد رمز تازه می‌گذاری و اگر فایل پشتیبان داری، از بخش قوانین برش می‌گردانی. پاک شود؟', 'ادامه', 'نه'))) return;
    if (!(await ask('مطمئنی؟ پیشرفت بدون فایل پشتیبان برنمی‌گردد.', 'پاک کن', 'نه'))) return;
    localStorage.removeItem(KEY); localStorage.removeItem(LOCK_KEY); S = fresh(); VIEW = 'home';
    lockScreen('new', done);
  };
  f.onsubmit = async e => {
    e.preventDefault(); if (btn.disabled) return;
    const v = n => toEnDigits((f.elements[n] || {}).value || '');
    btn.disabled = true;
    try {
      if (mode === 'open' || mode === 'change') {
        const r = lockRec(), now = Date.now();
        if (r && r.until > now) { say(`چند بار اشتباه زدی. ${nf(Math.ceil((r.until - now) / 1000))} ثانیه صبر کن.`); return; }
        if (!(await checkPass(v('p')))) {
          if (r) { r.fails = (r.fails || 0) + 1; if (r.fails >= 5) r.until = now + 30e3 * Math.pow(2, r.fails - 5); localStorage.setItem(LOCK_KEY, JSON.stringify(r)); }
          f.elements.p.value = ''; f.elements.p.focus();
          say(r && r.fails >= 5 ? `رمز اشتباه است. ${nf(Math.ceil((r.until - now) / 1000))} ثانیه صبر کن.` : 'رمز اشتباه است.'); return;
        }
        if (r) { r.fails = 0; r.until = 0; localStorage.setItem(LOCK_KEY, JSON.stringify(r)); }
        if (mode === 'open') return finish();
      }
      const n = v('n');
      if (n.length < 4) { say('رمز باید حداقل ۴ حرف یا عدد باشد.'); return; }
      if (n !== v('r')) { say('رمز و تکرارش یکی نیستند.'); f.elements.r.value = ''; return; }
      await setPass(n);
      if (mode === 'change') { w.remove(); toast('رمز عوض شد'); } else finish();
    } finally { btn.disabled = false; }
  };
}
function bootLock() {
  const start = () => { if (!BOOTED) { BOOTED = true; } render(); };
  if (!hasCrypto) return start(); // بدون https رمزنگاری در دسترس نیست؛ برنامه قفل نمی‌شود
  lockScreen(lockRec() ? 'open' : 'new', start);
}
document.addEventListener('visibilitychange', () => {
  if (!hasCrypto || !BOOTED) return;
  if (document.hidden) { HIDDEN_AT = Date.now(); return; }
  if (!LOCKED && lockRec() && HIDDEN_AT && Date.now() - HIDDEN_AT >= RELOCK_MS) lockScreen('open', null);
});

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  const hadController = !!navigator.serviceWorker.controller;
  // نسخهٔ تازه که فعال شد، اگر وسط تمرین نیستی خودکار صفحه را دوباره بارگذاری کن
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadController && VIEW === 'home' && !ACTIVE && !document.querySelector('.modal')) location.reload(); });
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshDeckSuggestions(); });
setInterval(refreshDeckSuggestions, 15000);
// هر دو ساعت، اگر برنامه باز است و کارتی موعدش رسیده، یادآوری مرور لایتنر
async function deckNudge() {
  if (LOCKED || document.hidden || ACTIVE || VIEW !== 'home' || document.querySelector('.modal')) return;
  const n = dueCards().length, last = S.deckNudge || 0;
  if (!n || Date.now() - last < suggestionInterval) return;
  S.deckNudge = Date.now(); save();
  if (await ask(`${nf(n)} کارت لایتنر آمادهٔ مرور است. الان مرورشان کنیم؟`, 'مرور کنیم', 'بعداً')) go('leitner');
}
setInterval(deckNudge, 30000);
bootLock();
