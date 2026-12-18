{
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const $ = (id) => document.getElementById(id);

  // Görünürken çalışan döngüler
  const watch = (el, onShow, onHide) => {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { el.dataset.on = '1'; onShow && onShow(); }
      else { el.dataset.on = '0'; onHide && onHide(); }
    }), { threshold: 0.35 });
    io.observe(el);
  };
  const waitOn = async (el) => { while (el.dataset.on !== '1') await sleep(250); };
  const loop = (el, fn) => { watch(el); (async () => { for (;;) { await waitOn(el); await fn(); } })(); };

  // 1) Dönen telefon
  const spin = $('spin'), spinImg = $('spinImg'), steps = [...$('steps').children];
  const shots = ['home', 'siencan3', 'instagram', 'orders', 'stock', 'finance'];
  shots.forEach((s) => { const i = new Image(); i.src = `a/${s}.webp?v=2`; });
  let ang = 0, si = 0;
  spin.style.transform = 'rotateY(-18deg) rotateX(6deg)';
  if (!still) loop(spin.parentElement, async () => {
    await sleep(2600);
    ang += 360; si = (si + 1) % shots.length;
    spin.style.transform = `rotateY(${ang - 18}deg) rotateX(6deg)`;
    await sleep(750);
    spinImg.src = `a/${shots[si]}.webp?v=2`;
    steps.forEach((li, j) => li.classList.toggle('on', j === si));
    await sleep(750);
  });

  // 2) Sohbet motoru (Instagram)
  const chat = (body) => ({
    add(cls, html) { const d = document.createElement('div'); d.className = 'msg ' + cls; d.innerHTML = html; body.append(d); while (body.children.length > 7) body.firstChild.remove(); return d; },
    typing(side) { const d = document.createElement('div'); d.className = 'typing'; if (side === 'me') d.style.alignSelf = 'flex-end'; d.innerHTML = '<i></i><i></i><i></i>'; body.append(d); return d; },
    clear() { body.innerHTML = ''; },
  });

  // Instagram
  const ig = chat($('igChat')), igNote = $('igNote'), clock = document.querySelector('.dm .clock');
  const igBox = $('igChat').closest('.box');
  const igRun = [
    ['it', 'Merhaba, isimli deri cüzdan ne kadar? Kaç günde hazır olur?'],
    ['me', 'Merhaba! İsim işlemeli deri cüzdan ₺850, 3 iş gününde hazır. Hangi ismi yazalım?'],
    ['it', 'Süper, ismi hemen yazıyorum'],
    ['me', 'Teşekkürler! Talebin alındı, sabah ilk iş dönüş yapacağız.'],
  ];
  if (!still) loop(igBox, async () => {
    ig.clear(); igNote.classList.remove('show'); clock.textContent = '03:12';
    for (const [who, text] of igRun) {
      await sleep(1000);
      if (who === 'me') { const t = ig.typing('me'); await sleep(1100); t.remove(); }
      ig.add(who, text);
      if (who === 'me') { igNote.classList.add('show'); clock.textContent = '03:13'; }
    }
    await sleep(4000);
  }); else { igRun.forEach(([w, t]) => ig.add(w, t)); igNote.classList.add('show'); }

  // Instagram yorum botu
  const com = $('igCom'), heart = $('heart'), likes = $('likes');
  const cline = (u, t, cls = '') => { const d = document.createElement('div'); d.className = 'cm ' + cls; d.innerHTML = `<b>${u}</b> ${t}`; com.append(d); return d; };
  const comRun = async () => {
    com.innerHTML = ''; heart.classList.remove('on'); likes.textContent = '128 beğenme';
    await sleep(900); cline('mert.ozt', 'Çok güzel olmuş');
    await sleep(900); heart.classList.add('on'); likes.textContent = '129 beğenme';
    await sleep(1100); cline('ayse.kaya', 'Fiyatı ne kadar?');
    await sleep(700); const t = cline('atolyebal', '<span class="dots"><i></i><i></i><i></i></span>', 'me');
    await sleep(1300); t.innerHTML = '<b>atolyebal</b> @ayse.kaya Merhaba! Fiyatı ve detayları DM\'den gönderdik.<span class="bt">Yorum botu</span>';
    await sleep(4200);
  };
  if (!still) loop(com.closest('.igpost'), comRun); else { cline('ayse.kaya', 'Fiyatı ne kadar?'); cline('atolyebal', '@ayse.kaya Merhaba! Fiyatı ve detayları DM\'den gönderdik.<span class="bt">Yorum botu</span>', 'me'); }

  // 3) Karşılaştırma tablosu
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
  $('cmpBody').innerHTML = rows.map(([n, ...v]) => `<tr><td>${n}</td>${v.map(cell).join('')}</tr>`).join('');

  // 4) Kaydırınca belirme
  const rvs = document.querySelectorAll('.feat .txt, .feat .box, .igwrap, .plan, .qs details, .band h2, .band .sub, .vwrap');
  rvs.forEach((el, i) => { el.classList.add('rv'); el.style.transitionDelay = `${(i % 3) * 90}ms`; });
  if (still || !('IntersectionObserver' in window)) rvs.forEach((el) => el.classList.add('in'));
  else {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.15 });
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
    // Girişteki "1 dakikada izle": filme kaydırır ve oynatır
    document.querySelectorAll('[data-film]').forEach((a) => a.addEventListener('click', (e) => {
      e.preventDefault();
      // Yukarıdaki resimler yüklenince sayfa uzar; kaydırma bitince bir kez daha ortala
      const go = () => film.scrollIntoView({ block: 'center' });
      go(); setTimeout(go, 1000);
      vplay.click();
    }));
  }
}
