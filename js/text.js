/* Lyrixa Listen — metin: sayılar, kelimeler, heceler, sesler */
(function (SS) {
  'use strict';
  const { CN } = SS;

  const trLower = (s) => s.replace(/İ/g, 'i').replace(/I/g, 'ı').toLowerCase();
  const ON = ['', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'];
  const TE = ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan'];
  const END = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];

  function numTR(n) {
    n = +n; if (!n) return 'sıfır';
    let s = '';
    if (n >= 1000) { const k = Math.floor(n / 1000); s += (k > 1 ? numTR(k) + ' ' : '') + 'bin '; n %= 1000; }
    if (n >= 100) { const h = Math.floor(n / 100); s += (h > 1 ? ON[h] + ' ' : '') + 'yüz '; n %= 100; }
    return (s + TE[Math.floor(n / 10)] + ' ' + ON[n % 10]).trim();
  }

  // Satırı temiz kelimelere ayırır (sayılar yazıya çevrilir)
  function words(line, lang) {
    let s = lang === 'tr' ? trLower(line) : line.toLowerCase();
    s = s.replace(/\d+/g, (m) => ' ' + (lang === 'tr'
      ? (m.length < 5 ? numTR(m) : [...m].map(numTR).join(' '))
      : [...m].map((d) => END[d]).join(' ')) + ' ');
    s = s.replace(/[’'`]/g, '').replace(/[^a-zçğıöşüâîû\s-]/g, ' ');
    return s.split(/[\s-]+/).filter(Boolean);
  }

  // Heceleme: Türkçede her hecede tek ünlü; İngilizcede ünlü grupları (kaba kural)
  function syl(w, lang) {
    const V = lang === 'tr' ? 'aeıioöuüâîû' : 'aeiouy', c = [...w], N = [];
    for (let i = 0; i < c.length; i++) {
      if (V.includes(c[i])) {
        if (lang !== 'tr' && N.length && N[N.length - 1][1] === i - 1) N[N.length - 1][1] = i;
        else N.push([i, i]);
      }
    }
    if (lang !== 'tr' && N.length > 1) {
      const l = N[N.length - 1];
      if (l[0] === c.length - 1 && c[l[0]] === 'e' && !V.includes(c[l[0] - 1])) N.pop();
    }
    if (N.length < 2) return [w];
    const out = []; let st = 0;
    for (let k = 0; k < N.length - 1; k++) {
      const a = N[k][1], b = N[k + 1][0], n = b - a - 1, cut = n <= 1 ? a + 1 : b - 1;
      out.push(c.slice(st, cut).join('')); st = cut;
    }
    out.push(c.slice(st).join(''));
    return out;
  }

  // Sözleri satırlara böler; 14 heceden uzun satırları kelime sınırından ikiye ayırır
  function parse(text, lang) {
    const lines = [];
    for (const r of text.split(/\n+/).map((s) => s.trim()).filter(Boolean)) {
      let cur = [], cnt = 0;
      for (const w of words(r, lang)) {
        const s = syl(w, lang);
        if (cnt + s.length > 14 && cur.length) { lines.push(cur); cur = []; cnt = 0; }
        cur.push({ w, s }); cnt += s.length;
      }
      if (cur.length) lines.push(cur);
    }
    return lines.slice(0, 16);
  }

  // İngilizce yazımı Türkçe sese yaklaştırır (kaba)
  function enMap(s) {
    return s.replace(/tion/g, 'şın').replace(/igh/g, 'ay').replace(/oo|ue/g, 'U').replace(/sh/g, 'ş').replace(/ch/g, 'ç')
      .replace(/th/g, 't').replace(/ph/g, 'f').replace(/ck/g, 'k').replace(/qu/g, 'kv').replace(/c(?=[eiy])/g, 's')
      .replace(/[cq]/g, 'k').replace(/x/g, 'ks').replace(/w/g, 'v').replace(/j/g, 'c').replace(/ee|ea|ie/g, 'i')
      .replace(/ou|ow/g, 'a').replace(/ai|ay|ei|ey/g, 'e').replace(/oa/g, 'o').replace(/y$/, 'i').replace(/u/g, 'a').replace(/U/g, 'u');
  }

  // Hece → {ön ünsüzler, ünlü, son ünsüzler}
  function phon(s, lang) {
    if (lang === 'en') s = enMap(s);
    s = s.replace(/â/g, 'a').replace(/î/g, 'i').replace(/û/g, 'u');
    const ch = [...s], vi = ch.findIndex((x) => 'aeıioöuü'.includes(x));
    if (vi < 0) return { on: ch.filter((x) => CN[x]), v: 'ı', co: [] };
    return { on: ch.slice(0, vi).filter((x) => CN[x]), v: ch[vi], co: ch.slice(vi + 1).filter((x) => CN[x]) };
  }

  Object.assign(SS, { words, syl, parse, phon });
})(window.SS);
