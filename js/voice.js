/* Lyrixa Listen — ses motoru
   Klatt tarzı kaskad formant sentezi + gırtlak akış modeli.
   Her hece notasına oturur: ünsüzler vuruştan önce, ünlü vuruşta başlar ve nota boyunca uzar. */
(function (SS) {
  'use strict';
  const { SR, VF, CN, mtof } = SS;

  // Anahtar kareleri (zaman, değer) 5 ms'lik çerçevelere doldurur
  function fill(list, NF, fr, def, step) {
    const a = new Float32Array(NF);
    list.sort((x, y) => x[0] - y[0]);
    let j = 0;
    for (let k = 0; k < NF; k++) {
      const t = k * fr;
      while (j < list.length && list[j][0] <= t) j++;
      if (!list.length) a[k] = def;
      else if (j === 0) a[k] = list[0][1];
      else if (j >= list.length) a[k] = list[list.length - 1][1];
      else {
        const [t0, v0] = list[j - 1], [t1, v1] = list[j];
        a[k] = step ? v0 : v0 + (v1 - v0) * ((t - t0) / Math.max(1e-6, t1 - t0));
      }
    }
    return a;
  }

  // Bir ünsüzün genlik/gürültü/formant anahtar karelerini ekler
  function cons(K, c, t, L, VFm) {
    const e = t + L, p = (k, tt, v) => K[k].push([tt, v]);
    switch (c.t) {
      case 's': p('av', t, 0); p('av', e, 0); p('af', t, 0); p('af', t + L * 0.55, 0); p('af', t + L * 0.55 + 0.004, 0.9); p('af', t + L * 0.55 + 0.02, 0.15); p('af', e, 0); p('ff', t, c.f); p('ff', e, c.f); p('ah', t + L * 0.6, 0); p('ah', e, 0.22); K.F.push([e, VFm]); break;
      case 'vs': p('av', t, 0.18); p('av', t + L * 0.7, 0.12); p('av', e, 0.5); p('af', t + L * 0.65, 0); p('af', t + L * 0.7, 0.35); p('af', t + L * 0.8, 0); p('ff', t, c.f); p('ff', e, c.f); break;
      case 'f': p('av', t, 0); p('av', e, 0); p('af', t, 0); p('af', t + 0.015, c.a); p('af', e - 0.015, c.a); p('af', e, 0); p('ff', t, c.f); p('ff', e, c.f); break;
      case 'vf': p('av', t, 0.35); p('av', e, 0.35); p('af', t, 0); p('af', t + 0.015, c.a); p('af', e - 0.015, c.a); p('af', e, 0); p('ff', t, c.f); p('ff', e, c.f); if (c.F) K.F.push([t + 0.01, c.F], [e - 0.01, c.F]); break;
      case 'h': p('av', t, 0); p('av', e, 0); p('ah', t, 0); p('ah', t + 0.02, 0.6); p('ah', e, 0.5); K.F.push([t, VFm]); break;
      case 'n': case 'l': { const v = c.t === 'n' ? 0.5 : 0.65; p('av', t, v); p('av', e, v); K.F.push([t + 0.012, c.F], [e - 0.012, c.F]); break; }
      case 'r': p('av', t, 0.6); p('av', t + L * 0.35, 0.15); p('av', t + L * 0.65, 0.15); p('av', e, 0.6); K.F.push([t + 0.01, c.F], [e - 0.01, c.F]); break;
    }
    p('fq', t, c.q || 1.4);
  }

  // Gırtlak akışının türevi (açılma + kapanma); oq = açık kalma oranı
  function glot(p, oq) {
    const tp = oq * 0.7, tn = oq * 0.3;
    if (p < tp) return Math.sin(Math.PI * p / tp) * (Math.PI / (2 * tp));
    if (p < oq) return -Math.sin(Math.PI * 0.5 * (p - tp) / tn) * (Math.PI / (2 * tn));
    return 0;
  }

  SS.voice = function (notes, vox, dur, seed) {
    const fr = 0.005, NF = Math.ceil(dur / fr) + 4;
    const K = { av: [[0, 0]], af: [[0, 0]], ah: [[0, 0]], ff: [], fq: [], F: [], f0: [] };
    const vib = new Float32Array(NF);
    let prevEnd = 0;

    for (let i = 0; i < notes.length; i++) {
      const n = notes[i], nx = notes[i + 1];
      const on = n.p.on.map((c) => CN[c]).filter(Boolean), co = n.p.co.map((c) => CN[c]).filter(Boolean), VFm = VF[n.p.v] || VF['ı'];
      const pre = on.reduce((a, c) => a + c.len, 0), tv = n.t, tc = Math.max(prevEnd + 0.005, tv - pre), kk = pre > 0 ? Math.min(1, (tv - tc) / pre) : 1;
      if (tc - prevEnd > 0.06) { K.av.push([tc - 0.004, 0]); K.ah.push([tc - 0.004, 0]); }
      let te = n.t + n.d;
      if (nx) { const np = nx.p.on.map((c) => CN[c]).filter(Boolean).reduce((a, c) => a + c.len, 0); te = Math.min(te, nx.t - np * 0.9 - 0.01); }
      te = Math.max(te, tv + 0.07);
      const cl = co.reduce((a, c) => a + c.len, 0), tve = Math.max(tv + 0.05, te - cl);

      K.f0.push([tc - 0.005, mtof(n.m)]);
      let t = tc;
      for (const c of on) { const L = c.len * kk; cons(K, c, t, L, VFm); t += L; }
      K.F.push([tv + 0.03, VFm], [tve, VFm]);
      K.av.push([tv, on.length ? 0.3 : 0], [tv + 0.03, 1], [tve - 0.01, 0.92]);
      K.ah.push([tv + 0.02, 0.03]); K.af.push([tv, 0]);
      t = tve;
      for (const c of co) { const L = Math.max(0.03, (te - tve) / co.length); cons(K, c, t, L, VFm); t += L; }
      const gap = nx ? nx.t - 0.12 - te : 1;
      if (!co.length) K.av.push([te, gap > 0.06 ? 0 : 0.85]); else K.av.push([te + 0.005, 0]);
      if (gap > 0.06) { K.av.push([te + 0.04, 0]); K.ah.push([te + 0.04, 0]); }
      prevEnd = te;
      // uzun notalarda gecikmeli vibrato
      if (!vox.robot && n.d > 0.3) {
        const a = Math.floor((tv + 0.18) / fr), b = Math.min(NF, Math.floor(tve / fr));
        for (let k = a; k < b; k++) vib[k] = Math.min(1, (k - a) * fr / 0.25) * 32;
      }
    }

    const av = fill(K.av, NF, fr, 0), af = fill(K.af, NF, fr, 0), ah = fill(K.ah, NF, fr, 0), ff = fill(K.ff, NF, fr, 4000), fq = fill(K.fq, NF, fr, 1.4, true);
    const Fa = [0, 1, 2, 3].map((j) => fill(K.F.map((x) => [x[0], x[1][j]]), NF, fr, [500, 1500, 2500, 3500][j]));
    const f0 = fill(K.f0, NF, fr, 220, true), r = SS.rng(seed);

    // perde: portamento (log alanda yumuşatma) + vibrato + hafif kayma
    const tau = vox.robot ? 0.004 : 0.03, al = 1 - Math.exp(-fr / tau);
    let lf = Math.log(f0[0]), dr = 0;
    for (let k = 0; k < NF; k++) {
      lf += (Math.log(f0[k]) - lf) * al;
      dr = dr * 0.995 + (r() - 0.5) * 0.6;
      f0[k] = Math.exp(lf) * Math.pow(2, ((vib[k] * Math.sin(2 * Math.PI * 5.6 * k * fr)) + (vox.robot ? 0 : dr)) / 1200);
    }

    const N = Math.ceil(dur * SR), out = new Float32Array(N), T = 1 / SR, spf = fr * SR, BW0 = [70, 95, 150, 200];
    const cA = new Float64Array(4), cB = new Float64Array(4), cC = new Float64Array(4), s1 = new Float64Array(4), s2 = new Float64Array(4);
    let ph = 0, lastK = -1, jit = 0, fb0 = 0, fb2 = 0, fa1 = 0, fa2 = 0, fx1 = 0, fx2 = 0, fy1 = 0, fy2 = 0, hp = 0, hx = 0;
    const oq = vox.oq;

    for (let i = 0; i < N; i++) {
      const kf = i / spf, k = kf | 0, a = kf - k, k1 = Math.min(k + 1, NF - 1);
      if (k !== lastK) { // çerçeve başına rezonatör katsayıları
        lastK = k;
        for (let j = 0; j < 4; j++) {
          const F = Math.min(Fa[j][k] * vox.fs, SR * 0.45), B = BW0[j] * vox.bw;
          const C = -Math.exp(-2 * Math.PI * B * T), Bb = 2 * Math.exp(-Math.PI * B * T) * Math.cos(2 * Math.PI * F * T);
          cA[j] = 1 - Bb - C; cB[j] = Bb; cC[j] = C;
        }
        const w = 2 * Math.PI * Math.min(ff[k], SR * 0.45) / SR, q = fq[k] || 1.4, alp = Math.sin(w) / (2 * q), a0 = 1 + alp;
        fb0 = alp / a0; fb2 = -alp / a0; fa1 = -2 * Math.cos(w) / a0; fa2 = (1 - alp) / a0;
      }
      const f = f0[k] + (f0[k1] - f0[k]) * a, v = av[k] + (av[k1] - av[k]) * a, fa = af[k] + (af[k1] - af[k]) * a, h = ah[k] + (ah[k1] - ah[k]) * a;
      ph += f * T * (1 + jit);
      if (ph >= 1) { ph -= 1; jit = vox.robot ? 0 : (r() - 0.5) * 0.012; }
      const g = vox.robot ? (ph < 0.5 ? 0.5 : -0.5) : glot(ph, oq) * 0.12, nz = r() * 2 - 1;
      let x = v * g + h * nz * 0.12 * (ph < oq ? 1 : 0.5);
      for (let j = 0; j < 4; j++) { const y = cA[j] * x + cB[j] * s1[j] + cC[j] * s2[j]; s2[j] = s1[j]; s1[j] = y; x = y; }
      const fy = fb0 * nz + fb2 * fx2 - fa1 * fy1 - fa2 * fy2; fx2 = fx1; fx1 = nz; fy2 = fy1; fy1 = fy;
      let o = x * 0.35 + fy * fa * 0.5;
      if (vox.robot) o *= 0.6 + 0.4 * Math.sin(2 * Math.PI * 55 * i * T);
      hp = 0.986 * (hp + o - hx); hx = o; out[i] = hp;
    }
    return out;
  };
})(window.SS);
