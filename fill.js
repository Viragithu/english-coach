// اعمال fill-data.js روی درس‌ها (از data.js صدا زده می‌شود).
// ۱) هر کلمه‌ی FILL به درس مشخص‌شده اضافه می‌شود؛ کلمه‌ای که قبلاً در درس دیرتر بود به درس زودتر می‌آید (شناسه‌ی W_… ثابت می‌ماند).
// ۲) مثال کارت هر کلمه فقط باید کلمه‌هایی داشته باشد که تا همان درس آموزش داده شده‌اند؛ وگرنه جمله‌ی دیگری از همان درس (یا EXOV) جایش می‌آید.
// ۳) جمله‌ی تمرین آزادی که کلمه‌ی درس‌های بعد دارد، به اولین درسی می‌رود که همه‌ی کلمه‌هایش را آموزش داده است.
function applyFill(LESSONS, BANDS_) {
  const norm = s => String(s).toLowerCase().replace(/’/g, "'");
  const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const findEx = (l, en, ok) => {
    const re = new RegExp(`(^|[^A-Za-z'’])${reEsc(en)}(s|es|d|ed|ing|er)?(?=[^A-Za-z'’]|$)`, 'i');
    const pool = [...l.chunks, ...(l.dialog || []).map(d => [d[1], d[2]]), ...((l.rule && l.rule.ex) || []), ...(l.gram || []).map(g => [g[0], g[1]]), ...(l.more || []).map(g => [g[0], g[1]])];
    return pool.filter(p => re.test(p[0]) && (!ok || ok(p[0]))).sort((a, b) => a[0].length - b[0].length)[0];
  };
  const existing = en => { const k = norm(en); for (const l of LESSONS) { const w = l.words.find(x => norm(x[0]) === k); if (w) return w; } return BANDS_.flatMap(b => b.words).find(x => norm(x[0]) === k); };
  Object.keys(FILL).map(Number).sort((a, b) => a - b).forEach(n => {
    const l = LESSONS[n - 1];
    FILL[n].forEach(e => {
      const en = Array.isArray(e) ? e[0] : e;
      if (l.words.some(w => norm(w[0]) === norm(en))) return;
      const old = existing(en), hit = findEx(l, en);
      const fa = Array.isArray(e) && e[1] ? e[1] : old[1];
      l.words.push([old ? old[0] : en, fa, Array.isArray(e) && e[2] ? e[2] : hit ? hit[0] : old ? old[2] : en, Array.isArray(e) && e[3] ? e[3] : hit ? hit[1] : old ? old[3] : fa]);
    });
  });

  const NAMES = new Set(['alex', 'sara', 'iran', 'tehran', 'shiraz', 'ali', 'maryam', 'reza', 'sam', 'anna', 'tom', 'mina', 'sina', 'nima', 'london', 'paris', 'friday', 'monday', 'sunday', 'saturday', 'tuesday', 'wednesday', 'thursday', 'english', 'persian', 'iranian', 'canada', 'isfahan', 'tabriz', 'mashhad', 'a', 'an', 'the']);
  const CONTR = { "i'm": ['i', 'am'], "you're": ['you', 'are'], "he's": ['he', 'is'], "she's": ['she', 'is'], "it's": ['it', 'is'], "we're": ['we', 'are'], "they're": ['they', 'are'], "what's": ['what', 'is'], "where's": ['where', 'is'], "who's": ['who', 'is'], "how's": ['how', 'is'], "that's": ['that', 'is'], "there's": ['there', 'is'], "here's": ['here', 'is'], "let's": ['let', 'us'], "don't": ['do', 'not'], "doesn't": ['does', 'not'], "can't": ['can', 'not'], "isn't": ['is', 'not'], "aren't": ['are', 'not'], "i'd": ['i', 'would'], "i'll": ['i', 'will'], "wasn't": ['was', 'not'], "weren't": ['were', 'not'], "didn't": ['did', 'not'], "won't": ['will', 'not'], "i've": ['i', 'have'], "we'll": ['we', 'will'], "you'll": ['you', 'will'] };
  const IRR = { was: 'be', were: 'be', did: 'do', does: 'do', has: 'have', had: 'have', went: 'go', goes: 'go', saw: 'see', ate: 'eat', bought: 'buy', came: 'come', thought: 'think', children: 'child', better: 'good', us: 'we', him: 'he', me: 'i', his: 'he', mine: 'my', her: 'she', them: 'they' };
  const known = new Set();
  const isKnown = w => {
    if (known.has(w) || NAMES.has(w) || /^\d+$/.test(w) || !/[a-z]/.test(w)) return true;
    if (IRR[w] && known.has(IRR[w])) return true;
    const c = [];
    if (w.endsWith('ies')) c.push(w.slice(0, -3) + 'y');
    if (w.endsWith('es')) c.push(w.slice(0, -2));
    if (w.endsWith('s')) c.push(w.slice(0, -1));
    if (w.endsWith('ied')) c.push(w.slice(0, -3) + 'y');
    if (w.endsWith('ed')) { c.push(w.slice(0, -2)); c.push(w.slice(0, -1)); if (/(.)\1ed$/.test(w)) c.push(w.slice(0, -3)); }
    if (w.endsWith('ing')) { c.push(w.slice(0, -3)); c.push(w.slice(0, -3) + 'e'); if (/(.)\1ing$/.test(w)) c.push(w.slice(0, -4)); }
    if (w.endsWith('er')) { c.push(w.slice(0, -2)); c.push(w.slice(0, -1)); if (/(.)\1er$/.test(w)) c.push(w.slice(0, -3)); if (w.endsWith('ier')) c.push(w.slice(0, -3) + 'y'); }
    if (w.endsWith("'s")) c.push(w.slice(0, -2));
    return c.some(x => known.has(x));
  };
  const sentOk = s => norm(s).replace(/[.,!?;:"()]/g, '').split(/\s+/).filter(Boolean).every(t => (CONTR[t] || [t]).every(isKnown));
  const rehome = !(typeof NOREHOME !== 'undefined' && NOREHOME); // ابزار چک پوشش آن را خاموش می‌کند
  let pending = [];
  LESSONS.forEach(l => {
    l.words.forEach(w => norm(w[0]).split(/\s+/).forEach(x => known.add(x)));
    if (rehome) {
      const stay = [], later = [];
      (l.more || []).forEach(g => (sentOk(g[0]) ? stay : later).push(g));
      const back = pending.filter(g => sentOk(g[0]));
      pending = pending.filter(g => !sentOk(g[0])).concat(later);
      l.more.splice(0, l.more.length, ...stay, ...back);
    }
    l.words.forEach(w => {
      if (sentOk(w[2])) return;
      const hit = findEx(l, w[0], sentOk), ov = EXOV[norm(w[0])];
      if (hit) { w[2] = hit[0]; w[3] = hit[1]; }
      else if (ov) { w[2] = ov[0]; w[3] = ov[1]; }
    });
  });
  if (pending.length) LESSONS[LESSONS.length - 1].more.push(...pending); // هرگز کامل نشد: دست‌کم از بین نرود
}
