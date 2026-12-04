/* Lyrixa Listen — enstrümanlar ve altyapı (hepsi örneksiz sentez) */
(function (SS) {
  'use strict';
  const { SR, S, deg, mtof } = SS;

  /* ---------- davul seti (bir kez üretilir) ---------- */
  let KITC = null;
  function KIT() {
    if (KITC) return KITC;
    const N = (s) => new Float32Array(Math.floor(s * SR)), r = () => Math.random() * 2 - 1;
    const hpn = (a, c, env, mix) => { // yüksek geçiren gürültü katmanı
      let x1 = 0, y = 0;
      for (let i = 0; i < a.length; i++) { const t = i / SR, x = r(); y = c * (y + x - x1); x1 = x; a[i] += y * env(t) * mix; }
      return a;
    };
    const kick = N(0.45);
    { let ph = 0; for (let i = 0; i < kick.length; i++) { const t = i / SR; ph += (48 + 110 * Math.exp(-t * 30)) / SR; kick[i] = Math.sin(2 * Math.PI * ph) * Math.exp(-t * 6.5) + (t < 0.004 ? r() * 0.5 * (1 - t / 0.004) : 0); } }
    const snare = N(0.3);
    for (let i = 0; i < snare.length; i++) { const t = i / SR; snare[i] = Math.sin(2 * Math.PI * 185 * t) * Math.exp(-t * 22) * 0.6; }
    hpn(snare, 0.9, (t) => Math.exp(-t * 15), 0.7);
    const hat = hpn(N(0.09), 0.6, (t) => Math.exp(-t * 55), 1);
    const clap = hpn(N(0.3), 0.8, (t) => t < 0.03 ? Math.exp(-((t % 0.01) * 160)) : Math.exp(-(t - 0.03) * 16), 0.8);
    const dum = N(0.5);
    { let ph = 0; for (let i = 0; i < dum.length; i++) { const t = i / SR; ph += (85 + 40 * Math.exp(-t * 25)) / SR; dum[i] = Math.sin(2 * Math.PI * ph) * Math.exp(-t * 7) + (t < 0.006 ? r() * 0.3 : 0); } }
    const tek = N(0.18);
    for (let i = 0; i < tek.length; i++) { const t = i / SR; tek[i] = (Math.sin(2 * Math.PI * 820 * t) * 0.6 + Math.sin(2 * Math.PI * 1240 * t) * 0.3) * Math.exp(-t * 30); }
    hpn(tek, 0.7, (t) => Math.exp(-t * 60), 0.5);
    const davul = N(0.6);
    { let ph = 0, lp = 0; for (let i = 0; i < davul.length; i++) { const t = i / SR; ph += (58 + 30 * Math.exp(-t * 20)) / SR; lp += (r() - lp) * 0.05; davul[i] = Math.sin(2 * Math.PI * ph) * Math.exp(-t * 5) * 1.1 + lp * Math.exp(-t * 9) * 1.2; } }
    const stick = N(0.08);
    for (let i = 0; i < stick.length; i++) { const t = i / SR; stick[i] = Math.sin(2 * Math.PI * 1500 * t) * Math.exp(-t * 60) * 0.3; }
    hpn(stick, 0.5, (t) => Math.exp(-t * 90), 0.9);
    const zil = N(0.2);
    for (let i = 0; i < zil.length; i++) { const t = i / SR; zil[i] = (Math.sin(2 * Math.PI * 5200 * t) * 0.15 + Math.sin(2 * Math.PI * 7300 * t) * 0.1) * Math.exp(-t * 24); }
    hpn(zil, 0.5, (t) => Math.exp(-t * 24), 0.7);
    return (KITC = { kick, snare, hat, clap, dum, tek, davul, stick, zil });
  }

  /* ---------- tını üreteçleri ---------- */
  function env(t, dur, att, rel) { return Math.min(1, t / att) * (t > dur ? Math.max(0, 1 - (t - dur) / rel) : 1); }
  // Karplus-Strong telli çalgı (kanun, ud, gitar)
  function ks(f, dur, bright, decay) {
    const n = Math.floor((dur + 0.35) * SR), P = Math.max(2, Math.round(SR / f)), b = new Float32Array(P);
    let lp = 0;
    for (let i = 0; i < P; i++) { lp += (Math.random() * 2 - 1 - lp) * bright; b[i] = lp; }
    const a = new Float32Array(n);
    let idx = 0;
    for (let i = 0; i < n; i++) { const j = idx + 1 === P ? 0 : idx + 1, y = b[idx]; b[idx] = decay * 0.5 * (b[idx] + b[j]); a[i] = y; idx = j; }
    const rel = Math.floor(dur * SR);
    for (let i = rel; i < n; i++) a[i] *= Math.max(0, 1 - (i - rel) / (0.35 * SR));
    return a;
  }
  function ep(f, dur) { // elektrik piyano
    const n = Math.floor((dur + 0.4) * SR), a = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const t = i / SR, e = env(t, dur, 0.004, 0.3) * Math.exp(-t * 2.2);
      a[i] = e * (Math.sin(2 * Math.PI * f * t) + 0.35 * Math.sin(4 * Math.PI * f * t) * Math.exp(-t * 4) + 0.12 * Math.sin(6 * Math.PI * f * t) * Math.exp(-t * 6));
    }
    return a;
  }
  function pad(fs, dur, bright, att, vib) { // yaylı / pad: akort kaydırılmış testereler
    const n = Math.floor((dur + 0.5) * SR), a = new Float32Array(n), ph = new Float64Array(fs.length * 3), k = 1 - Math.exp(-2 * Math.PI * bright / SR);
    let lp = 0;
    for (let i = 0; i < n; i++) {
      const t = i / SR; let s = 0;
      for (let j = 0; j < fs.length; j++) {
        const vv = vib ? 1 + 0.003 * Math.sin(2 * Math.PI * 5.5 * t + j) : 1;
        for (let d = 0; d < 3; d++) { const q = j * 3 + d; ph[q] += fs[j] * (1 + (d - 1) * 0.004) * vv / SR; ph[q] -= Math.floor(ph[q]); s += ph[q] * 2 - 1; }
      }
      lp += (s - lp) * k;
      a[i] = lp * env(t, dur, att, 0.5) / (fs.length * 3);
    }
    return a;
  }
  function bell(f, dur) { // FM çan
    const n = Math.floor((dur + 1) * SR), a = new Float32Array(n);
    for (let i = 0; i < n; i++) { const t = i / SR; a[i] = Math.sin(2 * Math.PI * f * t + 2.2 * Math.exp(-t * 4) * Math.sin(2 * Math.PI * 3.5 * f * t)) * Math.exp(-t * 3) * Math.min(1, t / 0.002); }
    return a;
  }
  function box(f, dur) { // müzik kutusu
    const n = Math.floor((dur + 1.2) * SR), a = new Float32Array(n);
    for (let i = 0; i < n; i++) { const t = i / SR; a[i] = (Math.sin(2 * Math.PI * f * t) + 0.25 * Math.sin(2 * Math.PI * f * 4.07 * t) * Math.exp(-t * 6)) * Math.exp(-t * 2.5) * Math.min(1, t / 0.002); }
    return a;
  }
  function gtr(f, dur) { // distorsiyonlu güç akoru
    const a = ks(f, dur, 0.8, 0.995), b = ks(f * 1.5, dur, 0.8, 0.995), c = ks(f * 2, dur, 0.8, 0.995), o = new Float32Array(a.length), k = 1 - Math.exp(-2 * Math.PI * 3200 / SR);
    let lp = 0;
    for (let i = 0; i < a.length; i++) { lp += (Math.tanh((a[i] + b[i] + c[i]) * 3) - lp) * k; o[i] = lp * 0.5; }
    return o;
  }
  function bassN(f, dur) {
    const n = Math.floor((dur + 0.08) * SR), a = new Float32Array(n), k = 1 - Math.exp(-2 * Math.PI * 700 / SR);
    let ph = 0, lp = 0;
    for (let i = 0; i < n; i++) { const t = i / SR; ph += f / SR; ph -= Math.floor(ph); lp += (Math.sin(2 * Math.PI * ph) * 0.8 + (ph * 2 - 1) * 0.5 - lp) * k; a[i] = lp * env(t, dur, 0.005, 0.08); }
    return a;
  }
  function s808(f, dur) {
    const n = Math.floor((dur + 0.1) * SR), a = new Float32Array(n);
    let ph = 0;
    for (let i = 0; i < n; i++) { const t = i / SR; ph += f * (1 + 0.6 * Math.exp(-t * 40)) / SR; a[i] = Math.tanh(Math.sin(2 * Math.PI * ph) * 1.8) * Math.exp(-t * 1.1) * env(t, dur, 0.002, 0.1); }
    return a;
  }
  function zurna(f, dur) {
    const n = Math.floor((dur + 0.1) * SR), a = new Float32Array(n), k = 1 - Math.exp(-2 * Math.PI * 2500 / SR);
    let ph = 0, lp = 0;
    for (let i = 0; i < n; i++) { const t = i / SR; ph += f * (1 + 0.006 * Math.sin(2 * Math.PI * 6 * t)) / SR; ph -= Math.floor(ph); lp += ((ph < 0.3 ? 1 : -0.43) - lp) * k; a[i] = lp * env(t, dur, 0.03, 0.1) * 0.6; }
    return a;
  }

  // Sesi stereo kanallara ekler (pan -1..1)
  function addS(L, R, t0, arr, g, pan) {
    const i0 = Math.round(t0 * SR), gl = g * Math.cos((pan + 1) * Math.PI / 4), gr = g * Math.sin((pan + 1) * Math.PI / 4);
    for (let i = 0; i < arr.length; i++) { const j = i0 + i; if (j >= L.length) break; if (j < 0) continue; L[j] += arr[i] * gl; R[j] += arr[i] * gr; }
  }
  function lead(ins, f, d) {
    return ins === 'strings' ? pad([f], d, 2600, 0.06, 1) : ins === 'zurna' ? zurna(f, d) : ins === 'bell' ? bell(f, d)
      : ins === 'box' ? box(f, d) : ins === 'guitar' ? ks(f, d, 0.7, 0.997) : ks(f, d, 0.55, 0.996);
  }

  /* ---------- altyapı ---------- */
  SS.renderMusic = function (song, L, R) {
    const g = song.g, { barDur, st, nb } = song, kit = KIT(), bassOf = (pc) => 36 + ((song.key + pc) % 12 + 12) % 12;
    for (let b = 0; b < nb; b++) {
      const t0 = b * barDur, last = b === nb - 1, cd = g.pr[b % g.pr.length];
      const ch = [0, 2, 4].map((x) => song.key + deg(g.sc, cd + x)), bm = bassOf(deg(g.sc, cd));
      for (let s = 0; s < g.m; s++) {
        if (last && s > 0) break;
        const t = t0 + s * st, at = (p) => p && p[s] === 'x';
        if (at(g.K)) { addS(L, R, t, kit.kick, 0.95, 0); song.kicks.push(t); }
        if (at(g.S)) addS(L, R, t, kit.snare, 0.5, 0);
        if (at(g.C)) addS(L, R, t, kit.clap, 0.45, 0.12);
        if (at(g.H)) addS(L, R, t, g.sc === 'hicaz' ? kit.zil : kit.hat, 0.2, 0.3);
        if (at(g.D)) { addS(L, R, t, S.genre === 'halay' ? kit.davul : kit.dum, 0.8, 0); song.kicks.push(t); }
        if (at(g.T)) addS(L, R, t, S.genre === 'halay' ? kit.stick : kit.tek, 0.42, -0.2);
        if (at(g.B)) { const d = st * (g.b808 ? 4 : 1.8); addS(L, R, t, g.b808 ? s808(mtof(bm), d) : bassN(mtof(bm), d), g.b808 ? 0.7 : 0.5, 0); }
      }
      const cf = ch.map((m) => mtof(m)), bd = last ? barDur * 0.9 : barDur;
      if (g.ins === 'strings' || g.ins === 'zurna' || g.dark) addS(L, R, t0, pad(cf, bd, g.dark ? 600 : 1500, 0.25, 1), g.dark ? 0.5 : 0.32, 0);
      if (g.ins === 'keys') {
        const beats = g.m / 4;
        for (let q = 0; q < (last ? 1 : beats); q++) for (const f of cf) addS(L, R, t0 + q * 4 * st, ep(f, st * 3), 0.16, (f % 3) - 1);
        if (S.genre === 'pop' || S.genre === 'birthday') addS(L, R, t0, pad(cf, bd, 1100, 0.3, 0), 0.16, 0);
      }
      if (g.ins === 'guitar') for (let q = 0; q < (last ? 1 : g.m / 2); q++) addS(L, R, t0 + q * 2 * st, gtr(mtof(bm + 12), st * 1.6), 0.38, -0.15);
      if (g.ins === 'kanun' || g.ins === 'bell' || g.ins === 'box') {
        const up = g.ins === 'kanun' ? 12 : 24, step = g.ins === 'box' ? (g.m === 12 ? 2 : 4) : 2, arp = [0, 1, 2, 1];
        for (let q = 0; q < (last ? 1 : g.m / step); q++) {
          const f = cf[arp[q % 4]] * Math.pow(2, up / 12);
          addS(L, R, t0 + q * step * st, g.ins === 'bell' ? bell(f, st * step) : g.ins === 'box' ? box(f, st * step) : ks(f, st * step, 0.6, 0.996), g.ins === 'bell' ? 0.12 : 0.2, (q % 2) ? 0.35 : -0.35);
        }
        if (g.ins === 'kanun') addS(L, R, t0, pad(cf, bd, 1200, 0.2, 1), 0.18, 0);
      }
    }
    // Giriş: ilk satırın melodisini enstrüman çalar (nakarat ipucu)
    const off = song.intro * song.barDur, ln = song.lines[0];
    if (ln) song.notes.filter((n) => n.li === 0 && n.t - ln.t0 < off - 0.05)
      .forEach((n) => addS(L, R, n.t - ln.t0 + (song.intro - 1) * song.barDur, lead(g.ins, mtof(n.m + 12), Math.max(0.12, n.d * 0.9)), g.ins === 'strings' ? 0.35 : 0.28, 0.2));
  };
})(window.SS);
