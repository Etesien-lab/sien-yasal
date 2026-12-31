/* Ücretsiz QR menü: üç ekran, sırayla. #sablon: yalnız şablonlar. #menu: seçilen menünün üstüne yazılır (goster.js, duz). #qr: yayınlama, kart ve link.
   Taslak bu tarayıcıda durur (SienMenu.KAYIT); yayınlamayı ve hesabı yayin.js yapar. */
(function () {
  const { ciz, resim, logoHal, depo, sade, telefon, bos, ornek, ornekMi, oku, boy, RENK, YAZI, SABLON, KAYIT } = window.SienMenu;
  const $ = (s, k = document) => k.querySelector(s), $$ = (s, k = document) => [...k.querySelectorAll(s)];
  const KOK = 'sieno.com.tr/m/?', AZ = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const UZUN = { 'm-ad': 40, 'm-soz': 70, 'g-ad': 40, ad: 60, fiyat: 9, not: 90, icerik: 160, kalori: 5 };
  const yeni = (ek) => ({ id: 'u' + Math.random().toString(36).slice(2, 9), ad: '', fiyat: '', foto: '', not: '', icerik: '', kalori: '', yok: false, ...ek });

  let logo = null; // yüklenen logonun arka planlı ve arka plansız hali, sayfa kapanana kadar
  let m = null, geri = null, linkElle = false, adim = '';
  const kayitli = () => { try { return oku(localStorage.getItem(KAYIT)); } catch { return null; } };
  function al(yeniM) { m = yeniM || ornek(); linkElle = m.kendi && m.link !== sade(m.ad); depo(m.klasor); }
  al(kayitli());
  const kok = $('#q-ekran'), kay = $('.mn-kay');

  // ---- şablon vitrini: henüz bir şey yazılmadıysa her şablon kendi örneğiyle, yazıldıysa dükkanın kendi menüsüyle durur
  $('#q-sablon').innerHTML = Object.entries(SABLON).map(([k, v]) => `<button type="button" data-sablon="${k}"><span class="qmn" aria-hidden="true"><span class="qmi" inert><span></span></span></span>${v.ad}</button>`).join('');
  function vitrin() {
    for (const b of $$('[data-sablon]')) {
      const k = b.dataset.sablon, { renk, yazi } = m.kendi && m.sablon === k ? m : SABLON[k], x = m.kendi ? { ...m, sablon: k, renk, yazi, ad: m.ad || 'Adın', gruplar: m.gruplar.slice(0, 3).map((g) => ({ ...g, urunler: g.urunler.slice(0, 5) })) } : ornek(k);
      ciz($('.qmi>*', b), { ...x, siparis: false }, { mini: true }); b.toggleAttribute('aria-current', m.kendi && m.sablon === k);
    }
  }
  new ResizeObserver(([g]) => { if (g.contentRect.width) $('#q-sablon').style.setProperty('--o', $('.qmn').clientWidth / 340); }).observe($('#q-sablon'));

  // ---- ekranlar arası: adres çubuğundaki # ile, telefonun geri tuşu da çalışır
  const EKRAN = ['sablon', 'menu', 'qr'];
  // Arka arkaya basılınca yarıda kalan geçiş hata sayılmaz
  function gecis(is) { if (AZ || !document.startViewTransition) { is(); return Promise.resolve(); } const t = document.startViewTransition(is); t.ready.catch(() => {}); return t.finished.catch(() => {}); }
  function goster(a) {
    if (a === adim) return;
    const once = adim, mini = $(`[data-sablon=${m.sablon}] .qmn`), buyu = innerWidth > 860 && (once === 'sablon' && a === 'menu' || once === 'menu' && a === 'sablon'), ad = (e, v) => { e.style.viewTransitionName = v; };
    adim = a; $('#q-not').hidden = true;
    const is = () => {
      panel(null); $$('[data-ekran]').forEach((e) => { e.hidden = e.dataset.ekran !== a; }); document.body.classList.toggle('q-ic', a !== 'sablon');
      if (a === 'sablon') vitrin(); if (a === 'menu') { cizim(); kay.scrollTop = 0; } if (a === 'qr') { kumanda(); kart(); yayin.linkBak(); }
      if (once) { scrollTo(0, 0); $(`[data-ekran=${a}]`).focus({ preventScroll: true }); }
    };
    if (!once) { is(); return; }
    // Seçilen küçük menü büyüyüp telefonun yerine oturur, dönünce geri küçülür
    if (buyu && a === 'menu') ad(mini, 'menu');
    gecis(() => { ad(mini, ''); is(); if (buyu && a === 'sablon') ad(mini, 'menu'); }).then(() => ad(mini, ''));
  }
  const git = (a) => { try { location.hash = a; } catch { /* adres değişmiyorsa da ekran değişir */ } goster(a); };
  const nerede = () => { const h = location.hash.slice(1); return EKRAN.includes(h) ? h : 'sablon'; };
  addEventListener('hashchange', () => { if (!yayin.bekle()) goster(nerede()); });

  // ---- renk ve yazı: birer düğmenin arkasında
  const secenek = (ad, t, ic, ek = '') => `<label ${ek}><input type="radio" name="${ad}" value="${t}">${ic}</label>`;
  $('#q-renk').innerHTML = Object.entries(RENK).map(([k, v]) => secenek('renk', k, `<span class="gz">${v.ad}</span>`, `style="--z:${v.z};--y:${v.y}"`)).join('');
  $('#q-yazi').innerHTML = Object.entries(YAZI).map(([k, v]) => secenek('yazi', k, v.ad, `style="font-family:'${v.aile}';font-weight:${v.kalin};font-size:${(11.5 / v.en).toFixed(1)}px${v.dar ? ';font-stretch:80%' : ''}"`)).join('');
  function panel(k) { for (const b of $$('[data-panel]')) { const on = b.dataset.panel === k; b.setAttribute('aria-expanded', on); $('#q-' + b.dataset.panel).hidden = !on; } }

  // ---- bildirim
  let zaman;
  function de(yazi, geriAl) {
    const t = $('#q-not'); t.textContent = yazi; t.hidden = false; clearTimeout(zaman); zaman = setTimeout(() => { t.hidden = true; }, geriAl ? 8000 : 4000);
    if (!geriAl) return;
    const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Geri al'; b.onclick = () => { logo = null; m = { ...geri, klasor: m.klasor, yayin: m.yayin }; t.hidden = true; hepsi(); }; t.append(b);
  }
  const sakla = () => { geri = structuredClone(m); };

  // ---- çizim ve kayıt
  let bekle, dolu = false;
  function yaz() {
    clearTimeout(bekle); if (adim === 'qr') kart(); yayin.ciz();
    try { localStorage.setItem(KAYIT, JSON.stringify(m)); dolu = false; } catch { if (!dolu) de('Yer doldu, önce menünü yayınla.'); dolu = true; }
  }
  function kaydet() { clearTimeout(bekle); bekle = setTimeout(yaz, 180); }
  function kumanda() {
    for (const e of $$('[name=renk],[name=yazi]')) e.checked = m[e.name] === e.value;
    const { z, y } = RENK[m.renk]; $('.qcip').style.cssText = `--z:${z};--y:${y};font-family:'${YAZI[m.yazi].aile}'`;
    $('#q-siparis').checked = m.siparis; $('#q-wa').hidden = !m.siparis; if ($('#q-no') !== document.activeElement) $('#q-no').value = m.wa;
    $('#q-wahata').hidden = !m.siparis || !m.wa || !!telefon(m.wa);
    if ($('#q-link') !== document.activeElement) $('#q-link').value = m.link;
    yayin.ciz();
  }
  function cizim() { const y = kay.scrollTop; ciz(kok, m, { duz: true, arka: !logo?.temiz ? '' : logo.sil ? 'Arka planı geri getir' : 'Arka planı sil' }); kay.scrollTop = y; }
  function hepsi() { cizim(); kumanda(); kaydet(); }
  function kendi() { m.kendi = true; hepsi(); }
  // Yeni renk ya da yazı menünün üstüne aşağıdan yukarı açılır
  function degistir(is) { const h = document.documentElement; h.classList.add('q-boya'); gecis(is).then(() => h.classList.remove('q-boya')); }

  // ---- hangi ürün ya da bölüm açık: ayrıntıları yalnız onda görünür
  let cok = '';  // "Diğer"i açık olan ürün
  function ac(li) {
    if (li?.dataset.j) li.classList.toggle('cok', bul(li).u.id === cok);
    const eski = $$('.acik', kok).filter((x) => x !== li); if (!eski.length && (!li || li.classList.contains('acik'))) return;
    const once = li?.getBoundingClientRect().top; eski.forEach((x) => x.classList.remove('acik')); li?.classList.add('acik');
    if (li) { const s = getComputedStyle(kay).overflowY === 'visible' ? window : kay; s.scrollBy({ top: li.getBoundingClientRect().top - once, behavior: 'instant' }); }
  }
  const bul = (e) => { const g = +e.closest('.mn-h')?.dataset.g, li = e.closest('[data-j]'), j = li ? +li.dataset.j : -1; return { g, j, grup: m.gruplar[g], u: m.gruplar[g]?.urunler[j] }; };
  const sec = (g, j) => $(`.mn-h[data-g="${g}"] ${j === undefined ? '.mn-ha' : `[data-j="${j}"]`}`, kok);
  function odak(e) {
    if (!e) return; e.focus({ preventScroll: true }); e.scrollIntoView({ block: 'nearest' });
    const r = document.createRange(); r.selectNodeContents(e); r.collapse(false); getSelection().removeAllRanges(); getSelection().addRange(r);
  }
  // Hiçbir şey yazılmadan bırakılan ürün kalmaz.
  function supur(kalan) {
    let sildi = false; m.gruplar.forEach((g, gi) => { const n = g.urunler.length; g.urunler = g.urunler.filter((u, j) => (kalan && kalan.g === gi && kalan.j === j) || u.ad.trim() || u.fiyat || u.foto); sildi ||= n !== g.urunler.length; });
    return sildi;
  }

  // ---- fotoğraf: telefonda küçültülür, büyük hali hiçbir yere gitmez
  async function kucult(dosya, en, seffaf) {
    const b = await createImageBitmap(dosya, { imageOrientation: 'from-image' }), c = document.createElement('canvas');
    // Depo en çok 512 KB alır: sığmayan bir boy daha küçülür
    for (let r; ; en *= .75) {
      const o = Math.min(1, en / Math.max(b.width, b.height)); c.width = Math.max(1, Math.round(b.width * o)); c.height = Math.max(1, Math.round(b.height * o)); c.getContext('2d').drawImage(b, 0, 0, c.width, c.height);
      r = c.toDataURL('image/webp', .78); if (!r.startsWith('data:image/webp')) r = c.toDataURL(seffaf ? 'image/png' : 'image/jpeg', .8);
      if (r.length < 640000) { b.close(); return r; }
    }
  }

  // ---- QR kartı (A6, 300 dpi): dükkanın rengi ve yazısıyla. En büyük söz "Menü", altında dükkanın bölümleri. Karta başka söz yazılmaz
  const adres = () => 'https://' + KOK + m.link;
  function kareler(x, kutu, sol, ust, bosluk, renk) {
    const q = window.qrKareler(adres()), b = Math.floor(kutu / (q.n + 2 * bosluk)), pay = Math.floor((kutu - b * q.n) / 2); x.fillStyle = renk;
    for (let i = 0; i < q.n; i++) for (let j = 0; j < q.n; j++) if (q.dolu(j, i)) x.fillRect(sol + pay + j * b, ust + pay + i * b, b, b);
  }
  const yukleResim = (s) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); if (!s.startsWith('data:')) i.crossOrigin = 'anonymous'; i.src = s; });
  let kartNo = 0;
  async function kart() {
    const no = ++kartNo, c = $('#q-kart'), W = 1240, Y = 1748, P = 96, r = RENK[m.renk], f = YAZI[m.yazi], l = resim(m.logo) && await yukleResim(resim(m.logo));
    await Promise.all([document.fonts.load(`${f.kalin} 100px '${f.aile}'`, 'Aşğİ'), document.fonts.load('500 36px Jost', 'aşğ')]); if (no !== kartNo) return;
    c.width = W; c.height = Y; const x = c.getContext('2d'), en = W - 2 * P, qy = Y - 128 - en; x.fillStyle = r.z; x.fillRect(0, 0, W, Y); x.fillStyle = r.y; x.textBaseline = 'alphabetic';
    const yaz = (p) => { x.fontStretch = f.dar ? 'condensed' : 'normal'; x.font = `${f.kalin} ${p}px '${f.aile}', Jost, sans-serif`; x.letterSpacing = f.aralik * p + 'px'; };
    const duz = (p) => { x.fontStretch = 'normal'; x.letterSpacing = '0px'; x.font = `500 ${p}px Jost, sans-serif`; }, sig = (t, p, w, f) => { f(p); const o = Math.min(1, w / x.measureText(t).width); if (o < 1) f(p * o); return t; };
    const ad = m.ad.trim() || 'Menü', lw = l ? Math.min(300, l.width * 110 / l.height) : 0;
    if (l) {
      const o = Math.min(lw / l.width, 110 / l.height), w = l.width * o, h = l.height * o, hal = logoHal(m), sol = W - P - w - (hal === 'acik' || hal === 'koyu' ? 20 : 0); let g = l;
      if (hal === 'beyaz' || hal === 'siyah') { g = document.createElement('canvas'); g.width = Math.ceil(w); g.height = Math.ceil(h); const k = g.getContext('2d'); k.drawImage(l, 0, 0, w, h); k.globalCompositeOperation = 'source-in'; k.fillStyle = hal === 'beyaz' ? '#fff' : '#000'; k.fillRect(0, 0, g.width, g.height); }
      else if (hal) { x.fillStyle = hal === 'acik' ? '#fff' : '#111'; x.beginPath(); x.roundRect(sol - 20, 60, w + 40, h + 28, 12); x.fill(); x.fillStyle = r.y; }
      x.drawImage(g, sol, 74, w, h);
    }
    if (m.ad.trim()) x.fillText(sig(ad, 38 / f.en, en - (lw && lw + 40), yaz), P, 146);
    // "Menü": eni ve boyu sığan en büyük harf
    yaz(100); const o = x.measureText('Menü'), b = Math.min(100 * en / o.width, 24000 / o.actualBoundingBoxAscent); yaz(b); x.fillText('Menü', P - b * .03, 430);
    // Bölümler sığdığı kadar
    duz(46); let bolum = ''; for (const g of m.gruplar) { const t = [bolum, g.ad.trim()].filter(Boolean).join(', '); if (x.measureText(t).width > en) break; bolum = t; } x.fillText(bolum, P, 514);
    if (r.qr) kareler(x, en, P, qy, 0, r.y); else { x.fillStyle = '#fff'; x.fillRect(P, qy, en, en); kareler(x, en, P, qy, 3, '#000'); }
    x.fillStyle = r.y; x.fillText(sig(KOK + m.link, 40, en, duz), P, Y - 58);
    c.setAttribute('aria-label', `${ad}, menü için QR kartı, ${adres()}`);
  }
  const indir = (ad, tuval) => tuval.toBlob(async (b) => {
    if (window.sienIndir) return window.sienIndir(ad, b, de);
    const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = ad; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }, 'image/png');

  // ---- menünün üstüne yazma. Üstüne yazılan örnek ürün artık dükkanındır.
  const bizim = (u) => { if (u.id[0] === 'o') { const id = yeni().id; if (cok === u.id) cok = id; u.id = id; } return u; };
  function yazildi(e) {
    const k = e.dataset.k; let v = e.textContent.replace(/\s+/g, ' ');
    if (k === 'fiyat' || k === 'kalori') v = v.replace(k === 'fiyat' ? /[^\d.,]/g : /\D/g, '');
    v = v.slice(0, UZUN[k]);
    if (!v.trim()) { v = ''; e.textContent = ''; } else if (v !== e.textContent.replace(/\s/g, ' ')) { e.textContent = v; odak(e); }
    v = v.trim();
    if (k === 'm-ad') { m.ad = v; kok.style.setProperty('--b', boy(v)); if (!linkElle && !m.yayin) m.link = sade(v); kumanda(); }
    else if (k === 'm-soz') m.soz = v;
    else if (k === 'g-ad') { const b = bul(e); b.grup.ad = v; const n = $(`.mn-n [data-git="${b.g}"]`, kok); if (n) n.textContent = v || 'Diğer'; }
    else bizim(bul(e).u)[k] = v;
    m.kendi = true; kaydet();
  }
  // Enter: ad → fiyat → yeni ürün. Liste klavyeden kalkmadan yazılır.
  function ileri(e) {
    const k = e.dataset.k, b = bul(e);
    if (k === 'ad') odak($('[data-k=fiyat]', e.closest('li')));
    else if (k === 'fiyat' && b.u.ad.trim()) { b.grup.urunler.splice(b.j + 1, 0, yeni()); hepsi(); const li = sec(b.g, b.j + 1); ac(li); odak($('[data-k=ad]', li)); }
    else e.blur();
  }
  kok.addEventListener('input', (o) => { if (o.target.dataset.k) yazildi(o.target); });
  kok.addEventListener('beforeinput', (o) => { if (/^insert(Paragraph|LineBreak)$/.test(o.inputType)) { o.preventDefault(); ileri(o.target); } else if (/^format/.test(o.inputType)) o.preventDefault(); });
  // Yapıştırma düz yazıdır; ürün adına satır satır liste yapıştırılırsa her satır bir ürün olur ("Latte 140").
  kok.addEventListener('paste', (o) => {
    const e = o.target.closest?.('[data-k]'); if (!e) return; o.preventDefault();
    const s = o.clipboardData.getData('text/plain').split(/\r?\n/).map((y) => y.trim()).filter(Boolean);
    if (e.dataset.k !== 'ad' || s.length < 2) { document.execCommand('insertText', false, s.join(' ')); return; }
    const b = bul(e), l = s.slice(0, 200).map((y) => { const f = y.match(/^(.+?)[\s.:–-]*(\d[\d.,]*)\s*(?:₺|tl|lira)?$/i); return yeni({ ad: (f ? f[1] : y).slice(0, UZUN.ad), fiyat: f ? f[2] : '' }); });
    sakla(); b.grup.urunler.splice(b.j + (b.u.ad.trim() ? 1 : 0), b.u.ad.trim() ? 0 : 1, ...l); hepsi(); de(`${l.length} ürün eklendi.`, true);
  });
  kok.addEventListener('drop', (o) => o.preventDefault());
  kok.addEventListener('focusin', (o) => {
    const e = o.target.closest('[data-j],.mn-ha'); if (e) { const b = bul(e); if (supur(b)) { const k = o.target.dataset.k, id = b.u?.id; hepsi(); const li = id ? sec(b.g, m.gruplar[b.g].urunler.findIndex((u) => u.id === id)) : sec(b.g); ac(li); if (k) odak($(`[data-k=${k}]`, li)); return; } }
    ac(e);
  });
  document.addEventListener('pointerdown', (o) => { if (!o.target.closest('#q-ekran,#q-not')) { if (supur()) hepsi(); ac(null); } });
  kok.addEventListener('keydown', (o) => { if (o.key === 'Escape') { document.activeElement.blur(); ac(null); } });

  async function dosya(t) {
    const d = t.files[0], lg = t.dataset.logo !== undefined, kapak = t.dataset.kapak !== undefined, u = lg || kapak ? null : bul(t).u; t.value = ''; if (!d) return;
    try { if (lg) { logo = await window.SienLogo(d, kucult); Object.assign(m, logo.sil ? logo.temiz : logo.ham); } else { const r = await kucult(d, kapak ? 1080 : 760); if (kapak) m.kapak = r; else bizim(u).foto = r; } kendi(); } catch { de('Bu dosya açılmadı. JPG ya da PNG dene.'); }
  }
  kok.addEventListener('change', (o) => {
    const t = o.target; if (t.type === 'file') { dosya(t); return; }
    if (t.dataset.yok !== undefined) { const b = bul(t); b.u.yok = t.checked; hepsi(); const li = sec(b.g, b.j); ac(li); $('[data-yok]', li).focus({ preventScroll: true }); }
  });
  kok.addEventListener('click', (o) => {
    const is = o.target.closest('[data-is]')?.dataset.is; if (!is) return;
    const b = bul(o.target), tasi = (d, i, h) => d.splice(h, 0, ...d.splice(i, 1));
    if (is === 'cok') { cok = cok === b.u.id ? '' : b.u.id; o.target.closest('li').classList.toggle('cok', !!cok); }
    else if (is === 'logosil') { logo = null; Object.assign(m, { logo: '', logoZor: '', logoTek: false }); hepsi(); }
    else if (is === 'arka') { logo.sil = !logo.sil; Object.assign(m, logo.sil ? logo.temiz : logo.ham); hepsi(); }
    else if (is === 'temizle') { sakla(); m.gruplar = m.gruplar.map((g) => ({ ...g, urunler: g.urunler.filter((u) => u.id[0] !== 'o') })).filter((g) => g.urunler.length); if (!m.gruplar.length) m.gruplar = bos().gruplar;
      if (m.kapak === 'kapak') m.kapak = ''; if (ornekMi(1, m.soz)) m.soz = ''; if (ornekMi(0, m.ad)) { m.ad = ''; if (!linkElle && !m.yayin) m.link = ''; } kendi(); if (!m.ad) odak($('[data-k=m-ad]', kok)); de('Örnekler silindi.', true); }
    else if (is === 'ekle') { supur(); b.grup.urunler.push(yeni()); hepsi(); const li = sec(b.g, b.grup.urunler.length - 1); ac(li); odak($('[data-k=ad]', li)); }
    else if (is === 'gekle') { m.gruplar.push({ ad: '', urunler: [] }); hepsi(); const h = sec(m.gruplar.length - 1); ac(h); odak($('[data-k]', h)); }
    else if (is === 'sil') { sakla(); b.grup.urunler.splice(b.j, 1); hepsi(); de(`${b.u.ad || 'Ürün'} silindi.`, true); }
    else if (is === 'gsil') { sakla(); m.gruplar.splice(b.g, 1); if (!m.gruplar.length) m.gruplar = bos().gruplar; hepsi(); de(`${b.grup.ad || 'Bölüm'} silindi.`, true); }
    else if (is === 'gyukari') { tasi(m.gruplar, b.g, b.g - 1); hepsi(); const h = sec(b.g - 1); ac(h); odak($('[data-k]', h)); }
    else { const h = b.j + (is === 'yukari' ? -1 : 1); if (h < 0 || h >= b.grup.urunler.length) return; tasi(b.grup.urunler, b.j, h); hepsi(); const li = sec(b.g, h); ac(li); $(`[data-is=${is}]`, li).focus(); }
  });

  // ---- kumandalar
  $('.qm').addEventListener('input', (o) => {
    const t = o.target;
    if (t.name === 'renk' || t.name === 'yazi') { m[t.name] = t.value; degistir(cizim); kumanda(); kaydet(); }
    else if (t.id === 'q-siparis') { m.siparis = t.checked; kendi(); if (t.checked && !m.wa) $('#q-no').focus(); }
    else if (t.id === 'q-no') { m.wa = t.value; kumanda(); kaydet(); }
    else if (t.id === 'q-link') { linkElle = true; const ham = t.value; m.link = sade(ham); const s = /[-\s]$/.test(ham) && m.link ? m.link + '-' : m.link; if (s !== ham) t.value = s; kumanda(); kaydet(); yayin.linkBak(); }
  });
  $('#q-link').onchange = (o) => { o.target.value = m.link; };
  $('#q-kopya').onclick = () => { navigator.clipboard?.writeText(adres()).then(() => de('Link kopyalandı.'), () => de(adres())); };
  $('#q-indir').onclick = () => indir((m.link || 'menu') + '-qr-karti.png', $('#q-kart'));
  $('#q-qr').onclick = () => { const c = document.createElement('canvas'); c.width = c.height = 1200; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 1200, 1200); kareler(x, 1200, 0, 0, 4, '#000'); indir((m.link || 'menu') + '-qr.png', c); };
  $('.qm').addEventListener('click', (o) => {
    const b = o.target.closest('[data-sablon],[data-panel],[data-git-ekran]');
    if (!b) return;
    if (b.dataset.sablon) { const k = b.dataset.sablon; if (m.kendi) { const { renk, yazi } = SABLON[k]; if (m.sablon !== k) Object.assign(m, { sablon: k, renk, yazi }); } else { m = ornek(k); linkElle = false; } kumanda(); kaydet(); git('menu'); }
    else if (b.dataset.panel) panel(b.getAttribute('aria-expanded') === 'true' ? null : b.dataset.panel);
    else git(b.dataset.gitEkran);
  });
  document.addEventListener('pointerdown', (o) => { if (!o.target.closest('.qkum')) panel(null); });
  document.addEventListener('keydown', (o) => { if (o.key === 'Escape') panel(null); });

  // ---- yayınlama (yayin.js) taslağı buradan okur ve değiştirir
  const yayin = window.SienYayin({
    al: () => m, kayitli, yaz, kaydet, kumanda, git, de, linkElle: () => linkElle,
    koy: (y) => { al(y); hepsi(); yaz(); if (adim === 'sablon') { if (y) git('menu'); else vitrin(); } },
    urunEkle: (l) => {
      sakla(); m.gruplar = m.gruplar.map((g) => ({ ...g, urunler: g.urunler.filter((u) => u.id[0] !== 'o') })).filter((g) => g.urunler.length);
      for (const { bolum, ad, fiyat } of l) { let g = m.gruplar.find((x) => x.ad === bolum); if (!g) m.gruplar.push(g = { ad: bolum.slice(0, UZUN['g-ad']), urunler: [] }); g.urunler.push(yeni({ ad: ad.slice(0, UZUN.ad), fiyat })); }
      kendi(); de(`${l.length} ürün eklendi.`, true);
    },
  });
  if (yayin.bekle()) goster(m.kendi ? 'qr' : 'sablon');
  else { goster(!location.hash && m.kendi ? 'menu' : nerede()); if (adim === 'menu' && !location.hash) history.replaceState(null, '', '#menu'); }
  kumanda(); yayin.basla();
})();
