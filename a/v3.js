{
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const $ = (id) => document.getElementById(id);

  // Dönen telefon (giriş)
  const spin = $('spin'), spinImg = $('spinImg'), stepsEl = $('steps');
  if (spin && spinImg && stepsEl) {
    const steps = [...stepsEl.children];
    const shots = ['home', 'siencan3', 'instagram', 'orders', 'stock', 'finance'];
    shots.forEach((s) => { const i = new Image(); i.src = `a/${s}.webp?v=2`; });
    let ang = 0, si = 0, vis = true;
    new IntersectionObserver((es) => { vis = es[0].isIntersecting; }, { threshold: 0.2 }).observe(spin);
    spin.style.transform = 'rotateY(-18deg) rotateX(6deg)';
    if (!still) (async () => {
      for (;;) {
        await sleep(3200);
        if (!vis || document.hidden) continue;
        ang += 360; si = (si + 1) % shots.length;
        spin.style.transform = `rotateY(${ang - 18}deg) rotateX(6deg)`;
        await sleep(750);
        spinImg.src = `a/${shots[si]}.webp?v=2`;
        steps.forEach((li, j) => li.classList.toggle('on', j === si));
        await sleep(750);
      }
    })();
  }

  // Paket karşılaştırma tablosu
  const body = $('cmpBody');
  if (body) {
    const rows = [
      ['Sipariş oluşturma ve takip', 'Ayda 30', 'Sınırsız', 'Sınırsız'],
      ['Stok, kazanç, hatırlatıcı', 1, 1, 1],
      ['Kişi sayısı', '1', '3', '5'],
      ['Siencan yapay zeka asistanı', 0, 1, 1],
      ['Barkodlu etiket, adres etiketi', 0, 1, 1],
      ['Instagram mesaj botu', 0, 'Günde 15', 'Adil kullanım'],
      ['Instagram yorum botu', 0, 'Günde 30', 'Adil kullanım'],
      ['Müşteriye otomatik e-posta', 0, 'Günde 20', 'Adil kullanım'],
      ['Trendyol siparişleri', 0, 0, 1],
      ['Hepsiburada, Shopier', 0, 0, 'Yakında'],
      ['WhatsApp mesajları', 0, 0, 'Yakında'],
      ['Aylık ücret (KDV dahil)', 'Ücretsiz', '₺499', '₺849'],
    ];
    const cell = (v) => v === 1 ? '<td class="y">✓</td>' : v === 0 ? '<td class="n">–</td>' : `<td>${v}</td>`;
    body.innerHTML = rows.map(([n, ...v]) => `<tr><td>${n}</td>${v.map(cell).join('')}</tr>`).join('');
  }

  // Kaydırınca belirme
  const rvs = document.querySelectorAll('.plan, .fc, .qs details, .band h2, .band .sub, .vwrap');
  rvs.forEach((el, i) => { el.classList.add('rv'); el.style.transitionDelay = `${(i % 4) * 70}ms`; });
  if (still || !('IntersectionObserver' in window)) rvs.forEach((el) => el.classList.add('in'));
  else {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.12 });
    rvs.forEach((el) => io.observe(el));
  }

  // Tanıtım filmi: dokununca sesli oynar
  const film = $('film'), vplay = $('vplay');
  if (film && vplay) {
    vplay.addEventListener('click', () => {
      film.controls = true;
      film.parentElement.classList.add('on');
      const p = film.play();
      if (p && p.catch) p.catch(() => {});
    });
  }
}
