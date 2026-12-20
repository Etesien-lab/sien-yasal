// Ana sayfadaki "Kendin dene": Instagram mesaj botu, yorum botu ve müşteri e-postası.
// Tamamen tarayıcıda çalışır, hiçbir yere istek göndermez. Kurallar ve metinler gerçek botla aynıdır:
// mesaj: supabase/migrations/20261211120000_instagram.sql (ig_bot_reply) + src/data/instagram.ts DEFAULT_RULES,
// yorum: DEFAULT_COMMENT_RULES (emoji'siz), e-posta: supabase/functions/mail (DEFAULT_MESSAGES, STEP_SUBJECT, FLOW).
// ÖRNEK kurallar (EXTRA): bir dükkanın uygulamada kendi yazacağı türden ek cevaplar; düğme olarak gösterilmez.
// Kısıtlı demo: giriş yapmamış ziyaretçi yalnız hazır mesaj/yorum düğmeleriyle dener; dükkan formu, serbest yazı ve
// e-posta Sien hesabıyla açılır. Giriş, tarayıcıdaki Supabase oturum kaydından anlaşılır (hesap.html ve app/ aynı kaydı yazar).
{
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const norm = (t) => (t || '').replace(/[İIıŞşĞğÜüÖöÇçÂâÎî]/g, (c) => 'iiissgguuooccaaii'['İIıŞşĞğÜüÖöÇçÂâÎî'.indexOf(c)]).toLowerCase();
  const acik = (() => { try { return Object.keys(localStorage).some((k) => /^sb-[a-z0-9]+-auth-token$/.test(k)); } catch { return false; } })();
  const has = (keywords, t) => keywords.split(',').some((w) => norm(w.trim()) && t.includes(norm(w.trim())));
  // ---------------------------------------------------------------- dükkan bilgisi
  const form = $('dshop');
  const shop = () => {
    const v = (n) => form.elements[n].value.trim();
    const price = (n) => Math.max(0, Math.min(9999999, parseInt(v(n).replace(/\D/g, ''), 10) || 0));
    const products = [[v('p1'), price('f1')], [v('p2'), price('f2')]].filter(([n]) => n);
    return { name: v('shop') || 'Dükkanın', products };
  };
  const tl = (n) => n.toLocaleString('tr-TR');
  const priceList = (s) => [...s.products].sort((a, b) => a[1] - b[1] || a[0].localeCompare(b[0], 'tr'))
    .map(([n, p]) => `• ${n}: ${tl(p)} TL`).join('\n');
  const handle = (s) => norm(s.name).replace(/[^a-z0-9]+/g, '.').replace(/^\.|\.$/g, '') || 'dukkan';

  // ---------------------------------------------------------------- Instagram mesaj botu
  const TXT = {
    welcome: 'Merhaba! Sana nasıl yardımcı olabilirim? Aşağıdan seçebilir ya da yazabilirsin.',
    photo: 'Harika seçim! Ürüne eklenmesini istediğin fotoğrafı ya da yazıyı buradan gönderir misin? Fotoğraf net ve gün ışığında çekilmiş olsun.',
    done: 'Fotoğrafın ulaştı, teşekkürler. En kısa sürede fiyat ve detaylarla sana dönüyoruz.',
    fallback: 'Bunu tam anlayamadım. Aşağıdan seçebilirsin ya da yazmaya devam et, mesajını ekibimiz de görecek.',
    notfound: 'Bu numarayla bu hesaba ait bir sipariş bulamadım. Numarayı kontrol edip tekrar yazabilirsin; ekibimiz de mesajını görecek.',
    again: 'Sipariş numaranı rakamla yazar mısın? Örneğin: S-1042',
    wait: 'Fotoğrafını bekliyorum. Mesaj kutusundaki galeri simgesine dokunarak gönderebilirsin.',
    shipped: 'Merhaba Ayşe, siparişiniz kargoya verildi.\nKargo: Yurtiçi Kargo\nTakip no: 123456789\n\nİyi günlerde kullanın!',
  };
  const RULES = [
    { k: 'fiyat, ücret, kaç tl, ne kadar, fiyat listesi', b: 'Fiyatlar', a: 'reply',
      r: 'Güncel fiyatlarımız:\n{fiyat_listesi}\n\nKişiye özel istekler için fotoğraf ya da yazı gönderirsen net fiyat çıkaralım.' },
    { k: 'nasıl yapılıyor, nasıl yapılır, yapım, süreç, kaç günde, ne zaman gelir, ne zaman kargo, kaç gün', b: 'Nasıl hazırlanıyor', a: 'reply',
      r: 'Siparişin onaylanınca hazırlamaya başlıyoruz. Hazırlık genelde 3–5 iş günü sürüyor, sonra kargoya veriyoruz.' },
    { k: 'kargom, kargo durumu, siparişim, sipariş durumu, takip no, nerede kaldı', b: 'Kargom nerede', a: 'track',
      r: 'Hemen bakayım. Sipariş numaranı yazar mısın? (Örn: S-1042)' },
    { k: 'sipariş vermek, sipariş ver, sipariş oluştur, sipariş istiyorum, almak istiyorum, satın al, sipariş', b: 'Sipariş ver', a: 'order',
      r: 'Harika! Hangi ürünü istersin? Aşağıdan seç.' },
    { k: 'ne yapmam, nasıl göndere, fotoğraf nasıl, hangi fotoğraf, foto nasıl', b: 'Fotoğraf nasıl', a: 'reply',
      r: 'Fotoğraf için ipuçları:\n• Net ve önden çekilmiş olsun\n• Gün ışığında, gölgesiz\n• Filtre kullanma\n\nHazırsa buradan gönderebilirsin.' },
  ];
  const EXTRA = [
    { k: 'kargo ücret, kargo ne kadar, kargo kaç tl, kargo kaç para, kargo bedava, kargo ücretsiz, kargo dahil',
      r: 'Kargo ücretini sipariş özetinde toplamla birlikte görürsün. Kargoya verince takip numarasını buradan gönderiyoruz.' },
    { k: 'ödeme, havale, iban, kredi kart, kapıda',
      r: 'Havale/EFT ile ödeme alıyoruz. Siparişini onaylayınca hesap bilgisini buradan gönderiyoruz.' },
    { k: 'iade, değişim, degisim, geri gönder',
      r: 'Ürün hatalı ya da hasarlı gelirse fotoğrafını buradan gönder, hemen ilgileniyoruz.' },
    { k: 'teşekkür, tesekkur, sağ ol, sağol, eyvallah, tamamdır, tamam, süper, harika',
      r: 'Rica ederiz! Başka bir şey olursa buradan yazman yeterli.' },
  ];
  const GREET = /(^|[^a-z])(merhaba|merhabalar|mrb|mrhb|selam|selamlar|slm|selamun aleykum|iyi gunler|iyi aksamlar|gunaydin|hey|hello|hi)([^a-z]|$)/;
  const menu = () => RULES.map((r, i) => ({ t: r.b, p: 'rule:' + i }));
  const START = ['Merhaba', 'Fiyat ne kadar?', 'Sipariş vermek istiyorum', 'Kargom nerede?'].map((t) => ({ t, p: '' }));
  let st = null, inbound = 0;

  const runRule = (r) => {
    const s = shop();
    if (r.a === 'track') { st = 'no'; return { text: r.r, q: [] }; }
    if (r.a === 'order') {
      if (!s.products.length) { st = 'photo'; return { text: TXT.photo, q: [] }; }
      st = 'pick'; return { text: r.r, q: [...s.products.map(([n]) => ({ t: n.slice(0, 20), p: 'product:' + n })), { t: 'Başka bir şey', p: 'product:' }] };
    }
    return { text: r.r.replace('{fiyat_listesi}', priceList(s)), q: [] };
  };
  // Gerçek botla aynı sıra: düğme → beklenen cevap → kelime kuralları → hatırlatma → fotoğraf → karşılama → anlaşılamadı
  function reply(text, payload, image) {
    const t = norm(text); inbound++;
    if (payload.startsWith('rule:')) return runRule(RULES[+payload.slice(5)]);
    if (payload.startsWith('product:') && st === 'pick') { st = 'photo'; return { text: TXT.photo, q: [{ t: 'Fotoğraf gönder', p: 'image' }] }; }
    if (st === 'no') {
      const n = (t.match(/[0-9]{1,9}/) || [])[0];
      if (n) { st = null; return { text: n === '1042' ? TXT.shipped : TXT.notfound, q: menu() }; }
    } else if (st === 'photo' && image) { st = null; return { text: TXT.done, q: [] }; }
    const prod = t && shop().products.find(([n]) => n && t.includes(norm(n)));
    if (prod && st === 'pick') { st = 'photo'; return { text: TXT.photo, q: [{ t: 'Fotoğraf gönder', p: 'image' }] }; }
    if (t) for (const r of EXTRA) if (has(r.k, t)) return { text: r.r, q: [] };
    if (t) for (const r of RULES) if (has(r.k, t)) return runRule(r);
    if (prod) return { text: `${prod[0]}: ${tl(prod[1])} TL. Sipariş vermek istersen "sipariş" yazman yeterli.`, q: [{ t: 'Sipariş ver', p: 'rule:' + RULES.findIndex((r) => r.a === 'order') }] };
    if (st === 'no') return { text: TXT.again, q: [] };
    if (st === 'photo') return { text: TXT.wait, q: [{ t: 'Fotoğraf gönder', p: 'image' }] };
    if (image) return { text: TXT.done, q: [] };
    if (inbound === 1 || GREET.test(t)) return { text: TXT.welcome, q: menu() };
    return { text: TXT.fallback, q: menu() };
  }

  const msgs = $('dmsgs'), quick = $('dquick'), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const bubble = (who, html) => { const d = document.createElement('div'); d.className = `m ${who} pop`; d.innerHTML = html; msgs.appendChild(d); msgs.scrollTop = msgs.scrollHeight; return d; };
  const setQuick = (q) => { quick.innerHTML = q.map((x) => `<button type="button" data-p="${esc(x.p)}">${esc(x.t)}</button>`).join(''); };
  let busy = false;
  function say(text, payload = '', image = false) {
    if (busy) return; busy = true;
    msgs.querySelector('.dhint')?.remove();
    bubble('u', image ? '<span class="dimg">Fotoğraf</span>' : esc(text));
    setQuick([]);
    const r = reply(text, payload, image);
    if (!acik) r.q = st === 'no' ? [{ t: 'S-1042', p: '' }] : r.q.length ? r.q : menu();
    // Gerçekçi gecikme: önce "görüldü", sonra cevabın uzunluğuna göre "yazıyor…"
    const seen = Math.round(500 + Math.random() * 500), typing = Math.min(2600, 700 + r.text.length * 14);
    setTimeout(() => {
      const sn = document.createElement('div'); sn.className = 'dseen'; sn.textContent = 'Görüldü'; msgs.appendChild(sn);
      const ty = bubble('b typing', '<i></i><i></i><i></i>');
      setTimeout(() => { sn.remove(); ty.remove(); bubble('b', esc(r.text).replace(/\n/g, '<br>')); setQuick(r.q); busy = false; }, still ? 0 : typing);
    }, still ? 0 : seen);
  }
  const resetDm = () => { st = null; inbound = 0; busy = false; msgs.innerHTML = `<p class="dhint">${acik ? 'Müşteri gibi bir mesaj yaz ya da aşağıdan seç.' : 'Müşteri gibi aşağıdaki mesajlardan birini seç.'}</p>`; setQuick(START); };
  quick.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const p = b.dataset.p; if (p === 'image') say('', '', true); else say(b.textContent, p);
  });
  $('dsend').addEventListener('submit', (e) => { e.preventDefault(); const v = $('dtext').value.trim(); if (!v || busy) return; $('dtext').value = ''; say(v); });
  $('dmReset').addEventListener('click', resetDm);

  // ---------------------------------------------------------------- yorum botu
  const CRULES = [
    { k: 'fiyat, fiyatı, ne kadar, kaç tl, kaç para, ücret, bilgi, detay',
      r: ['DM\'den yazdık', 'Mesaj kutuna baktın mı? Detayları yazdık', 'Bilgileri DM\'den gönderdik'],
      dm: 'Merhaba! Yorumun için teşekkürler. Güncel fiyatlarımız:\n{fiyat_listesi}\n\nSipariş vermek ya da soru sormak için buradan yazabilirsin.' },
    { k: 'muhteşem, harika, çok güzel, elinize sağlık, ellerinize sağlık, süper, bayıldım, mükemmel, efsane, şahane',
      r: ['Çok teşekkür ederiz', 'Çok mutlu olduk, teşekkürler', 'Beğenmene çok sevindik', 'Teşekkürler, emeğimize değdi'] },
    { k: 'teşekkür, teşekkürler, sağol, sağ ol', r: ['Biz teşekkür ederiz', 'Rica ederiz'] },
  ];
  const coms = $('dcoms');
  const KIM = ['ayse.yilmaz', 'mert_demir', 'zeynep.kaya', 'can.yldz'];
  const HEART = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>';
  let kim = 0;
  const yorum = (ad, metin, alt, cls = '') => `<div class="igc ${cls}"><span class="ca">${esc(ad[0].toLocaleUpperCase('tr-TR'))}</span><div><p><b>${esc(ad)}</b> ${metin}</p><small>${alt}</small></div>${HEART}</div>`;
  function comment(text) {
    const s = shop(), t = norm(text), r = CRULES.find((x) => has(x.k, t)), ad = KIM[kim++ % KIM.length], dk = handle(s);
    coms.querySelector('.dhint')?.remove();
    const d = document.createElement('div'); d.className = 'dcw pop';
    const ilk = yorum(ad, esc(text), 'şimdi · Yanıtla');
    d.innerHTML = ilk + (r ? `<p class="dct">${esc(dk)} yazıyor…</p>` : '');
    coms.prepend(d);
    while (coms.children.length > 3) coms.lastChild.remove();
    coms.scrollTop = 0;
    let h = ilk;
    if (r) {
      h += yorum(dk, `<span class="igat">@${esc(ad)}</span> ${esc(r.r[Math.floor(Math.random() * r.r.length)])}`, 'şimdi · <em>Bot cevapladı</em>', 'r s');
      if (r.dm) h += `<div class="ddm"><span>Özel mesaj gönderildi</span>${esc(r.dm.replace('{fiyat_listesi}', priceList(s))).replace(/\n/g, '<br>')}</div>`;
    } else h += '<p class="dcn">Bu yoruma uyan kural yok: bot cevap yazmaz, yorumu uygulamada sen görürsün.</p>';
    setTimeout(() => { d.innerHTML = h; }, r && !still ? 1400 + Math.random() * 600 : 0);
  }
  document.querySelector('#d-yorum .dquick').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) comment(b.dataset.c); });
  $('csend').addEventListener('submit', (e) => { e.preventDefault(); const v = $('ctext').value.trim(); if (!v) return; $('ctext').value = ''; comment(v); });

  // ---------------------------------------------------------------- müşteri e-postası
  const MSG = {
    new: 'Merhaba {musteri}, siparişinizi aldık, teşekkür ederiz!\n\n{siparis_no} · {urunler}\nTutar: {tutar}\nTahmini teslim: {teslim_tarihi}\n\nÜretime başlayınca size haber vereceğiz.',
    production: 'Merhaba {musteri}, {siparis_no} numaralı siparişiniz üretime başladı. Hazır olunca size haber vereceğiz.',
    ready: 'Merhaba {musteri}, siparişiniz hazır. En kısa sürede kargoya veriyoruz.',
    shipped: 'Merhaba {musteri}, siparişiniz kargoya verildi.\nKargo: {kargo}\nTakip no: {takip_no}\n\nİyi günlerde kullanın!',
    delivered: 'Merhaba {musteri}, siparişiniz elinize ulaştı mı? Beğendiyseniz bir fotoğrafla bizi etiketlerseniz çok seviniriz.',
  };
  const SUBJ = { new: 'Siparişiniz alındı', production: 'Siparişiniz üretimde', ready: 'Siparişiniz hazır', shipped: 'Siparişiniz kargoya verildi', delivered: 'Siparişiniz teslim edildi' };
  const FLOW = [['new', 'Alındı'], ['production', 'Üretimde'], ['ready', 'Hazır'], ['shipped', 'Kargoda'], ['delivered', 'Teslim']];
  let step = 'shipped';
  function mail() {
    const s = shop(), items = s.products.length ? s.products : [['Ürün', 0]];
    const total = items.reduce((a, [, p]) => a + p, 0);
    const due = new Date(Date.now() + 5 * 864e5).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' });
    const v = { musteri: 'Ayşe', siparis_no: 'S-1042', urunler: items.map(([n]) => n).join(', '), tutar: tl(total) + ' ₺', teslim_tarihi: due, kargo: 'Yurtiçi Kargo', takip_no: '123456789' };
    const text = MSG[step].replace(/\{(\w+)\}/g, (m, k) => v[k] ?? m);
    const at = FLOW.findIndex(([k]) => k === step);
    $('mfrom').textContent = s.name; $('msubj').textContent = `${SUBJ[step]} (S-1042)`;
    $('dmail').innerHTML = `<div class="mh">${esc(s.name)}</div>`
      + `<div class="mp">${FLOW.map(([, l], i) => `<span class="${i <= at ? 'on' : ''}${i === at ? ' cur' : ''}"><i></i>${l}</span>`).join('')}</div>`
      + `<div class="mb">${text.split(/\n{2,}/).map((p) => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`).join('')}</div>`
      + `<div class="mo"><small>SİPARİŞ S-1042</small>${items.map(([n]) => `<div>${esc(n)}</div>`).join('')}<hr>`
      + `<div class="mr"><span>Tutar</span><b>${tl(total)} ₺</b></div>`
      + (step !== 'delivered' ? `<div class="mr"><span>Teslim tarihi</span><b>${due}</b></div>` : '')
      + (step === 'shipped' || step === 'delivered' ? '<div class="mr"><span>Kargo</span><b>Yurtiçi Kargo</b></div><div class="mr"><span>Takip no</span><b>123456789</b></div>' : '')
      + '</div>'
      + `<div class="mbtn">${step !== 'delivered' ? '<span class="k">Kargom nerede?</span>' : ''}<span>WhatsApp</span><span>Instagram</span></div>`;
  }
  $('dsteps').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    step = b.dataset.s; [...$('dsteps').children].forEach((x) => x.setAttribute('aria-pressed', String(x === b))); mail();
  });

  // ---------------------------------------------------------------- sekmeler ve dükkan değişince
  const tabs = [...document.querySelectorAll('#dene .dtabs button')];
  tabs.forEach((b) => b.addEventListener('click', () => {
    tabs.forEach((x) => x.setAttribute('aria-selected', String(x === b)));
    const t = !acik && b.dataset.t === 'mail' ? 'kilit' : b.dataset.t;
    ['dm', 'yorum', 'mail', 'kilit'].forEach((k) => { $('d-' + k).hidden = k !== t; });
  }));
  const sync = () => {
    const s = shop(), h = handle(s);
    const harf = (s.name[0] || 'D').toLocaleUpperCase('tr-TR');
    $('dname').textContent = h; $('cname').textContent = h; $('cname2').textContent = h; $('dav').textContent = harf; $('cav').textContent = harf;
    const [p] = s.products; $('dpost').textContent = p ? p[0] : 'Ürün'; $('dpprice').textContent = p ? `₺${tl(p[1])}` : '';
    mail();
  };
  // Kısıtlı demo: dükkan formu, serbest yazı ve e-posta kilitli; hesapla açılır
  $('dene').classList.toggle('kilitli', !acik);
  $('dlock').hidden = acik; form.hidden = !acik; $('dsend').hidden = !acik; $('csend').hidden = !acik;
  form.addEventListener('input', sync);
  form.addEventListener('submit', (e) => e.preventDefault());
  sync(); resetDm();
}
