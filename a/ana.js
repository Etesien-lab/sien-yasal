// Ana sayfa (2026-12-18 tasarımı): ikonlar, dönen telefon, akış, Instagram mesajı, bot denemesi, film, sayaçlar
{
  const I = {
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
    ig: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".6" fill="currentColor"/>',
    check: '<circle cx="12" cy="12" r="9"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
    box: '<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><path d="M3.3 7 12 12l8.7-5M12 22V12"/>',
    msg: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="m3 6 1 1 2-2M3 12l1 1 2-2M3 18l1 1 2-2"/>',
    flow: '<circle cx="6" cy="6" r="3"/><circle cx="18" cy="18" r="3"/><path d="M9 6h5a4 4 0 0 1 4 4v5"/>',
    play: '<circle cx="12" cy="12" r="9"/><path d="m10 8.5 5 3.5-5 3.5z" fill="currentColor"/>',
    heart: '<path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7z"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    arrow: '<path d="M7 17 17 7M8 7h9v9"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    chart: '<path d="m22 7-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/>',
    store: '<path d="M3 9l1.5-5h15L21 9M3 9v11h18V9M3 9h18M9 20v-6h6v6"/>',
    team: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01"/>'
  };
  document.querySelectorAll('i[data-i]').forEach((el) => { el.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[el.dataset.i]}</svg>`; });
  const R = { 'Fiyatlar': 'İsimli kolye ₺650, hediye kutusu ₺120. Hangisini istersin?', 'Sipariş ver': 'Harika! Ürün adını ve teslim şehrini yazar mısın? Siparişini hemen oluşturayım.', 'Kargom nerede': 'Sipariş numaranı yazarsan kargo durumunu hemen söylerim.' };
  const msgs = document.getElementById('msgs');
  document.getElementById('chips').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    msgs.insertAdjacentHTML('beforeend', `<div class="m u">${b.textContent}</div>`);
    const t = document.createElement('div'); t.className = 'm b typing'; t.innerHTML = '<i></i><i></i><i></i>'; msgs.appendChild(t);
    setTimeout(() => { t.remove(); msgs.insertAdjacentHTML('beforeend', `<div class="m b pop">${R[b.textContent]}</div>`); }, 900);
  });

  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const vis = (el) => { el.dataset.on = '0'; new IntersectionObserver((es) => es.forEach((x) => { el.dataset.on = x.isIntersecting ? '1' : '0'; }), { threshold: .3 }).observe(el); };
  const loop = (el, fn) => { vis(el); (async () => { for (;;) { while (el.dataset.on !== '1') await sleep(300); await fn(); } })(); };
  // Tanıtım filmi: dokununca sesli oynar; "1 dakikada izle" filme kaydırıp başlatır
  const film = document.getElementById('film'), vplay = document.getElementById('vplay');
  const oyna = () => { film.muted = false; film.controls = true; vplay.classList.add('hide'); film.play(); };
  vplay.addEventListener('click', oyna);
  film.addEventListener('pause', () => { if (film.currentTime === 0 || film.ended) vplay.classList.remove('hide'); });
  document.querySelectorAll('[data-film]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    const git = () => film.scrollIntoView({ block: 'center', behavior: still ? 'auto' : 'smooth' });
    git(); setTimeout(git, 900); oyna();
  }));
  // Dönen telefon
  const spin = document.getElementById('spin'), spinImg = document.getElementById('spinImg'), steps = [...document.getElementById('steps').children];
  const shots = ['home', 'siencan3', 'instagram', 'orders', 'stock', 'finance'];
  shots.forEach((x) => { const im = new Image(); im.src = `a/${x}.webp`; });
  let ang = 0, si = 0; spin.style.transform = 'rotateY(-18deg) rotateX(6deg)';
  const show = (k) => { si = k; spinImg.src = `a/${shots[k]}.webp`; steps.forEach((li, j) => li.classList.toggle('on', j === k)); };
  steps.forEach((li, k) => li.addEventListener('click', () => show(k)));
  if (!still) loop(spin.parentElement, async () => {
    await sleep(2600); ang += 360; spin.style.transform = `rotateY(${ang - 18}deg) rotateX(6deg)`;
    await sleep(750); show((si + 1) % shots.length); await sleep(750);
  });
  // Akış: 1 → 2 → 3
  const flow = document.getElementById('flow'), fs = [...flow.querySelectorAll(':scope > div')], fill = document.getElementById('fill');
  let fk = 0;
  const step = (k) => { fs.forEach((d, j) => d.classList.toggle('act', j === k)); fill.style.width = `${(k + 1) / 3 * 100}%`; };
  if (still) step(2); else loop(flow, async () => { step(fk); fk = (fk + 1) % 3; await sleep(2200); });
  // Instagram DM
  const dmb = document.getElementById('dmb'), dmn = document.getElementById('dmn'), clock = document.getElementById('clock');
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
  // Sayaçlar
  const cio = new IntersectionObserver((es) => es.forEach((x) => { if (!x.isIntersecting) return; cio.unobserve(x.target);
    const el = x.target, to = +el.dataset.to; if (still) return; const t0 = performance.now();
    const f = (t) => { const p = Math.min(1, (t - t0) / 1100); el.textContent = Math.round(to * (1 - (1 - p) ** 3)); if (p < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }), { threshold: .6 });
  document.querySelectorAll('.cnt').forEach((el) => cio.observe(el));
  const io = new IntersectionObserver((es) => es.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }), { threshold: .2 });
  document.querySelectorAll('.rv,#flow,.stage3d').forEach((el) => io.observe(el));
}
