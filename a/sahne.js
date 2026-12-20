// Giriş arka plan sahnesi (2026-12-20, v2): başlığın arkasında, uzaktan bakılan küçük piktogramlar.
// Müşterilerden mesaj, mail ve sipariş gelir → dükkân sahibi yetişemez → Sien botu devreye girer, kesik çizgili oklarla
// cevaplar (CRM/ERP/SKU yanar) → müşteriler birbirine tavsiye eder, gelen yeni müşteri bota düşer. Arkada insanlar yürür.
// Paket kartlarındaki küçük figürler ve gece sahnesindeki müşteri de aynı çizimden.
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const mk = (tag, at, parent) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); if (parent) parent.appendChild(e); return e; };
  const LIME = '#B9FF66', INK = '#191A23', GREEN = '#2F6B0F';

  // ---- Piktogram: 100x200 yerel ölçü, sağa bakar. Baş (50,24), omuz (50,62), kalça (50,108), ayak y≈192 ----
  const pth = (pts) => 'M' + pts.map((p) => `${p[0]} ${p[1]}`).join(' L');
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const str = (g, d, w, col) => mk('path', { d, fill: 'none', stroke: col, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
  // Öndeki uzvun altında zemin renginde ince boşluk (levha tarzı); omuz/kalça ekleminde boşluk olmaz
  const limb = (g, from, pts, w, col, gap) => { if (gap) str(g, pth([lerp(from, pts[0], 0.4), ...pts]), w + 5, gap); str(g, pth([from, ...pts]), w, col); };
  const ST = { head: [50, 24], sh: [50, 62], hip: [50, 108], fl: [[53, 150], [55, 192]], bl: [[47, 150], [45, 192]] };
  const WK = { head: [53, 24], sh: [51, 62], hip: [50, 108], fl: [[62, 148], [70, 191]], bl: [[42, 150], [27, 185]] };
  const POSE = {
    stand: { ...ST, ba: [[45, 90], [44, 117]], fa: [[56, 90], [58, 117]] },
    text: { ...WK, ba: [[43, 89], [37, 114]], fa: [[62, 90], [80, 74]] },
    box: { ...WK, ba: [[62, 89], [84, 88]], fa: [[66, 92], [90, 88]] },
    bot: { ...ST, ba: [[44, 90], [42, 117]], fa: [[63, 89], [86, 80]] },
    owner: { ...ST, ba: [[45, 90], [44, 117]] },
    cart: { head: [61, 28], sh: [56, 64], hip: [50, 108], ba: [[70, 86], [94, 90]], fa: [[74, 88], [97, 92]] },
  };
  const torso = (g, p, col, gap) => { const d = pth([p.sh, [p.hip[0], p.hip[1] - 4]]); if (gap) str(g, d, 38, gap); str(g, d, 33, col); };
  const ITEM = {
    phone: (g, col, gap) => mk('rect', { x: 76, y: 61, width: 10, height: 16, rx: 2.5, fill: col, stroke: gap || 'none', 'stroke-width': 3, transform: 'rotate(-14 81 69)' }, g),
    bubble: (g, col) => {
      mk('path', { d: 'M84 20h28a5 5 0 0 1 5 5v13a5 5 0 0 1-5 5H98l-7 7v-7h-7a5 5 0 0 1-5-5V25a5 5 0 0 1 5-5z', fill: LIME, stroke: col, 'stroke-width': 3.5, 'stroke-linejoin': 'round' }, g);
      str(g, 'M88 28h20M88 35h13', 3.5, col);
    },
    mail: (g, col) => { mk('rect', { x: 80, y: 24, width: 32, height: 22, rx: 3, fill: LIME, stroke: col, 'stroke-width': 3.5 }, g); str(g, 'M82 27l14 10 14-10', 3.5, col); },
    box: (g, col) => { mk('rect', { x: 60, y: 64, width: 36, height: 30, rx: 2.5, fill: LIME, stroke: col, 'stroke-width': 4 }, g); str(g, 'M78 64v9', 3.5, col); },
    cart: (g, col) => {
      str(g, 'M97 92 L104 176 H158', 5, col);
      [[106, 148, 24, 26], [132, 148, 22, 26], [118, 121, 22, 26]].forEach(([x, y, w, h]) => mk('rect', { x, y, width: w, height: h, rx: 2, fill: LIME, stroke: col, 'stroke-width': 4 }, g));
      [110, 150].forEach((cx) => mk('circle', { cx, cy: 184, r: 6.5, fill: col }, g));
    },
  };
  // Duran figür. o: { kind, x, y (ayak ortası), s, dir (1 sağa, -1 sola), col, gap, items, noHead }
  const figure = (parent, o) => {
    const dir = o.dir || 1, p = POSE[o.kind];
    const g = mk('g', { transform: `translate(${o.x} ${o.y}) scale(${o.s * dir} ${o.s}) translate(-50 -192)` }, parent);
    if (o.kind === 'bot') mk('ellipse', { cx: 50, cy: 194, rx: 36, ry: 6, fill: LIME }, g);
    if (p.ba) limb(g, p.sh, p.ba, 14, o.col);
    limb(g, p.hip, p.bl, 17, o.col);
    torso(g, p, o.col, o.gap);
    if (!o.noHead) mk('circle', { cx: p.head[0], cy: p.head[1], r: 17, fill: o.col }, g);
    limb(g, p.hip, p.fl, 17, o.col, o.gap);
    if (p.fa) limb(g, p.sh, p.fa, 14, o.col, o.gap);
    (o.items || []).forEach((it) => ITEM[it](g, o.col, o.gap));
    return { g, at: (lx, ly) => ({ x: o.x + dir * o.s * (lx - 50), y: o.y + o.s * (ly - 192) }) };
  };
  // Yürüyen figür: bacaklar (ve serbest kollar) eklemden döner
  const walker = (parent, kind, col, gap) => {
    const o = mk('g', {}, parent), g = mk('g', {}, o), W = { o, g, kind };
    const p = POSE[kind === 'walk' ? 'stand' : kind];
    const legG = (front) => {
      const t = mk('g', {}, g), k = mk('g', {}, t);
      if (front) str(k, 'M50 152 L50 190 L57 192', 22, gap);
      str(k, 'M50 152 L50 190 L57 192', 17, col);
      if (front) str(t, 'M50 122 L50 146', 22, gap);
      str(t, 'M50 108 L50 153', 17, col);
      return { t, k };
    };
    const armG = (front) => {
      const u = mk('g', {}, g), f = mk('g', {}, u);
      if (front) str(f, 'M50 90 L50 116', 19, gap);
      str(f, 'M50 90 L50 116', 14, col);
      if (front) str(u, 'M50 72 L50 86', 19, gap);
      str(u, 'M50 62 L50 91', 14, col);
      return { u, f };
    };
    if (kind === 'walk') W.ab = armG(false); else limb(g, p.sh, p.ba, 14, col);
    W.lb = legG(false);
    torso(g, p, col, gap);
    mk('circle', { cx: p.head[0], cy: p.head[1], r: 17, fill: col }, g);
    W.lf = legG(true);
    if (kind === 'walk') W.af = armG(true); else limb(g, p.sh, p.fa, 14, col, gap);
    if (kind === 'text') ITEM.phone(g, col, gap);
    if (kind === 'box' || kind === 'cart') ITEM[kind](g, col);
    return W;
  };
  const pose = (W, ph) => {
    const s = Math.sin(ph), sb = Math.sin(ph + Math.PI);
    const kn = (x) => 6 + 34 * Math.max(0, Math.sin(x - 1.1));
    W.lf.t.setAttribute('transform', `rotate(${(-24 * s).toFixed(1)} 50 108)`); W.lf.k.setAttribute('transform', `rotate(${kn(ph).toFixed(1)} 50 152)`);
    W.lb.t.setAttribute('transform', `rotate(${(-24 * sb).toFixed(1)} 50 108)`); W.lb.k.setAttribute('transform', `rotate(${kn(ph + Math.PI).toFixed(1)} 50 152)`);
    if (W.af) { W.af.u.setAttribute('transform', `rotate(${(22 * s).toFixed(1)} 50 62)`); W.af.f.setAttribute('transform', `rotate(${(-14 - 12 * Math.max(0, -s)).toFixed(1)} 50 90)`); }
    if (W.ab) { W.ab.u.setAttribute('transform', `rotate(${(22 * sb).toFixed(1)} 50 62)`); W.ab.f.setAttribute('transform', `rotate(${(-14 - 12 * Math.max(0, -sb)).toFixed(1)} 50 90)`); }
    W.g.setAttribute('transform', `translate(0 ${(-2.4 * Math.abs(Math.cos(ph))).toFixed(2)})`);
  };

  // Gece sahnesi: telefonlu müşteri
  document.querySelectorAll('svg[data-pg]').forEach((svg) => {
    const gap = getComputedStyle(svg.closest('.gstage') || document.body).backgroundColor;
    figure(svg, { kind: 'text', x: 60, y: 198, s: 1, col: '#4B505C', gap, items: ['phone'] });
  });
  // Paket kartları: 1, 3, 5 kişi
  document.querySelectorAll('svg[data-pp]').forEach((s) => {
    const dark = !!s.closest('.star'), c1 = dark ? '#D2D5DB' : '#737985', c2 = dark ? '#7E838D' : '#B5BAC2';
    const n = +s.dataset.pp;
    if (n === 1) figure(s, { kind: 'text', x: 56, y: 97, s: 0.42, col: c1, items: ['phone', 'bubble'] });
    if (n === 3) {
      [34, 90].forEach((x) => figure(s, { kind: 'stand', x, y: 94, s: 0.34, col: c2 }));
      figure(s, { kind: 'text', x: 58, y: 98, s: 0.42, col: c1, items: ['phone', 'bubble'] });
    }
    if (n === 5) {
      [36, 64, 92].forEach((x) => figure(s, { kind: 'stand', x, y: 88, s: 0.28, col: c2 }));
      figure(s, { kind: 'text', x: 50, y: 98, s: 0.35, col: c1, items: ['phone'] });
      figure(s, { kind: 'box', x: 84, y: 98, s: 0.35, col: c1, items: ['box'] });
    }
  });

  const hero = document.getElementById('ahero'), svg = document.getElementById('hsvg'), stage = document.getElementById('hstage');
  if (!hero || !svg || !stage) return;
  const cards = hero.querySelector('.hcards');
  const BG = '#EEF0F3', CROWD = '#7B818C', OWNC = '#575D68', FAR = '#B9BEC6';
  // Ana sahne yerleşimi (tasarım kutusu içinde ayak noktaları; üçüncü değer yön)
  const LAY = {
    d: { w: 600, h: 430, C1: [66, 250, 1], P1: [212, 122, 1], P2: [302, 122, -1], C2: [542, 222, -1], OW: [262, 420, 1], BOT: [352, 420, 1], C3: [550, 420, -1] },
    m: { w: 380, h: 360, C1: [44, 196, 1], P1: [140, 98, 1], P2: [228, 98, -1], C2: [338, 186, -1], OW: [144, 350, 1], BOT: [226, 350, 1], C3: [344, 350, -1] },
  };
  let gen = 0, run = false, walkers = [], Wd = 0, defs, layer, ring, mid = 0, last = 0;

  // Kısa etiket (ok ortasında, küçük hap)
  const star = (cx, cy, r) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; d += `${i ? 'L' : 'M'}${(cx + rr * Math.cos(a)).toFixed(2)} ${(cy + rr * Math.sin(a)).toFixed(2)}`; } return d + 'Z'; };
  const tag = (parent, p, text, kind) => {
    const o = mk('g', { class: 'htag' + (kind === 'ok' ? ' ok' : ''), transform: `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})` }, parent);
    const g = mk('g', {}, o);
    const r = mk('rect', { y: -9, height: 18, rx: 9 }, g);
    const t = mk('text', { y: 3.3 }, g); t.textContent = text;
    const ic = kind ? 12 : 0, w = Math.ceil(t.getComputedTextLength()) + 15 + ic;
    r.setAttribute('x', -w / 2); r.setAttribute('width', w);
    t.setAttribute('x', -w / 2 + 8 + ic);
    if (kind === 'ok') mk('path', { class: 'hck', d: `M${-w / 2 + 8.5} 0.3l2.4 2.4 4.8-5` }, g);
    if (kind === 'star') mk('path', { class: 'hst', d: star(-w / 2 + 12.5, 0, 4.8) }, g);
    return g;
  };
  // Kesik çizgili ok: a → b, yukarı doğru hafif kavisli; çizilerek gelir, etiketi ortada
  const arrow = (a, b, o = {}) => {
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
    const A = { x: a.x + ux * 6, y: a.y + uy * 6 }, B = { x: b.x - ux * 9, y: b.y - uy * 9 };
    let nx = uy, ny = -ux; if (ny > 0) { nx = -nx; ny = -ny; }
    const bend = o.bend ?? 0.2, C = { x: (A.x + B.x) / 2 + nx * d * bend, y: (A.y + B.y) / 2 + ny * d * bend };
    const dd = `M${A.x.toFixed(1)} ${A.y.toFixed(1)} Q${C.x.toFixed(1)} ${C.y.toFixed(1)} ${B.x.toFixed(1)} ${B.y.toFixed(1)}`;
    const col = o.ok ? GREEN : '#80868F', g = mk('g', {}, layer), id = `hm${gen}_${++mid}`;
    g._m = mk('mask', { id, maskUnits: 'userSpaceOnUse', x: -50, y: -50, width: Wd + 100, height: 9999 }, defs);
    const mp = mk('path', { d: dd, fill: 'none', stroke: '#fff', 'stroke-width': 8, pathLength: 1, 'stroke-dasharray': '1 2', 'stroke-dashoffset': still ? 0 : 1 }, g._m);
    const p = mk('path', { d: dd, class: 'hdash', fill: 'none', stroke: col, 'stroke-width': 1.6, 'stroke-dasharray': '4 5', 'stroke-linecap': 'round', mask: `url(#${id})` }, g);
    const L = p.getTotalLength(), e = p.getPointAtLength(L), e2 = p.getPointAtLength(Math.max(0, L - 6));
    const hd = mk('path', { d: 'M-6 -4.2 L0 0 L-6 4.2', fill: 'none', stroke: col, 'stroke-width': 1.7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
      transform: `translate(${e.x.toFixed(1)} ${e.y.toFixed(1)}) rotate(${(Math.atan2(e.y - e2.y, e.x - e2.x) * 180 / Math.PI).toFixed(1)})` }, g);
    const tg = tag(g, p.getPointAtLength(L * 0.5), o.label, o.ok ? 'ok' : o.star ? 'star' : '');
    if (!still) {
      const dur = Math.min(1100, 380 + L * 1.7);
      mp.animate([{ strokeDashoffset: '1px' }, { strokeDashoffset: '0px' }], { duration: dur, easing: 'cubic-bezier(.45,0,.2,1)', fill: 'forwards' });
      hd.animate([{ opacity: 0 }, { opacity: 1 }], { delay: dur * 0.92, duration: 160, fill: 'backwards' });
      tg.animate([{ opacity: 0, transform: 'scale(.85)' }, { opacity: 1, transform: 'scale(1)' }], { delay: dur * 0.3, duration: 320, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });
    }
    return g;
  };
  const drop = (g) => { g._m?.remove(); g.remove(); };
  const fade = (g) => g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 450, fill: 'forwards' }).finished.then(() => drop(g), () => drop(g));
  const flash = (m) => { const el = hero.querySelector(`.hmods [data-m="${m}"]`); if (!el) return; el.classList.add('on'); setTimeout(() => el.classList.remove('on'), 1500); };
  const pulse = () => ring?.animate([{ opacity: 0.9, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(1.7)' }], { duration: 900, easing: 'ease-out' });
  const placeWalkers = () => walkers.forEach((w) => w.o.setAttribute('transform', `translate(${w.x.toFixed(1)} ${w.y.toFixed(1)}) scale(${w.s * w.dir} ${w.s}) translate(-50 -192)`));

  function build() {
    const g0 = ++gen;
    svg.textContent = ''; walkers = [];
    const hr = hero.getBoundingClientRect(), sr = stage.getBoundingClientRect(), cr = cards.getBoundingClientRect();
    Wd = hr.width;
    svg.setAttribute('viewBox', `0 0 ${Wd.toFixed(1)} ${hr.height.toFixed(1)}`);
    defs = mk('defs', {}, svg);
    // Arka şerit: kartların arkasından geçenler (buğulu camdan görünür)
    const band = mk('g', {}, svg), bandY = cr.top - hr.top + cr.height * 0.68, bs = 0.24;
    const KINDS = ['walk', 'text', 'box', 'walk', 'cart', 'text', 'walk'];
    const n = Math.max(4, Math.round(Wd / 170));
    for (let i = 0; i < n; i++) {
      const kind = KINDS[i % KINDS.length], W = walker(band, kind, FAR, '#F1F2F4');
      Object.assign(W, { dir: i % 3 === 1 ? -1 : 1, s: bs, y: bandY, x: (i + 0.25 + ((i * 37) % 50) / 100) * (Wd / n), v: (15 + ((i * 53) % 10)) * (kind === 'cart' ? 0.7 : 1), ph: i * 1.9 });
      pose(W, W.ph); walkers.push(W);
    }
    placeWalkers();
    // Ana sahne: sağ sütundaki boşlukta
    const R = { x: sr.left - hr.left, y: sr.top - hr.top, w: sr.width, h: sr.height };
    const L = R.w < 520 ? LAY.m : LAY.d, k = Math.min(R.w / L.w, R.h / L.h, 1.1);
    const ox = R.x + (R.w - L.w * k) / 2, oy = R.y + R.h - L.h * k, fs = 0.34 * k;
    const at = (key) => ({ x: ox + L[key][0] * k, y: oy + L[key][1] * k, dir: L[key][2] });
    const main = mk('g', {}, svg);
    layer = mk('g', {}, svg);
    const A = {};
    const add = (key, kind, items) => { const p = at(key); A[key] = figure(main, { kind, x: p.x, y: p.y, s: fs, dir: p.dir, col: CROWD, gap: BG, items }); };
    add('C1', 'text', ['phone', 'bubble']);
    add('C2', 'text', ['phone', 'mail']);
    add('C3', 'box', ['box']);
    add('P1', 'text', ['phone']);
    add('P2', 'text', ['phone']);
    // Dükkân sahibi: yetişemezken eli başında "??", sonra rahatlar (ampul)
    const po = at('OW');
    A.OW = figure(main, { kind: 'owner', x: po.x, y: po.y, s: fs, dir: 1, col: OWNC, gap: BG });
    const sh = POSE.owner.sh, th = mk('g', { class: 'ow-th' }, A.OW.g), id = mk('g', { class: 'ow-id' }, A.OW.g);
    limb(th, sh, [[75, 46], [64, 13]], 14, OWNC, BG);
    const q = mk('g', { fill: OWNC, 'font-family': 'Manrope,system-ui,sans-serif', 'font-weight': 800 }, th);
    mk('text', { x: 76, y: 4, 'font-size': 32 }, q).textContent = '?';
    mk('text', { x: 97, y: 18, 'font-size': 23 }, q).textContent = '?';
    limb(id, sh, [[70, 48], [74, 17]], 14, OWNC, BG);
    mk('circle', { cx: 76, cy: -8, r: 10, fill: LIME, stroke: OWNC, 'stroke-width': 3.5 }, id);
    mk('rect', { x: 71, y: 3, width: 10, height: 6, rx: 1.5, fill: OWNC }, id);
    str(id, 'M76 -26v-6M61 -20l-4-4M91 -20l4-4M57 -8h-6M95 -8h6', 3.5, OWNC);
    // Sien botu: insan biçiminde, başında Sien logosu
    const pb = at('BOT'), bw = mk('g', { class: 'bot' }, main);
    A.BOT = figure(bw, { kind: 'bot', x: pb.x, y: pb.y, s: fs * 1.14, dir: 1, col: INK, gap: BG, noHead: true });
    mk('circle', { cx: 50, cy: 23, r: 20, fill: INK }, A.BOT.g);
    mk('image', { href: 'a/sien-ikon-beyaz.svg', x: 35, y: 8, width: 30, height: 30 }, A.BOT.g);
    ring = mk('circle', { class: 'bring', cx: 50, cy: 23, r: 27, fill: 'none', stroke: LIME, 'stroke-width': 4 }, A.BOT.g);

    const P = {
      c1: () => A.C1.at(98, 32), c2: () => A.C2.at(96, 35), c3: () => A.C3.at(76, 62),
      own: (x) => A.OW.at(x, 6), bot: () => A.BOT.at(50, 1), hand: () => A.BOT.at(86, 80), head: (f) => A[f].at(50, 4),
    };
    if (still) {
      svg.classList.add('on'); hero.classList.add('on');
      hero.querySelectorAll('.hmods [data-m]').forEach((m) => m.classList.add('on'));
      arrow(P.bot(), P.head('C1'), { label: 'CEVAPLANDI', ok: true });
      arrow(P.hand(), P.head('C3'), { label: 'SİPARİŞ · STOK −1', ok: true });
      arrow(P.bot(), P.head('C2'), { label: 'MAİL GİTTİ', ok: true });
      arrow(A.P1.at(81, 64), A.P2.at(81, 64), { label: 'TAVSİYE', star: true, bend: 0.55 });
      return;
    }
    const live = () => g0 === gen;
    const wait = async (ms) => { await sleep(ms); while (live() && !run) await sleep(250); return live(); };
    (async () => {
      for (;;) {
        svg.classList.add('busy'); svg.classList.remove('on'); hero.classList.remove('on');
        if (!await wait(700)) return;
        // 1) Talepler dükkân sahibine yığılır
        const a1 = arrow(P.c1(), P.own(42), { label: 'MESAJ' }); if (!await wait(650)) return;
        const a2 = arrow(P.c2(), P.own(54), { label: 'MAİL' }); if (!await wait(650)) return;
        const a3 = arrow(P.c3(), P.own(62), { label: 'SİPARİŞ', bend: 0.3 }); if (!await wait(1500)) return;
        // 2) Sien botu devreye girer, herkese cevap verir
        svg.classList.add('on'); hero.classList.add('on'); pulse();
        [a1, a2, a3].forEach(fade); if (!await wait(650)) return;
        arrow(P.bot(), P.head('C1'), { label: 'CEVAPLANDI', ok: true }); flash('crm'); if (!await wait(750)) return;
        arrow(P.hand(), P.head('C3'), { label: 'SİPARİŞ · STOK −1', ok: true }); flash('erp'); setTimeout(() => flash('sku'), 450); if (!await wait(650)) return;
        svg.classList.remove('busy');
        arrow(P.bot(), P.head('C2'), { label: 'MAİL GİTTİ', ok: true }); flash('crm'); if (!await wait(1500)) return;
        // 3) Müşteri tavsiye eder, yeni müşteri bota düşer
        arrow(A.P1.at(81, 64), A.P2.at(81, 64), { label: 'TAVSİYE', star: true, bend: 0.55 }); if (!await wait(1200)) return;
        const ld = arrow(P.head('P2'), A.BOT.at(44, 1), { label: 'YENİ LEAD' }); if (!await wait(1300)) return;
        fade(ld); pulse();
        arrow(A.BOT.at(56, 1), P.head('P2'), { label: 'KAYDEDİLDİ', ok: true, bend: 0.32 }); flash('crm');
        if (!await wait(2800)) return;
        [...layer.children].forEach(fade); if (!await wait(800)) return;
      }
    })();
  }

  function tick(t) {
    if (!run) return;
    const dt = Math.min(0.05, (t - last) / 1000); last = t;
    for (const w of walkers) {
      w.x += w.dir * w.v * dt;
      const m = 140 * w.s + 30;
      if (w.dir > 0 && w.x > Wd + m) w.x = -m;
      if (w.dir < 0 && w.x < -m) w.x = Wd + m;
      w.ph += (dt * w.v * 0.048) / w.s;
      pose(w, w.ph);
    }
    placeWalkers();
    requestAnimationFrame(tick);
  }
  let vis = false;
  const setRun = () => { const was = run; run = vis && !document.hidden && !still; if (run && !was) { last = performance.now(); requestAnimationFrame(tick); } };
  new IntersectionObserver((es) => { vis = es[0].isIntersecting; setRun(); }, { threshold: 0.02 }).observe(hero);
  document.addEventListener('visibilitychange', setRun);
  // Boyut değişince (yazı tipi yüklenmesi, döndürme) sahne yeniden kurulur
  let sw = 0, sh0 = 0, rt = 0;
  new ResizeObserver(() => {
    const r = stage.getBoundingClientRect();
    if (Math.abs(r.width - sw) < 2 && Math.abs(r.height - sh0) < 2) return;
    sw = r.width; sh0 = r.height; clearTimeout(rt); rt = setTimeout(build, gen ? 180 : 0);
  }).observe(stage);
})();
