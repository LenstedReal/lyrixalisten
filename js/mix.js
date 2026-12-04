/* Lyrixa Listen — miks: vokal + koro + altyapı, reverb, ducking, limiter */
(function (SS) {
  'use strict';
  const { SR, S } = SS;

  function norm(a, p) {
    let m = 0;
    for (let i = 0; i < a.length; i++) { const v = Math.abs(a[i]); if (v > m) m = v; }
    if (m > 0) { const k = p / m; for (let i = 0; i < a.length; i++) a[i] *= k; }
  }

  // Freeverb tarzı reverb: 6 tarak + 3 tüm geçiren süzgeç, kanal başına
  function reverb(inp, wet) {
    const n = inp.length, oL = new Float32Array(n), oR = new Float32Array(n);
    const C = [1116, 1188, 1277, 1356, 1422, 1491], A = [556, 441, 341], room = 0.84, damp = 0.25;
    [[oL, 0], [oR, 23]].forEach(([out, sp]) => {
      const cb = C.map((c) => new Float32Array(c + sp)), ci = new Int32Array(6), cf = new Float64Array(6);
      const ab = A.map((c) => new Float32Array(c + sp)), ai = new Int32Array(3);
      for (let k = 0; k < n; k++) {
        const x = inp[k] * 0.03; let s = 0;
        for (let j = 0; j < 6; j++) { const b = cb[j], y = b[ci[j]]; cf[j] = y * (1 - damp) + cf[j] * damp; b[ci[j]] = x + cf[j] * room; ci[j] = ci[j] + 1 === b.length ? 0 : ci[j] + 1; s += y; }
        for (let j = 0; j < 3; j++) { const b = ab[j], bo = b[ai[j]], y = -s + bo; b[ai[j]] = s + bo * 0.5; ai[j] = ai[j] + 1 === b.length ? 0 : ai[j] + 1; s = y; }
        out[k] = s * wet;
      }
    });
    return [oL, oR];
  }

  // İleriye bakan tepe sınırlayıcı (5 ms atak, 90 ms bırakma)
  function master(L, R) {
    const n = L.length;
    let pk = 0;
    for (let i = 0; i < n; i++) pk = Math.max(pk, Math.abs(L[i]), Math.abs(R[i]));
    if (!pk) return;
    const pre = 1.5 / pk, thr = 0.9, la = Math.round(SR * 0.005), rel = Math.exp(-1 / (SR * 0.09)), gb = new Float32Array(n);
    let m = 1;
    for (let i = n - 1; i >= 0; i--) { const a = Math.max(Math.abs(L[i]), Math.abs(R[i])) * pre, req = a > thr ? thr / a : 1; m = Math.min(req, m + (1 - req) / la, 1); gb[i] = m; }
    let g = 1;
    for (let i = 0; i < n; i++) {
      g = Math.min(gb[i], 1 - (1 - g) * rel);
      const k = pre * g;
      L[i] = Math.max(-0.98, Math.min(0.98, L[i] * k));
      R[i] = Math.max(-0.98, Math.min(0.98, R[i] * k));
    }
  }

  SS.renderSong = function (song) {
    const n = Math.ceil(song.dur * SR), L = new Float32Array(n), R = new Float32Array(n), mL = new Float32Array(n), mR = new Float32Array(n);
    if (S.layers.beat) SS.renderMusic(song, mL, mR);

    let v = null, h = null;
    if (S.layers.vocal) {
      v = SS.voice(song.notes, song.vx, song.dur, song.seed); norm(v, 0.55);
      const auto = ['trio', 'gospel', 'band'].includes(S.ch);
      if (S.layers.choir || auto) { // ikinci satırdan itibaren üçlü üst armoni
        const hn = song.notes.filter((x) => x.li >= 1).map((x) => ({ ...x, m: x.h }));
        if (hn.length) { h = SS.voice(hn, { ...song.vx, fs: song.vx.fs * 1.05, bw: song.vx.bw * 1.1 }, song.dur, song.seed + 7); norm(h, 0.5); }
      }
    }

    // vokal zarfı → altyapıyı kıs (ducking)
    let envl = null;
    if (v) {
      envl = new Float32Array(n);
      let e = 0, mx = 0; const a = 1 - Math.exp(-1 / (SR * 0.06));
      for (let i = 0; i < n; i++) { e += (Math.abs(v[i]) - e) * a; envl[i] = e; if (e > mx) mx = e; }
      if (mx) for (let i = 0; i < n; i++) envl[i] /= mx;
    }

    const send = new Float32Array(n);
    for (let i = 0; i < n; i++) send[i] = (v ? v[i] : 0) + (h ? h[i] * 0.6 : 0) + (mL[i] + mR[i]) * 0.06;
    const [rL, rR] = reverb(send, song.g.dark ? 1.1 : song.g.soft ? 0.9 : 0.6);

    for (let i = 0; i < n; i++) {
      const d = envl ? 1 - 0.3 * envl[i] : 1, vv = v ? v[i] : 0, hh = h ? h[i] * 0.3 : 0;
      L[i] = mL[i] * 0.62 * d + vv + hh * 0.9 + rL[i];
      R[i] = mR[i] * 0.62 * d + vv + hh * 0.7 + rR[i];
    }
    master(L, R);
    return { L, R };
  };
})(window.SS);
