// Giriş sahnesi (piktogram, 2026-12-20): kalabalıktan mesaj/sipariş/stok talepleri gelir, dükkân sahibi yetişemez;
// yanındaki Sien botu talepleri alır, CRM/ERP/SKU'ya işler ve herkese cevap verir. Müşteriler birbirine tavsiye eder.
// Gece sahnesindeki müşteri figürü de aynı çizimden (svg[data-pg]).
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const mk = (tag, at, parent) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); if (parent) parent.appendChild(e); return e; };
  const CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>';

  // Piktogram: 100x200 yerel ölçü. Omuz (50,60), kalça (50,114). Uzuvların altında zemin renginde ince boşluk (levha tarzı).
  const line = (g, d, w, col, gap) => {
    const at = { d, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
    mk('path', { ...at, stroke: gap, 'stroke-width': w + 6 }, g);
    mk('path', { ...at, stroke: col, 'stroke-width': w }, g);
  };
  // Diz ve dirsekte boşluk çizgisi yok: uzuv tek parça görünür
  const seg = (g, d, w, col) => mk('path', { d, fill: 'none', stroke: col, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
  const leg = (g, col, gap) => { const t = mk('g', {}, g); seg(t, 'M50 114 L50 154', 22, gap); const k = mk('g', {}, t); seg(k, 'M50 154 L50 192 L59 194', 16, col); seg(t, 'M50 114 L50 156', 16, col); return { t, k }; };
  const arm = (g, col, gap) => { const u = mk('g', {}, g); seg(u, 'M50 60 L50 88', 18, gap); const f = mk('g', {}, u); seg(f, 'M50 88 L50 116', 12, col); seg(u, 'M50 60 L50 90', 12, col); return { u, f }; };
  const fig = (parent, kind, col, gap) => {
    const g = mk('g', {}, parent), P = { g };
    if (kind === 'box') line(g, 'M50 62 L60 94 L74 92', 11, col, gap);
    else if (kind !== 'bot' && kind !== 'owner') P.ab = arm(g, col, gap);
    P.lb = leg(g, col, gap);
    line(g, 'M50 62 L50 106', 32, col, gap);
    if (kind !== 'bot') mk('circle', { cx: 50, cy: 24, r: 17, fill: col }, g);
    P.lf = leg(g, col, gap);
    if (kind === 'walk') P.af = arm(g, col, gap);
    if (kind === 'phone') {
      const a = mk('g', {}, g); line(a, 'M50 62 L64 96 L80 74', 11, col, gap);
      mk('rect', { x: 73, y: 46, width: 15, height: 25, rx: 3.5, fill: gap, stroke: col, 'stroke-width': 4, transform: 'rotate(16 80 58)' }, a);
      P.hand = [82, 56];
    }
    if (kind === 'box') {
      mk('rect', { x: 62, y: 72, width: 44, height: 38, rx: 3, fill: col, stroke: gap, 'stroke-width': 5 }, g);
      mk('path', { d: 'M78 72v9l6-4 6 4v-9', fill: gap }, g);
      line(g, 'M50 62 L68 96 L88 90', 11, col, gap);
      P.hand = [84, 74];
    }
    return P;
  };
  // Yürüme adımı (ph: radyan). Yüzü sağa dönük figür; ileri = saat yönünün tersi.
  const pose = (P, ph) => {
    const s = Math.sin(ph), sb = Math.sin(ph + Math.PI);
    const kn = (x) => 6 + 34 * Math.max(0, Math.sin(x - 1.1));
    P.lf.t.setAttribute('transform', `rotate(${-24 * s} 50 114)`); P.lf.k.setAttribute('transform', `rotate(${kn(ph)} 50 154)`);
    P.lb.t.setAttribute('transform', `rotate(${-24 * sb} 50 114)`); P.lb.k.setAttribute('transform', `rotate(${kn(ph + Math.PI)} 50 154)`);
    if (P.af) { P.af.u.setAttribute('transform', `rotate(${22 * s} 50 60)`); P.af.f.setAttribute('transform', `rotate(${-14 - 12 * Math.max(0, -s)} 50 88)`); }
    if (P.ab) { P.ab.u.setAttribute('transform', `rotate(${22 * sb} 50 60)`); P.ab.f.setAttribute('transform', `rotate(${-14 - 12 * Math.max(0, -sb)} 50 88)`); }
    P.g.setAttribute('transform', `translate(0 ${-2.2 * Math.abs(Math.cos(ph))})`);
  };

  // Gece sahnesi: telefonlu müşteri (durağan)
  document.querySelectorAll('svg[data-pg]').forEach((svg) => {
    const gap = getComputedStyle(svg.closest('.gstage') || document.body).backgroundColor;
    const P = fig(mk('g', { transform: 'translate(10 6)' }, svg), svg.dataset.pg, '#4B505C', gap);
    pose(P, 0.35);
  });

  const scene = document.getElementById('hscene');
  if (!scene) return;
  const svg = scene.querySelector('.hsvg'), fx = scene.querySelector('.hfx');
  const BG = '#EEF0F3', CROWD = '#59606D';
  const W = 640;
  // Şeritler: arka (küçük, silik) → ön (büyük, alttan kaybolur)
  const LANES = [
    { y: 62, s: 0.44, o: 0.3, n: 4, v: 15 },
    { y: 136, s: 0.6, o: 0.46, n: 4, v: 21 },
    { y: 470, s: 0.92, o: 0.6, n: 2, v: 30 },
  ];
  const KINDS = ['phone', 'walk', 'phone', 'box', 'phone', 'walk'];
  const layer = (o) => mk('g', { opacity: o }, svg);
  const walkers = [];
  let kix = 0;
  const addLane = (L, li) => {
    const g = layer(L.o);
    for (let i = 0; i < L.n; i++) {
      const dir = (i + li) % 2 ? -1 : 1, kind = KINDS[kix++ % KINDS.length];
      const outer = mk('g', {}, g), flip = mk('g', {}, outer);
      if (dir < 0) flip.setAttribute('transform', 'translate(100 0) scale(-1 1)');
      const P = fig(flip, kind, CROWD, BG);
      walkers.push({ P, outer, dir, kind, s: L.s, y: L.y, v: L.v * (0.85 + ((i * 37) % 30) / 100), x: (W + 140) * ((i + 0.5 * li) / L.n) - 100, ph: i * 1.7 + li, lane: li });
    }
  };
  addLane(LANES[0], 0); addLane(LANES[1], 1);

  // Dükkân sahibi (ortada, yetişemiyor) ve Sien botu (yanında)
  const OW = { x: 150, y: 246, s: 1 }, BOT = { x: 352, y: 240, s: 1.03 };
  const og = mk('g', { transform: `translate(${OW.x} ${OW.y}) scale(${OW.s})` }, svg);
  const OP = fig(og, 'owner', '#3C414C', BG);
  OP.lf.t.setAttribute('transform', 'rotate(-7 50 114)'); OP.lb.t.setAttribute('transform', 'rotate(7 50 114)');
  const dn = mk('g', { class: 'arm-dn' }, og); line(dn, 'M50 62 L56 92 L58 118', 11, '#3C414C', BG);
  const up = mk('g', { class: 'arm-up' }, og); line(up, 'M50 62 L82 70 L70 30', 11, '#3C414C', BG);
  const qm = mk('g', { class: 'qm', fill: '#3C414C', 'font-family': 'Manrope,system-ui,sans-serif', 'font-weight': 700 }, og);
  [[2, 2, 26], [82, -8, 22], [104, 20, 16]].forEach(([x, y, f]) => { mk('text', { x, y, 'font-size': f }, qm).textContent = '?'; });
  mk('path', { d: 'M-8 30c4-4 4 4 8 0s4 4 8 0M112 44c4-4 4 4 8 0s4 4 8 0', fill: 'none', stroke: '#3C414C', 'stroke-width': 2.5, 'stroke-linecap': 'round' }, qm);
  const okb = mk('g', { class: 'okb' }, og);
  mk('circle', { cx: 86, cy: 6, r: 13, fill: '#B9FF66' }, okb);
  mk('path', { d: 'M80 6l4 4 8-8', fill: 'none', stroke: '#191A23', 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, okb);

  const bg = mk('g', { class: 'bot', transform: `translate(${BOT.x} ${BOT.y}) scale(${BOT.s})` }, svg);
  mk('ellipse', { cx: 50, cy: 200, rx: 46, ry: 7, fill: '#B9FF66', opacity: 0.55 }, bg);
  const BP = fig(bg, 'bot', '#191A23', BG);
  BP.lf.t.setAttribute('transform', 'rotate(-5 50 114)'); BP.lb.t.setAttribute('transform', 'rotate(5 50 114)');
  line(bg, 'M50 62 L34 92 L36 118', 11, '#191A23', BG);
  const barm = mk('g', {}, bg); line(barm, 'M50 62 L68 92 L80 76', 11, '#191A23', BG);
  mk('circle', { cx: 50, cy: 23, r: 20, fill: '#191A23' }, bg);
  mk('image', { href: 'a/sien-ikon-beyaz.svg', x: 37, y: 10, width: 26, height: 26 }, bg);
  const ring = mk('circle', { class: 'bring', cx: 50, cy: 23, r: 26, fill: 'none', stroke: '#B9FF66', 'stroke-width': 4 }, bg);

  addLane(LANES[2], 2);

  // Konumlar (sahne ölçüsü → piksel)
  const k = () => fx.clientWidth / W;
  const at = (x, y) => ({ x: x * k(), y: y * k() });
  const handOf = (w) => { const hx = w.dir > 0 ? (w.P.hand?.[0] ?? 70) : 100 - (w.P.hand?.[0] ?? 70); return at(w.x + hx * w.s, w.y + (w.P.hand?.[1] ?? 60) * w.s); };
  const headOf = (w) => at(w.x + 50 * w.s, w.y + 6 * w.s);
  const BOTHEAD = () => at(BOT.x + 50 * BOT.s, BOT.y - 6);
  const OWNHEAD = () => at(OW.x + 50, OW.y - 4);
  const seen = (w) => w.x > 30 && w.x < W - 30 - 100 * w.s;
  const pick = (f = () => true) => { const c = walkers.filter((w) => seen(w) && f(w)); return c[Math.floor(Math.random() * c.length)]; };

  const place = () => walkers.forEach((w) => w.outer.setAttribute('transform', `translate(${w.x.toFixed(1)} ${w.y}) scale(${w.s})`));
  walkers.forEach((w) => pose(w.P, w.ph));
  place();
  if (still) {
    scene.classList.add('on');
    scene.querySelectorAll('.hmods span').forEach((m) => m.classList.add('on'));
    return;
  }

  let run = false, last = 0;
  new IntersectionObserver((es) => { run = es[0].isIntersecting; if (run) { last = performance.now(); requestAnimationFrame(tick); } }, { threshold: 0.05 }).observe(scene);
  function tick(t) {
    if (!run) return;
    const dt = Math.min(0.05, (t - last) / 1000); last = t;
    for (const w of walkers) {
      w.x += w.dir * w.v * dt;
      const span = 100 * w.s;
      if (w.dir > 0 && w.x > W + 20) w.x = -span - 20;
      if (w.dir < 0 && w.x < -span - 20) w.x = W + 20;
      w.ph += dt * w.v / 9.5;
      pose(w.P, w.ph);
    }
    place();
    requestAnimationFrame(tick);
  }

  // Talep balonları
  const chip = (cls, html) => { const d = document.createElement('div'); d.className = `hchip ${cls}`; d.innerHTML = html; fx.appendChild(d); return d; };
  const tr = (p, sc) => `translate(${p.x}px,${p.y}px) translate(-50%,-100%) scale(${sc})`;
  const fly = (d, a, b, ms, end = 1, endO = 1) => d.animate([
    { transform: tr(a, 0.6), opacity: 0 },
    { transform: tr({ x: (a.x + b.x) / 2, y: Math.min(a.y, b.y) - 34 * k() }, 1), opacity: 1, offset: 0.45 },
    { transform: tr(b, end), opacity: endO },
  ], { duration: ms, easing: 'cubic-bezier(.45,0,.25,1)', fill: 'forwards' }).finished;
  const flash = (m) => { const el = scene.querySelector(`.hmods [data-m="${m}"]`); el.classList.add('on'); setTimeout(() => el.classList.remove('on'), 1100); };
  const pulse = () => { ring.animate([{ opacity: 0.9, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(1.6)' }], { duration: 800, easing: 'ease-out' });
    barm.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-14deg)' }, { transform: 'rotate(0)' }], { duration: 600, easing: 'ease-in-out' }); };
  const REQ = [
    { m: 'crm', t: 'Yeni mesaj', s: '“Fiyatı nedir?”', r: 'Cevaplandı' },
    { m: 'erp', t: 'Sipariş', s: '#1043 · 2 adet', r: 'Sipariş açıldı' },
    { m: 'sku', t: 'Stok sorusu', s: '“M beden var mı?”', r: 'Stok kontrol edildi' },
    { m: 'crm', t: 'Yorum', s: '“Kargo kaç gün?”', r: 'Yoruma cevap yazıldı' },
    { m: 'erp', t: 'Kargo', s: 'Takip no istedi', r: 'Takip no gönderildi' },
    { m: 'sku', t: 'Sipariş', s: 'SKU-204 · stok −1', r: 'Stok düşüldü' },
  ];
  let ri = 0;
  const nextReq = () => REQ[ri++ % REQ.length];
  const qHtml = (q) => `<i class="d ${q.m}"></i><b>${q.t}</b><small>${q.s}</small>`;
  const reply = (q) => {
    const w = pick(); const d = chip('r', `${CHECK}<b>${q.r}</b>`);
    fly(d, BOTHEAD(), w ? headOf(w) : at(560, 120), 1200, 0.9, 0).then(() => d.remove());
  };
  const handle = (q) => { pulse(); flash(q.m); reply(q); };
  const ask = async (q, toBot = true) => {
    const w = pick((x) => x.kind === 'phone') || pick(); if (!w) return null;
    const d = chip('q', qHtml(q));
    if (toBot) { await fly(d, handOf(w), BOTHEAD(), 1150, 0.7, 0); d.remove(); handle(q); return null; }
    return { d, from: handOf(w) };
  };
  const social = async () => {
    const a = pick((x) => x.lane === 1) || pick(); const b = pick((x) => x !== a); if (!a || !b) return;
    const d = chip('sp', '<span class="st">★★★★★</span><b>Tavsiye etti</b><small>“Çok memnun kaldım”</small>');
    await fly(d, headOf(a), headOf(b), 1500, 0.9, 0); d.remove();
    const q = { m: 'crm', t: 'Yeni lead', s: 'Tavsiyeyle geldi', r: 'Müşteri kaydedildi' };
    const c = chip('q', qHtml(q)); await fly(c, headOf(b), BOTHEAD(), 1150, 0.7, 0); c.remove(); handle(q);
  };

  (async () => {
    for (;;) {
      while (!run) await sleep(300);
      // 1) Talepler sahibine yığılır, yetişemez
      scene.classList.remove('on'); scene.classList.add('busy');
      const pile = [];
      for (let i = 0; i < 5; i++) {
        const q = nextReq(), r = await ask(q, false); if (!r) continue;
        // Yığın: başın iki yanında iki sütun, balonlar üst üste binmez ve sahneden taşmaz
        const o = OWNHEAD(), cw = r.d.offsetWidth, ch = r.d.offsetHeight, side = i % 2 ? 1 : -1;
        const x = Math.min(fx.clientWidth - cw / 2 - 6, Math.max(cw / 2 + 6, o.x + side * (cw / 2 + 4)));
        const to = { x, y: Math.max(ch + 6, o.y - Math.floor(i / 2) * (ch + 6)) };
        await fly(r.d, r.from, to, 900);
        pile.push({ d: r.d, q, to }); await sleep(260);
      }
      await sleep(900);
      // 2) Sien botu devreye girer: yığını alır, işler, cevaplar
      scene.classList.add('on'); pulse(); await sleep(500);
      for (const p of pile) { fly(p.d, p.to, BOTHEAD(), 700, 0.7, 0).then(() => { p.d.remove(); handle(p.q); }); await sleep(320); }
      await sleep(600); scene.classList.remove('busy');
      // 3) Yeni talepler doğrudan bota gider; arada müşteriler birbirine tavsiye eder
      for (let i = 0; i < 6; i++) {
        if (i === 2) social(); else ask(nextReq());
        await sleep(1300);
        while (!run) await sleep(300);
      }
      await sleep(2200);
    }
  })();
})();
