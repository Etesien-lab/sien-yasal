// Ana sayfa ve Sien nedir (yeşil tema): ikonlar, 3D telefon, akış, Instagram mesajı, film, sayaçlar; her parça sayfada varsa çalışır ("Kendin dene" deneme.js'te)
{
  const I = {
    bookmark: '<path d="M6 3h12v18l-6-4-6 4z"/>',
    tag: '<path d="M12.6 2.6a2 2 0 0 0-1.4-.6H4a2 2 0 0 0-2 2v7.2a2 2 0 0 0 .6 1.4l8.7 8.7a2.4 2.4 0 0 0 3.4 0l6.6-6.6a2.4 2.4 0 0 0 0-3.4z"/><circle cx="7.5" cy="7.5" r="1"/>',
    seed: '<path d="M7 20h10M10 20c5.5-2.5.8-6.4 3-10"/><path d="M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z"/><path d="M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z"/>',
    spark: '<path d="M12 3l1.8 5.4L19 10l-5.2 1.6L12 17l-1.8-5.4L5 10l5.2-1.6z"/><path d="M19 17v4M17 19h4"/>',
    layers: '<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5M2 12l10 5 10-5"/>',
    star: '<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z" fill="currentColor"/>',
    card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
    repeat: '<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14M7 22l-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>',
    bank: '<path d="M3 21h18M5 21V10M19 21V10M9 21V10M15 21V10M2 10l10-7 10 7z"/>',
    shield: '<path d="M20 13c0 5-3.5 7.5-7.7 9a1 1 0 0 1-.6 0C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.2-2.7a1.2 1.2 0 0 1 1.6 0C14.5 3.8 17 5 19 5a1 1 0 0 1 1 1z"/>',
    device: '<rect x="2" y="4" width="14" height="10" rx="2"/><path d="M6 18h6"/><rect x="16" y="9" width="6" height="11" rx="1.5"/>',
    box: '<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><path d="M3.3 7 12 12l8.7-5M12 22V12"/>',
    msg: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="m3 6 1 1 2-2M3 12l1 1 2-2M3 18l1 1 2-2"/>',
    play: '<circle cx="12" cy="12" r="9"/><path d="m10 8.5 5 3.5-5 3.5z" fill="currentColor"/>',
    heart: '<path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7z"/>',
    moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    key: '<circle cx="7.5" cy="15.5" r="4.5"/><path d="m10.7 12.3 9.3-9.3M17 6l3 3M15 8l2 2"/>',
    finger: '<path d="M12 11v3a8 8 0 0 1-2 5M8.5 21a12 12 0 0 0 .5-4v-6a3 3 0 0 1 6 0v1M15.5 16c0 2-.3 3.6-.8 5M5 16c.6-1.5 1-3.2 1-5a6 6 0 0 1 10.5-4M18.8 15c.1-.7.2-1.3.2-2"/>',
    doc: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',
    trash: '<path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>',
    pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
    db: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
    ban: '<circle cx="12" cy="12" r="9"/><path d="m5.7 5.7 12.6 12.6"/>',
    filter: '<path d="M3 4h18l-7 8v6l-4 2v-8z"/>',
    arrow: '<path d="M7 17 17 7M8 7h9v9"/>',
    chart: '<path d="m22 7-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/>',
    store: '<path d="M3 9l1.5-5h15L21 9M3 9v11h18V9M3 9h18M9 20v-6h6v6"/>',
    team: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
    send: '<path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/>',
    scan: '<path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2"/><path d="M7 8v8M10 8v8M13 8v8M17 8v8"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>',
    calc: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 6h8M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15h.01M8 19h.01M12 19h4"/>',
    truck: '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2M15 18H9M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.62L18.3 9.38a1 1 0 0 0-.78-.38H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>'
  };
  document.querySelectorAll('i[data-i]').forEach((el) => { el.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[el.dataset.i]}</svg>`; });
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const vis = (el) => { el.dataset.on = '0'; new IntersectionObserver((es) => es.forEach((x) => { el.dataset.on = x.isIntersecting ? '1' : '0'; }), { threshold: .3 }).observe(el); };
  const loop = (el, fn) => { vis(el); (async () => { for (;;) { while (el.dataset.on !== '1') await sleep(300); await fn(); } })(); };
  // Girişteki 3D telefon: kasa katmanları, dönüşte ekran değişir, imlece göre hafif eğilir
  const spin = document.getElementById('spin'), simg = document.getElementById('spinImg');
  if (spin) {
    const pcap = document.getElementById('pcap'), pdots = document.getElementById('pdots'), ptilt = document.getElementById('ptilt');
    const SH = [
      ['ekran-home', 'Ana sayfa', 'Günün siparişi, stoğu ve kazancı tek bakışta.'],
      ['ekran-orders', 'Siparişler', 'Her kanaldan gelen sipariş tek listede.'],
      ['ekran-instagram', 'Instagram botu', 'Mesaj ve yorumlara gece gündüz cevap verir.'],
      ['ekran-stock', 'Stok', 'Satınca stok kendiliğinden düşer.'],
      ['ekran-finance', 'Kazanç', 'Maliyet düşülür, gerçek kârını görürsün.'],
      ['ekran-siencan', 'Siencan', 'Dükkânın hakkında sor, Siencan cevaplasın.']
    ];
    const N = 9;
    for (let k = 0; k < N; k++) {
      const l = document.createElement('div'), t = (k / (N - 1) - .5) * .9;
      l.className = 'pl'; l.style.setProperty('--t', t.toFixed(3));
      l.style.setProperty('--c', `hsl(210 3% ${Math.round(34 - Math.abs(t) * 44)}%)`);
      spin.prepend(l);
    }
    const pre = SH.map(([f]) => { const im = new Image(); im.src = `a/${f}.webp`; im.decode().catch(() => {}); return im; });
    let cur = 0, ang = 0, busy = false;
    const show = (k) => {
      cur = k; simg.src = pre[k].src;
      pcap.innerHTML = `<b>${SH[k][1]}</b>${SH[k][2]}`;
      [...pdots.children].forEach((d, j) => d.setAttribute('aria-current', String(j === k)));
    };
    SH.forEach(([, n], k) => { const d = document.createElement('button'); d.type = 'button'; d.setAttribute('aria-label', n); pdots.appendChild(d); d.addEventListener('click', () => go(k)); });
    const go = async (k) => {
      if (busy || k === cur) return;
      if (still) { show(k); return; }
      busy = true; ang += 360; spin.style.transform = `rotateY(${ang - 18}deg) rotateX(6deg)`;
      await sleep(850); show(k); await sleep(950); busy = false;
    };
    show(0);
    if (!still) {
      loop(document.getElementById('hph'), async () => { await sleep(3400); await go((cur + 1) % SH.length); });
      if (matchMedia('(hover: hover)').matches) {
        const hero = document.getElementById('ahero'); let raf = 0;
        hero.addEventListener('pointermove', (e) => {
          if (raf) return;
          raf = requestAnimationFrame(() => { raf = 0;
            const r = hero.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
            ptilt.style.transform = `rotateY(${(x * 16).toFixed(1)}deg) rotateX(${(-y * 10).toFixed(1)}deg)`; });
        });
        hero.addEventListener('pointerleave', () => { ptilt.style.transform = ''; });
      }
    }
  }
  // Tanıtım filmi (Sien nedir sayfası): dokununca sesli oynar; #tanitim ile gelinirse filme kayar
  const film = document.getElementById('film'), vplay = document.getElementById('vplay');
  if (film) {
    const oyna = () => { film.muted = false; film.controls = true; vplay.classList.add('hide'); film.play(); };
    vplay.addEventListener('click', oyna);
    film.addEventListener('pause', () => { if (film.currentTime === 0 || film.ended) vplay.classList.remove('hide'); });
    document.querySelectorAll('[data-film]').forEach((a) => a.addEventListener('click', (e) => {
      e.preventDefault();
      const git = () => film.scrollIntoView({ block: 'center', behavior: still ? 'auto' : 'smooth' });
      git(); setTimeout(git, 900); oyna();
    }));
  }
  // Akış: kartlar sırayla yeşile döner
  const flow = document.getElementById('flow');
  if (flow) {
    const fs = [...flow.children];
    let fk = 0;
    const step = (k) => fs.forEach((d, j) => d.classList.toggle('act', j === k));
    if (still) step(0); else loop(flow, async () => { step(fk); fk = (fk + 1) % 3; await sleep(2200); });
  }
  // Instagram DM
  const dmb = document.getElementById('dmb'), dmn = document.getElementById('dmn'), clock = document.getElementById('clock');
  if (dmb) {
    const DM = [['u', 'Merhaba, isimli kolye fiyatı ne kadar?'], ['b', 'Merhaba! İsimli kolye ₺650, 2 iş gününde kargoda. Hangi isim olsun?'], ['u', 'Elif yazılsın, 1 tane lütfen'], ['b', 'Siparişini aldım. Ödeme bilgisini hemen gönderiyorum.']];
    const add = (w, t, cls = '') => { const d = document.createElement('div'); d.className = `m ${w} pop ${cls}`; d.innerHTML = t; dmb.appendChild(d); return d; };
    if (still) { DM.forEach(([w, t]) => add(w, t)); dmn.classList.add('show'); }
    else loop(document.getElementById('dmw'), async () => {
      dmb.innerHTML = ''; dmn.classList.remove('show'); clock.textContent = '03:12';
      for (const [w, t] of DM) {
        if (w === 'b') { const ty = add('b', '<i></i><i></i><i></i>', 'typing'); await sleep(1100); ty.remove(); }
        add(w, t); await sleep(w === 'u' ? 900 : 1400);
      }
      clock.textContent = '03:13'; dmn.classList.add('show'); await sleep(4200);
    });
  }
  // Sayaçlar
  const cio = new IntersectionObserver((es) => es.forEach((x) => { if (!x.isIntersecting) return; cio.unobserve(x.target);
    const el = x.target, to = +el.dataset.to; if (still) return; const t0 = performance.now();
    const f = (t) => { const p = Math.min(1, (t - t0) / 1100); el.textContent = Math.round(to * (1 - (1 - p) ** 3)); if (p < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }), { threshold: .6 });
  document.querySelectorAll('.cnt').forEach((el) => cio.observe(el));
  const io = new IntersectionObserver((es) => es.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }), { threshold: .2 });
  document.querySelectorAll('.rv').forEach((el) => io.observe(el));
}
