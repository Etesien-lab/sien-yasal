{
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const $ = (id) => document.getElementById(id);
  const tl = (n) => '₺' + Math.round(n).toLocaleString('tr-TR');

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

  // 2) Sipariş kartı aşamaları
  const kcard = $('kcard'), kstage = $('kstage'), kmail = $('kmail');
  const kBox = kcard.closest('.box');
  const names = ['Yeni', 'Üretimde', 'Hazır', 'Kargoda'];
  const place = (i) => { kcard.style.left = `calc((100% - 30px) / 4 * ${i} + ${10 * i}px)`; kstage.textContent = names[i]; };
  place(0);
  if (!still) loop(kBox, async () => {
    for (let i = 1; i < 4; i++) {
      await sleep(1300);
      kcard.classList.add('lift'); await sleep(250);
      place(i); await sleep(900);
      kcard.classList.remove('lift');
      if (i === 2) kmail.classList.add('show');
      if (i === 3) { await sleep(400); kmail.classList.remove('show'); }
    }
    await sleep(1800);
    kcard.style.transition = 'none'; place(0); void kcard.offsetWidth; kcard.style.transition = '';
  }); else place(2);

  // 3) Sohbet motoru
  const chat = (body) => ({
    add(cls, html) { const d = document.createElement('div'); d.className = 'msg ' + cls; d.innerHTML = html; body.append(d); while (body.children.length > 7) body.firstChild.remove(); return d; },
    typing(side) { const d = document.createElement('div'); d.className = 'typing'; if (side === 'me') d.style.alignSelf = 'flex-end'; d.innerHTML = '<i></i><i></i><i></i>'; body.append(d); return d; },
    clear() { body.innerHTML = ''; },
  });

  // Siencan
  const fox = chat($('foxChat')), foxType = $('foxType'), foxAv = $('foxAv'), foxState = $('foxState');
  const typeIn = async (t) => {
    foxType.classList.remove('ph'); foxType.textContent = '';
    for (const ch of t) { foxType.textContent += ch; await sleep(45); }
    await sleep(350);
    foxType.classList.add('ph'); foxType.textContent = 'Yaz ya da söyle…';
  };
  const foxSay = async (html, cls = 'it') => {
    foxState.textContent = 'yazıyor…'; foxAv.classList.add('talk');
    const t = fox.typing(); await sleep(1100); t.remove();
    fox.add(cls, html); foxAv.classList.remove('talk'); foxState.textContent = 'Şu an aktif';
  };
  const foxScript = [
    ['Bu ay ne kazandım?', ['Aralık özetin:<div class="num"><span>Ciro</span><b>₺11.303</b><span>Gider</span><b>−₺2.219</b><span>Net kâr</span><b class="big">₺9.083</b><span>Ay sonu tahmini</span><b>~₺27.481</b></div>']],
    ['Yarın 10\'da kargo hatırlat', ['Tamamdır. Yanlışsa "Geri al"a bas.', ['card', '<span class="okc"></span>Hatırlatıcı: Kargo · yarın 10:00<u>Geri al</u>']]],
    ['Stokta ne azaldı?', ['3 malzeme azalmış: kurdele, ambalaj kağıdı ve orta kargo kutusu. Alışveriş listen hazır.']],
  ];
  const foxBox = $('foxChat').closest('.box');
  if (!still) loop(foxBox, async () => {
    fox.clear();
    fox.add('it', 'Selam, ben Siencan. Bugün ne yapalım?');
    for (const [q, answers] of foxScript) {
      await sleep(1200);
      await typeIn(q); fox.add('me', q);
      for (const a of answers) {
        if (Array.isArray(a)) { await sleep(300); fox.add(a[0], a[1]); }
        else await foxSay(a);
      }
    }
    await sleep(3500);
  }); else { fox.add('me', foxScript[0][0]); fox.add('it', foxScript[0][1][0]); }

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

  // 4) Etiket: barkod, QR, sayaç
  let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  let x = 0, bars = '';
  while (x < 118) { const w = 1 + Math.floor(rnd() * 3); bars += `<rect x="${x}" y="0" width="${w}" height="30"/>`; x += w + 1 + Math.floor(rnd() * 2); }
  $('bars').innerHTML = bars;
  let q = '';
  const finder = (a, b) => `<rect x="${a}" y="${b}" width="7" height="7"/><rect x="${a + 1}" y="${b + 1}" width="5" height="5" fill="#fff"/><rect x="${a + 2}" y="${b + 2}" width="3" height="3"/>`;
  for (let r = 0; r < 21; r++) for (let c = 0; c < 21; c++) {
    const inF = (r < 8 && c < 8) || (r < 8 && c > 12) || (r > 12 && c < 8);
    if (!inF && rnd() > 0.52) q += `<rect x="${c}" y="${r}" width="1" height="1"/>`;
  }
  $('qr').innerHTML = q + finder(0, 0) + finder(14, 0) + finder(0, 14);
  const printer = document.querySelector('.printer'), lbl = $('lbl'), lcount = $('lcount');
  let printed = 0;
  if (!still) {
    watch(printer, () => printer.classList.add('run'), () => printer.classList.remove('run'));
    lbl.addEventListener('animationiteration', () => { lcount.textContent = ++printed; const p = lcount.parentElement; p.classList.remove('bump'); void p.offsetWidth; p.classList.add('bump'); });
  } else lcount.textContent = '24';

  // 5) Stok: azalan malzeme + yeni malzeme ekleme
  const items = [
    { n: 'Etiket rulosu', u: 'adet', from: 25, min: 10, w: 72 },
    { n: 'Kurdele saten', u: 'm', from: 40, min: 15, w: 58 },
    { n: 'Kargo kutusu orta', u: 'adet', from: 18, min: 10, w: 52 },
  ];
  const row = (it, i) => `<div class="srow" id="sr${i}"><b>${it.n}<span class="tag">Azaldı</span></b><span class="q" id="sq${i}">${it.from.toLocaleString('tr-TR')} ${it.u}</span><div class="bar"><i id="sb${i}" style="--w:${it.w}%"></i></div><small>en az ${it.min} ${it.u}</small></div>`;
  const list = $('stockList');
  list.innerHTML = items.map(row).join('');
  const sBox = list.closest('.box'), stoast = $('stoast');
  const sr = $('sr1'), sq = $('sq1'), sb = $('sb1');
  const sadd = $('sadd'), saName = $('saName'), saQty = $('saQty'), saSave = $('saSave');
  const typeTo = async (el, t) => { el.textContent = ''; for (const ch of t) { el.textContent += ch; await sleep(60); } };
  const toast = async (t, ms) => { stoast.textContent = t; stoast.classList.add('show'); await sleep(ms); stoast.classList.remove('show'); await sleep(400); };
  if (!still) loop(sBox, async () => {
    await sleep(1400);
    sb.style.setProperty('--w', '12%');
    const t0 = performance.now();
    for (;;) {
      const k = Math.min(1, (performance.now() - t0) / 1600);
      const v = Math.round(40 - (40 - 8) * k);
      sq.textContent = v + ' m';
      if (v < 15) sr.classList.add('low');
      if (k >= 1) break;
      await sleep(40);
    }
    await sleep(500); await toast('Kurdele alışveriş listesine eklendi', 2200);
    // yeni malzeme ekle
    saName.textContent = ''; saQty.textContent = ''; sadd.classList.add('show');
    await sleep(600); await typeTo(saName, 'Kraft poşet');
    await sleep(250); await typeTo(saQty, '100 adet');
    await sleep(500); saSave.classList.add('press'); await sleep(180); saSave.classList.remove('press');
    await sleep(250); sadd.classList.remove('show');
    const nw = document.createElement('div'); nw.innerHTML = row({ n: 'Kraft poşet', u: 'adet', from: 100, min: 30, w: 90 }, 9); const nr = nw.firstChild; nr.classList.add('new'); list.append(nr);
    await sleep(500); await toast('Kraft poşet stoğa eklendi', 2200);
    await sleep(1600);
    nr.remove(); sr.classList.remove('low'); sb.style.setProperty('--w', '58%'); sq.textContent = '40 m';
    await sleep(1200);
  }); else { sr.classList.add('low'); sb.style.setProperty('--w', '12%'); sq.textContent = '8 m'; }

  // 6) Kazanç
  const months = [42, 48, 45, 55, 52, 60, 58, 66, 63, 70, 74, 100];
  const chart = $('chart'), mv = $('moneyVal'), mBox = chart.closest('.box');
  chart.innerHTML = months.map(() => '<i></i>').join('');
  const bars12 = [...chart.children];
  const showMoney = () => {
    mBox.classList.add('run');
    bars12.forEach((b, i) => setTimeout(() => { b.style.height = months[i] + '%'; }, i * 60));
    if (still) { mv.textContent = tl(9083); return; }
    const t0 = performance.now();
    const step = () => { const k = Math.min(1, (performance.now() - t0) / 1500); mv.textContent = tl(9083 * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  const hideMoney = () => { mBox.classList.remove('run'); bars12.forEach((b) => { b.style.height = '0'; }); };
  watch(mBox, showMoney, hideMoney);

  // 7) Karşılaştırma tablosu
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

  // 8) Kaydırınca belirme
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
