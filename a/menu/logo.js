/* Logoyu menüye hazırlar, hepsi tarayıcıda: düz beyaz ya da siyah arka planı siler, boş kenarı kırpar, hangi renk zeminde kaybolduğunu bulur.
   Sonuç { ham, temiz, sil }: olduğu gibi hali, arka plansız hali (arka plan düz renk değilse yok) ve hangisiyle başlanacağı. */
(function () {
  const { RENK } = window.SienMenu;
  const DOG = Float32Array.from({ length: 256 }, (_, v) => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
  const isik = (r, g, b) => .2126 * DOG[r] + .7152 * DOG[g] + .0722 * DOG[b];
  const ZEMIN = Object.entries(RENK).map(([k, { z }]) => [k, isik(...[1, 3, 5].map((i) => parseInt(z.slice(i, i + 2), 16)))]);
  const tuval = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  const uzak = (d, i, r) => Math.max(Math.abs(d[i] - r[0]), Math.abs(d[i + 1] - r[1]), Math.abs(d[i + 2] - r[2]));

  // Kenar boyunca tek renk varsa o renk. Zaten saydam olan logoya dokunulmaz.
  function arkaPlan(d, w, h) {
    const k = []; for (let x = 0; x < w; x++) k.push(x, (h - 1) * w + x); for (let y = 0; y < h; y++) k.push(y * w, y * w + w - 1);
    if (k.some((i) => d[i * 4 + 3] < 250)) return null;
    const r = [0, 1, 2].map((n) => k.map((i) => d[i * 4 + n]).sort((a, b) => a - b)[k.length >> 1]);
    return k.filter((i) => uzak(d, i * 4, r) <= 20).length >= k.length * .96 ? r : null;
  }

  function sil(d, w, h, ar) {
    const n = w * h; let en = 0; for (let i = 0; i < n; i++) en = Math.max(en, uzak(d, i * 4, ar)); if (en < 40) return false;
    // Tek renkli logo: her nokta arka planla o renk arasında bir karışımdır; harflerin içindeki boşluk da açılır, kenarlar yumuşak kalır
    const on = [0, 0, 0]; let s = 0; for (let i = 0; i < n; i++) if (uzak(d, i * 4, ar) >= en * .85) { s++; for (let c = 0; c < 3; c++) on[c] += d[i * 4 + c]; }
    const f = on.map((v) => v / s), v = f.map((x, c) => x - ar[c]), vv = v[0] ** 2 + v[1] ** 2 + v[2] ** 2, oran = (i) => Math.min(1, Math.max(0, (v[0] * (d[i] - ar[0]) + v[1] * (d[i + 1] - ar[1]) + v[2] * (d[i + 2] - ar[2])) / vv));
    let dolu = 0, disi = 0; for (let i = 0; i < n; i++) { const k = i * 4; if (uzak(d, k, ar) <= 24) continue; dolu++; const t = oran(k); if ([0, 1, 2].some((c) => Math.abs(d[k + c] - ar[c] - t * v[c]) > 34)) disi++; }
    if (disi <= dolu * .02) {
      for (let i = 0; i < n; i++) { const k = i * 4, t = oran(k); for (let c = 0; c < 3; c++) d[k + c] = f[c]; d[k + 3] = t < .08 ? 0 : t > .92 ? 255 : t * 255; }
      return true;
    }
    // Çok renkli logo: arka plan rengindeki her yer açılır (harflerin içi de), logo kağıda basılmış gibi durur
    const git = new Uint8Array(n); for (let i = 0; i < n; i++) if (uzak(d, i * 4, ar) <= 24) git[i] = 1;
    // Sınırdaki iki sıra nokta arka planla karışıktır: karışan kadarı saydamlaşır, yoksa beyaz hale kalır
    const kenar = []; for (let i = 0; i < n; i++) if (!git[i]) {
      const x = i % w, y = (i - x) / w; let sinir = false, buyuk = 1;
      for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { const X = x + a, Y = y + b; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const j = Y * w + X; if (git[j]) sinir = true; else buyuk = Math.max(buyuk, uzak(d, j * 4, ar)); }
      if (sinir) { const t = uzak(d, i * 4, ar) / buyuk; if (t < .97) kenar.push([i, t]); }
    }
    for (const [i, t] of kenar) { const k = i * 4; for (let c = 0; c < 3; c++) d[k + c] = (d[k + c] - ar[c] * (1 - t)) / t; d[k + 3] = t * 255; }
    for (let i = 0; i < n; i++) if (git[i]) d[i * 4 + 3] = 0;
    return true;
  }

  function kirp(c) {
    const { width: w, height: h } = c, d = c.getContext('2d').getImageData(0, 0, w, h).data; let a = w, b = h, e = -1, f = -1;
    for (let y = 0, i = 3; y < h; y++) for (let x = 0; x < w; x++, i += 4) if (d[i] > 12) { if (x < a) a = x; if (x > e) e = x; if (y < b) b = y; if (y > f) f = y; }
    if (e < 0) return null; const y = tuval(e - a + 1, f - b + 1); y.getContext('2d').drawImage(c, -a, -b); return y;
  }

  // Zemine yakın ışıktaki noktalar çoksa logo o renkte kaybolur. tek: siyah, beyaz ya da gri tek renk; kaybolduğu zeminde ters rengiyle basılabilir.
  function tani(c) {
    const { width: w, height: h } = c, d = c.getContext('2d').getImageData(0, 0, w, h).data, say = ZEMIN.map(() => 0); let n = 0, bos = 0, koyu = 255, acik = 0, renk = 0;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 200) { bos++; continue; }
      const [r, g, b] = [d[i], d[i + 1], d[i + 2]], l = isik(r, g, b), u = Math.max(r, g, b); n++; koyu = Math.min(koyu, u); acik = Math.max(acik, u); renk = Math.max(renk, u - Math.min(r, g, b));
      ZEMIN.forEach(([, z], j) => { if ((Math.max(l, z) + .05) / (Math.min(l, z) + .05) < 1.8) say[j]++; });
    }
    if (!n || bos < w * h * .02) return { logoZor: '', logoTek: false };
    return { logoZor: ZEMIN.filter((_, j) => say[j] > n * .15).map(([k]) => k).join(' '), logoTek: renk < 40 && acik - koyu < 60 };
  }

  window.SienLogo = async (dosya, kucult) => {
    const b = await createImageBitmap(dosya, { imageOrientation: 'from-image' }), o = Math.min(1, 1000 / Math.max(b.width, b.height)), c = tuval(b.width * o, b.height * o), x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(b, 0, 0, c.width, c.height); b.close();
    const son = async (t) => ({ logo: await kucult(t, 420, true), ...tani(t) }), ham = await son(kirp(c) || c), p = x.getImageData(0, 0, c.width, c.height), ar = arkaPlan(p.data, c.width, c.height);
    if (!ar || !sil(p.data, c.width, c.height, ar)) return { ham };
    x.putImageData(p, 0, 0); const t = kirp(c); if (!t) return { ham };
    return { ham, temiz: await son(t), sil: Math.max(...ar) < 25 || Math.min(...ar) > 225 };
  };
})();
