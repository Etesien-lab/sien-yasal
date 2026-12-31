/* Menüyü çizer. Aynı çizim iki yerde kullanılır: müşterinin açtığı sayfa (m/) ve panelde üstüne yazılan menü (sec.duz).
   Şablon = düzen + renk + yazı tipi; renk ve yazı sonradan ayrı seçilebilir. Düzenler goster.css'te (data-s). Dükkanın yazdığı her şey kaçırılarak basılır. */
(function () {
  const U = new URL('u/', document.currentScript.src).href;
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const SUNUCU = 'https://wcaacqodhsfquhnuhcri.supabase.co', ANAHTAR = 'sb_publishable_81piX4cJAU9vbNQrsbDdQw_PU5TF683'; // herkese açık (publishable) anahtar
  // Girişsiz çağrı (müşterinin açtığı sayfa): kütüphane yüklenmez
  async function cagir(ad, govde, ek) {
    const c = await fetch(`${SUNUCU}/rest/v1/rpc/${ad}`, { method: 'POST', headers: { apikey: ANAHTAR, 'Content-Type': 'application/json' }, body: JSON.stringify(govde), ...ek });
    if (!c.ok) throw new Error(c.status); const y = await c.text(); return y ? JSON.parse(y) : null;
  }
  // Fotoğraf üç yerden gelir: henüz yüklenmemiş (data:), dükkanın depodaki klasörü (dosya adı) ya da örnek (düz ad). Başka adres basılmaz.
  let klasor = '';
  const depo = (k) => { klasor = /^[0-9a-f-]{36}$/.test(k) ? `${SUNUCU}/storage/v1/object/public/menu-gorselleri/${k}/` : ''; };
  const resim = (r) => !r ? '' : /^data:image\/(png|jpeg|webp);base64,/.test(r) ? r : /^[a-z0-9]{8,40}\.(webp|jpg|png)$/.test(r) ? klasor && klasor + r : /^[a-z]+$/.test(r) ? U + r + '.webp' : '';

  // Zemin ve yazı birlikte seçilir; hepsinde soluk yazı da en az 4,5 kontrast verir. qr: karekod doğrudan bu zemine basılabilir.
  const RENK = {
    beyaz: { ad: 'Beyaz', z: '#FFFFFF', y: '#111111', qr: true }, limon: { ad: 'Sarı', z: '#FFE100', y: '#111111', qr: true },
    krem: { ad: 'Krem', z: '#F3E9DA', y: '#2B1B12', qr: true }, orman: { ad: 'Koyu yeşil', z: '#0F3D2A', y: '#F3E9DA' },
    kobalt: { ad: 'Mavi', z: '#1A3DF0', y: '#FFFFFF' }, pembe: { ad: 'Pembe', z: '#FFB3D1', y: '#5C0029', qr: true },
    domates: { ad: 'Turuncu', z: '#FF5A36', y: '#1A0500' }, siyah: { ad: 'Siyah', z: '#0B0B0B', y: '#FFFFFF' },
  };
  // en: ortalama harf eni (em); başlık boyları buna göre ayarlanır ki her yazı tipi satırı aynı dolduran boyda dursun.
  const YAZI = {
    sik: { ad: 'Şık', aile: 'Jost', kalin: 500, en: .52, satir: .95, aralik: -.03 }, zarif: { ad: 'Zarif', aile: 'Marcellus', kalin: 400, en: .56, satir: 1, aralik: -.02 },
    klasik: { ad: 'Klasik', aile: 'Gloock', kalin: 400, en: .6, satir: .98, aralik: -.015 }, moda: { ad: 'Moda', aile: 'Bodoni Moda', kalin: 600, en: .6, satir: 1, aralik: -.02 },
    kalin: { ad: 'Kalın', aile: 'Archivo', kalin: 800, en: .49, satir: .88, aralik: -.025, dar: true }, genis: { ad: 'Geniş', aile: 'Unbounded', kalin: 700, en: .76, satir: 1.02, aralik: -.04 },
    retro: { ad: 'Retro', aile: 'Chonburi', kalin: 400, en: .71, satir: 1.02, aralik: -.02 }, el: { ad: 'El yazısı', aile: 'Grand Hotel', kalin: 400, en: .4, satir: 1.02, aralik: 0 },
  };
  // tur: yazi = fotoğrafsız, satir = küçük fotoğraflı satır, kart = fotoğraf üstte
  const SABLON = {
    kapak: { ad: 'Kapak', tur: 'satir', renk: 'siyah', yazi: 'zarif' }, vitrin: { ad: 'Vitrin', tur: 'kart', renk: 'beyaz', yazi: 'sik' },
    afis: { ad: 'Afiş', tur: 'yazi', renk: 'domates', yazi: 'kalin' }, tabak: { ad: 'Tabak', tur: 'satir', renk: 'pembe', yazi: 'el' },
    blok: { ad: 'Blok', tur: 'satir', renk: 'limon', yazi: 'retro' }, klasik: { ad: 'Klasik', tur: 'yazi', renk: 'orman', yazi: 'klasik' },
    serit: { ad: 'Şerit', tur: 'kart', renk: 'kobalt', yazi: 'moda' }, liste: { ad: 'Liste', tur: 'yazi', renk: 'krem', yazi: 'genis' },
  };

  function sayi(f) {
    let s = String(f ?? '').replace(/[^\d.,]/g, '');
    s = s.includes(',') ? s.replace(/\./g, '').replace(',', '.') : s.replace(/\.(?=\d{3}(\D|$))/g, '');
    const n = parseFloat(s);
    return isFinite(n) ? n : null;
  }
  // Logo seçilen zeminde kayboluyorsa (logo.js bulur): tek renkliyse ters rengiyle, değilse arkasına levha konarak basılır
  const logoHal = (m) => {
    const z = (m.logoZor || '').split(' '); if (!z.includes(m.renk)) return '';
    if (m.logoTek) return /^#F/.test(RENK[m.renk].y) ? 'beyaz' : 'siyah';
    const koyu = z.includes('beyaz') && !z.includes('siyah'); return m.renk === (koyu ? 'siyah' : 'beyaz') ? '' : koyu ? 'koyu' : 'acik';
  };
  const tl = (n) => n.toLocaleString('tr-TR', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }) + ' ₺';
  const telefon = (t) => { let d = String(t ?? '').replace(/\D/g, ''); if (d.startsWith('00')) d = d.slice(2); if (d.startsWith('0')) d = '9' + d; if (d.length === 10 && d[0] === '5') d = '90' + d; return /^\d{11,15}$/.test(d) ? d : ''; };
  const sade = (s) => s.toLocaleLowerCase('tr').replace(/[çğıöşü]/g, (c) => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' }[c])).normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 30);
  // Ad, en uzun kelimesi satırı dolduracak kadar büyür.
  const boy = (ad) => Math.max(5, ...(ad.trim() || 'Dükkanının adı').split(/\s+/).map((k) => [...k].reduce((t, h) => t + (/[ijlıİI.,'!:]/.test(h) ? .5 : /[MW]/.test(h) ? 1.7 : /[mw&]/.test(h) ? 1.45 : /[A-ZÇĞÖŞÜ]/.test(h) ? 1.25 : 1), 0)));

  const ikon = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const IK = { arti: 'M12 5v14M5 12h14', eksi: 'M5 12h14', yukari: 'M12 19V5M6 11l6-6 6 6', asagi: 'M12 5v14M6 13l6 6 6-6', cop: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13' };
  const dug = (is, ad, d, ek = '') => `<button type="button" data-is="${is}" aria-label="${ad}"${ek}>${ikon(IK[d])}</button>`;
  // Panelde yazılan yer
  const yaz = (k, v, yer, ek = '') => `<span class="mn-y" contenteditable="true" role="textbox" spellcheck="false" enterkeyhint="next" data-k="${k}" data-yer="${yer}" aria-label="${yer}"${ek}>${esc(v)}</span>`;

  function ciz(kok, m, sec = {}) {
    const duz = !!sec.duz, sepet = kok._sepet || (kok._sepet = new Map()), no = telefon(m.wa), al = m.siparis && (duz || no);
    const gruplar = m.gruplar.map((g, i) => ({ ...g, i, urunler: g.urunler.map((u, j) => ({ ...u, j, n: sayi(u.fiyat) })).filter((u) => duz || u.ad.trim()) })).filter((g) => duz || g.urunler.length);
    const hepsi = new Map(gruplar.flatMap((g) => g.urunler).map((u) => [u.id, u])), r = RENK[m.renk], y = YAZI[m.yazi], tur = SABLON[m.sablon].tur;
    for (const k of sepet.keys()) if (!hepsi.has(k) || hepsi.get(k).yok) sepet.delete(k);
    kok.className = 'mn' + (duz ? ' duz' : sec.mini ? ' mini' : ''); kok.dataset.s = m.sablon; kok.dataset.t = tur;
    for (const [k, v] of Object.entries({ z1: r.z, y1: r.y, b: boy(m.ad), fd: `"${y.aile}"`, fw: y.kalin, fe: y.en, fs: y.satir, fa: y.aralik + 'em', fg: y.dar ? '80%' : '100%' })) kok.style.setProperty('--' + k, v);
    const logo = resim(m.logo), lh = logo && logoHal(m), foto = tur !== 'yazi', kapak = m.sablon === 'kapak' && resim(m.kapak || gruplar.flatMap((g) => g.urunler).find((u) => u.foto)?.foto);

    const urun = (u, tek) => {
      const f = foto && resim(u.foto), adet = sepet.get(u.id) || 0, ad = esc(u.ad) || 'Ürün', satilir = al && !u.yok && u.n !== null;
      const img = f ? `<img src="${esc(f)}" alt="" loading="lazy" decoding="sync" width="560" height="560">` : '';
      const ekle = !satilir ? '' : duz ? `<div class="mn-a" aria-hidden="true"><span>${ikon(IK.arti)}</span></div>`
        : `<div class="mn-a${adet ? ' on' : ''}">${adet ? `<button type="button" data-ekle="-1" data-id="${esc(u.id)}" aria-label="${ad} azalt">${ikon(IK.eksi)}</button><output>${adet}</output>` : ''}<button type="button" data-ekle="1" data-id="${esc(u.id)}" aria-label="${ad} ekle">${ikon(IK.arti)}</button></div>`;
      const icte = tur === 'kart' || m.sablon === 'blok', resimli = (ic) => f ? `<div class="mn-im">${ic}${icte ? ekle : ''}</div>${icte ? '' : ekle}` : ekle;
      const sinif = `mn-u${u.yok ? ' yok' : ''}${f ? ' f' : ''}${tek ? ' tek' : ''}`;
      if (!duz) {
        const alt = [u.icerik && esc(u.icerik), u.kalori && esc(u.kalori) + ' kcal'].filter(Boolean).join(' · ');
        return `<li class="${sinif}">${resimli(img)}<div class="mn-t"><b>${ad}</b><span class="mn-f">${u.yok ? 'Tükendi' : u.n === null ? '' : tl(u.n)}</span>${u.not ? `<p>${esc(u.not)}</p>` : ''}${alt ? `<small>${alt}</small>` : ''}</div></li>`;
      }
      const sec1 = (yazi) => `<label class="mn-fo">${yazi}<input type="file" accept="image/*" data-foto aria-label="${ad} fotoğrafı"></label>`;
      return `<li class="${sinif}" data-j="${u.j}">${resimli(sec1(img))}<div class="mn-t"><b>${yaz('ad', u.ad, 'Ürün adı')}</b><span class="mn-f">${yaz('fiyat', u.fiyat, '0', ' inputmode="decimal"').replace('aria-label="0"', `aria-label="${ad} fiyatı"`)} ₺</span><i class="mn-tk">Tükendi</i><p>${yaz('not', u.not, 'Açıklama')}</p><small>${yaz('icerik', u.icerik, 'İçindekiler, alerjen')}<span class="mn-kc">${yaz('kalori', u.kalori, 'Kalori', ' inputmode="numeric"')}</span></small></div>
        <div class="mn-dz">${foto ? sec1('Fotoğraf') : ''}<button type="button" class="mn-dg" data-is="cok">Diğer</button>${dug('sil', 'Ürünü sil', 'cop')}<div class="mn-ck"><label class="mn-yk"><input type="checkbox" data-yok ${u.yok ? 'checked' : ''}>Tükendi</label>${dug('yukari', 'Yukarı al', 'yukari')}${dug('asagi', 'Aşağı al', 'asagi')}</div></div></li>`;
    };
    const liste = (g) => { const f = m.sablon === 'vitrin' ? g.urunler.filter((u) => resim(u.foto)) : []; return g.urunler.map((u) => urun(u, f.length % 2 === 1 && f[0] === u)).join(''); };
    const tek = duz && m.gruplar.length === 1 && !m.gruplar[0].ad;

    kok.innerHTML = `
      ${m.sablon !== 'kapak' ? '' : duz ? `<label class="mn-kp${kapak ? '' : ' yok'}">${kapak ? `<img src="${esc(kapak)}" alt="">` : ''}<span class="mn-ek">Kapak fotoğrafı</span><input type="file" accept="image/*" data-kapak></label>` : kapak ? `<div class="mn-kp"><img src="${esc(kapak)}" alt="" decoding="sync"></div>` : ''}
      <div class="mn-b">${duz ? `<div class="mn-lg">${logo ? `<label class="mn-fo"><img class="mn-l"${lh ? ` data-hal="${lh}"` : ''} src="${esc(logo)}" alt=""><input type="file" accept="image/*" data-logo aria-label="Logoyu değiştir"></label><button type="button" class="mn-ek" data-is="logosil">Logoyu kaldır</button>${sec.arka ? `<button type="button" class="mn-ek" data-is="arka">${sec.arka}</button>` : ''}` : `<label class="mn-ek">${ikon(IK.arti)}Logo<input type="file" accept="image/*" data-logo></label>`}</div>
          <div class="mn-ad">${yaz('m-ad', m.ad, 'Dükkanının adı')}</div><div class="mn-sz">${yaz('m-soz', m.soz, 'Saat, adres')}</div>`
        : `${logo ? `<img class="mn-l"${lh ? ` data-hal="${lh}"` : ''} src="${esc(logo)}" alt="" decoding="sync">` : ''}<${sec.mini ? 'div' : 'h1'} class="mn-ad">${esc(m.ad)}</${sec.mini ? 'div' : 'h1'}>${m.soz ? `<p class="mn-sz">${esc(m.soz)}</p>` : ''}`}</div>
      ${gruplar.length > 1 ? `<div class="mn-n" role="navigation" aria-label="Bölümler">${gruplar.map((g) => `<button type="button" data-git="${g.i}">${esc(g.ad) || 'Diğer'}</button>`).join('')}</div>` : ''}
      <div class="mn-g">${duz && gruplar.some((g) => g.urunler.some((x) => x.id[0] === 'o')) ? '<button type="button" class="mn-ek bol" data-is="temizle">Örnek ürünleri sil</button>' : ''}${gruplar.map((g) => `<div class="mn-h" data-g="${g.i}">${duz ? tek ? '' : `<div class="mn-ha"><div class="mn-gr">${yaz('g-ad', g.ad, 'Bölüm adı')}</div>${g.i ? dug('gyukari', 'Bölümü yukarı al', 'yukari') : ''}${dug('gsil', 'Bölümü sil', 'cop')}</div>` : g.ad ? `<${sec.mini ? 'div' : 'h2'} class="mn-gr">${esc(g.ad)}</${sec.mini ? 'div' : 'h2'}>` : ''}<ul>${liste(g)}</ul>${duz ? `<button type="button" class="mn-ek" data-is="ekle">${ikon(IK.arti)}Ürün</button>` : ''}</div>`).join('')}${duz ? `<button type="button" class="mn-ek bol" data-is="gekle">${ikon(IK.arti)}Bölüm</button>` : ''}</div>
      <a class="mn-d" href="https://sieno.com.tr/?utm_source=menu" target="_blank" rel="noopener">Sien ile yapıldı</a>
      ${duz || sec.mini ? '' : '<div class="mn-s"></div>'}`;

    const cubuk = () => {
      let adet = 0, top = 0; const satir = [];
      for (const [k, n] of sepet) { const u = hepsi.get(k); adet += n; top += n * u.n; satir.push(`${n} x ${u.ad} (${tl(n * u.n)})`); }
      const yazi = `Merhaba, sipariş vermek istiyorum:\n${satir.join('\n')}\nToplam: ${tl(top)}`;
      kok.querySelector('.mn-s').innerHTML = adet ? `<a href="https://wa.me/${no}?text=${encodeURIComponent(yazi)}" target="_blank" rel="noopener"><span>${adet} ürün, ${tl(top)}</span><b>WhatsApp'tan gönder</b></a>` : '';
    };
    if (sec.mini) return;
    if (!duz) cubuk();
    kok._ciz = () => ciz(kok, m, sec);
    // Kaydırdıkça hangi bölümdeyse üstte o seçili durur.
    const kay = kok.closest('.mn-kay') || document.scrollingElement, dis = () => kay === document.scrollingElement || getComputedStyle(kay).overflowY === 'visible';
    kok._bak = () => {
      const n = kok.querySelector('.mn-n'); if (!n || !n.clientHeight) return;
      const s = dis() ? document.scrollingElement : kay, sinir = n.getBoundingClientRect().bottom + 40, h = [...kok.querySelectorAll('.mn-h')], son = s.scrollTop > 0 && s.scrollTop + s.clientHeight >= s.scrollHeight - 4;
      const su = (son ? h.at(-1) : h.filter((x) => x.getBoundingClientRect().top <= sinir).at(-1) || h[0]).dataset.g;
      for (const b of n.children) { const on = b.dataset.git === su; if (on !== b.hasAttribute('aria-current')) { b.toggleAttribute('aria-current', on); if (on) n.scrollTo({ left: b.offsetLeft - 60 }); } }
    };
    kok._bak();
    if (kok._bagli) return;
    kok._bagli = true;
    for (const x of new Set([kay, window])) x.addEventListener('scroll', () => requestAnimationFrame(() => kok._bak()), { passive: true });
    kok.addEventListener('click', (e) => {
      const b = e.target.closest('[data-git],[data-ekle]'); if (!b) return;
      if (b.dataset.git) {
        const h = kok.querySelector(`.mn-h[data-g="${b.dataset.git}"]`), s = dis() ? document.scrollingElement : kay, n = kok.querySelector('.mn-n');
        s.scrollBy({ top: h.getBoundingClientRect().top - (dis() ? 0 : kay.getBoundingClientRect().top) - (getComputedStyle(n).position === 'sticky' ? n.offsetHeight : 0), behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
        return;
      }
      const k = b.dataset.id, yon = +b.dataset.ekle, adet = (sepet.get(k) || 0) + yon;
      if (adet > 0) sepet.set(k, adet); else sepet.delete(k);
      kok._ciz();
      const o = [...kok.querySelectorAll('[data-ekle]')].filter((x) => x.dataset.id === k); (o.find((x) => +x.dataset.ekle === yon) || o[0])?.focus({ preventScroll: true });
    });
  }

  // Her şablon kendi örnek dükkanıyla gelir; id'si o ile başlayan ürün örnektir.
  let no = 0;
  const u = (ad, fiyat, foto = '', not = '') => ({ id: 'o' + ++no, ad, fiyat, foto, not, icerik: '', kalori: '', yok: false });
  const ORNEK = {
    kapak: ['Senin Kafen', 'Her gün 08.00 – 22.00', { Kahve: [u('Türk kahvesi', '110', 'turkkahvesi', 'Yanında lokumla'), u('Latte', '140', 'latte'), u('Filtre kahve', '120')], Tatlı: [u('Limonlu cheesecake', '190', 'cheesecake'), u('San Sebastian', '210')] }],
    vitrin: ['Senin Çiçekçin', 'Aynı gün teslim', { Buket: [u('Mevsim buketi', '1.250', 'buket', 'Cam vazosuyla'), u('Pembe karanfil', '650', 'karanfil'), u('Kutuda aranjman', '1.450', 'kutucicek')] }],
    afis: ['Senin Dönercin', 'Paket servis var', { Döner: [u('Tavuk dürüm', '160'), u('Et dürüm', '240'), u('İskender', '390', '', 'Tereyağı ve yoğurtla')], İçecek: [u('Ayran', '40'), u('Şalgam', '45')] }],
    tabak: ['Senin Pastanen', 'Siparişe özel pasta', { Pasta: [u('Ahududulu pasta', '1.100', 'pasta', '8 kişilik'), u('Ahududulu tart', '220', 'ahududu')], Tatlı: [u('Makaron', '60', 'makaron', 'Tanesi'), u('Krem brüle', '190', 'brule')] }],
    blok: ['Senin Burgercin', '12.00 – 00.00', { Burger: [u('Klasik burger', '290', 'klasikburger', 'Turşu, domates, marul'), u('Duble cheddar', '390', 'dubleburger'), u('Soğan halkası', '140', 'halka')], İçecek: [u('Milkshake', '170', 'milkshake'), u('Kola', '60')] }],
    klasik: ['Senin Lokantan', 'Öğle 12.00, akşam 18.00', { Başlangıç: [u('Mercimek çorbası', '120'), u('Zeytinyağlı enginar', '210')], 'Ana yemek': [u('Hünkarbeğendi', '480', '', 'Köz patlıcan, dana kuşbaşı'), u('Kuzu tandır', '620')], Tatlı: [u('Fırın sütlaç', '160')] }],
    serit: ['Senin Takıcın', 'Ücretsiz kargo', { Yüzük: [u('Çiçek yüzük', '2.400', 'tektas'), u('Pırlantalı alyans', '3.900', 'yuzuk')], Kolye: [u('Labradorit kolye', '1.850', 'kolye'), u('İnci bileklik', '980', 'bileklik')] }],
    liste: ['Senin Büfen', '07.00 – 20.00', { Tost: [u('Kaşarlı', '90'), u('Karışık', '120'), u('Sucuklu', '130'), u('Ayvalık', '160')], Sandviç: [u('Kumru', '150'), u('Soğuk sandviç', '110')], İçecek: [u('Çay', '25'), u('Ayran', '35'), u('Taze portakal', '90')] }],
  };
  // klasor ve yayin: menü yayınlandıysa hangi dükkanın, hangi hâliyle yayında (yayin.js yazar)
  const bos = () => ({ klasor: '', yayin: null, sablon: 'kapak', renk: 'siyah', yazi: 'zarif', kendi: false, ad: '', link: '', soz: '', logo: '', logoZor: '', logoTek: false, kapak: '', siparis: false, wa: '', gruplar: [{ ad: '', urunler: [] }] });
  const ornek = (k = 'kapak') => { const [ad, soz, g] = ORNEK[k], { renk, yazi } = SABLON[k]; return { ...bos(), sablon: k, renk, yazi, ad, soz, link: sade(ad), kapak: k === 'kapak' ? 'kapak' : '', gruplar: Object.entries(g).map(([a, l]) => ({ ad: a, urunler: l.map((x) => ({ ...x })) })) }; };
  // Dükkan adı ya da saati hâlâ örnekten mi
  const ornekMi = (i, s) => Object.values(ORNEK).some((o) => o[i] === s);
  function oku(ham) {
    let m = ham; if (typeof ham === 'string') try { m = JSON.parse(ham); } catch { return null; }
    if (!m || !Array.isArray(m.gruplar)) return null;
    m = { ...bos(), ...m };
    if (!SABLON[m.sablon]) m.sablon = 'kapak';
    if (!RENK[m.renk]) m.renk = 'siyah';
    if (!YAZI[m.yazi]) m.yazi = 'sik';
    return m;
  }
  window.SienMenu = { SUNUCU, ANAHTAR, cagir, depo, ciz, resim, logoHal, sade, telefon, bos, ornek, ornekMi, oku, boy, RENK, YAZI, SABLON, KAYIT: 'sien-qr-menu-2' };
})();
