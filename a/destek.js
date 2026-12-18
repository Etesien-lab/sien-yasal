/* Sien sitesi: Siencan destek kutusu. Yapay zekâ yok; ziyaretçi seçeneklere basarak ilerler,
   yalnızca "Diğer" ile mesaj yazar. Mesaj Supabase'teki "destek" fonksiyonuna gider, oradan maile. */
(() => {
  if (document.getElementById('sd')) return;
  const me = document.currentScript;
  const base = new URL('../', me ? me.src : location.href).href; // sitenin kökü
  const ASSET = new URL('./', me ? me.src : location.href).href; // a/ klasörü
  const API = 'https://wcaacqodhsfquhnuhcri.supabase.co/functions/v1/destek';
  const CANLI = ['sieno.com.tr', 'www.sieno.com.tr', 'etesien-lab.github.io'].includes(location.hostname);
  const az = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const KONULAR = ['Hesap ve giriş', 'Paketler ve ödeme', 'Instagram botu', 'Trendyol ve pazar yerleri',
    'Uygulama kullanımı', 'Hata bildirimi', 'Öneri', 'Diğer'];

  const L = (href, label) => ({ href, label });
  const KONU = {
    genel: {
      t: 'Sien nedir, ne işe yarar?', k: 'Uygulama kullanımı', i: 'box',
      q: [
        ['Sien ne işe yarar?', 'Sien, online satış yapanların asistanı. Siparişler, Instagram mesajları, stok, etiket ve kazanç tek uygulamada. Tekrar eden işleri senin yerine yapar.'],
        ['Kimler kullanabilir?', 'Instagram\'da, Trendyol\'da, WhatsApp\'tan ya da kendi sitesinden satış yapan herkes. Ne sattığın fark etmez; sipariş alıp hazırlayıp gönderen her dükkâna uyar.'],
        ['Hangi cihazlarda çalışıyor?', 'Android telefonda uygulama olarak çalışır. iPhone, tablet ve bilgisayarda hiçbir şey kurmadan tarayıcıdan açarsın. Her yerde aynı hesap, aynı kayıtlar.'],
        ['Nasıl başlarım?', 'Hesabını aç, e-postana gelen bağlantıyla onayla ve giriş yap. Kurulum yok; ilk siparişini birkaç dakikada eklersin.', L('hesap.html?kayit', 'Hesap aç')],
      ],
    },
    paket: {
      t: 'Paketler ve fiyatlar', k: 'Paketler ve ödeme', i: 'tag',
      q: [
        ['Paketler arasındaki fark ne?', 'Standart ücretsiz: 1 kişi, ayda 30 sipariş, stok, kazanç ve hatırlatıcılar.\nPro ₺499/ay: 3 kişi, sınırsız sipariş, Siencan asistan, Instagram mesaj ve yorum botu, otomatik mail, etiket.\nPlus ₺849/ay: 5 kişi, Pro\'daki her şey ve Trendyol siparişleri.', L('#fiyatlar', 'Fiyatları gör')],
        ['Fiyatlara KDV dahil mi?', 'Evet, sitedeki bütün fiyatlara KDV dahil.'],
        ['Ödeme nasıl yapılıyor?', 'Ödeme havale/EFT ile alınır. Paket kendiliğinden yenilenmez; kartından otomatik ücret çekilmez.'],
        ['Paketimi nasıl yükseltirim?', 'Bize yazman yeterli; ödeme bilgilerini ve geçiş adımlarını e-postayla gönderelim. Aşağıdaki "Diğer: bize yaz" seçeneğini kullanabilirsin.'],
        ['İptal etmek zor mu?', 'Hayır. Paket kendiliğinden yenilenmediği için ödeme yapmazsan ücretsiz Standart pakete geçersin. Kayıtların silinmez.', L('abonelik.html', 'Abonelik koşulları')],
      ],
    },
    deneme: {
      t: '7 günlük ücretsiz deneme', k: 'Paketler ve ödeme', i: 'gift',
      q: [
        ['Deneme nasıl başlar?', 'Hesabını açtığın an 7 gün boyunca Pro paketin özellikleri açılır (1 kişi). Kart bilgisi istenmez.', L('hesap.html?kayit', '7 gün ücretsiz dene')],
        ['Deneme bitince para çekilir mi?', 'Hayır, otomatik ücret alınmaz. Pro\'ya geçmezsen hesabın ücretsiz Standart pakete döner, kayıtların silinmez.'],
        ['Deneme sırasında ekibimi ekleyebilir miyim?', 'Hayır, deneme 1 kişiliktir. Pro\'ya geçince 3, Plus\'ta 5 kişi birlikte çalışır.'],
      ],
    },
    hesap: {
      t: 'Hesap ve giriş', k: 'Hesap ve giriş', i: 'user',
      q: [
        ['Onay maili gelmedi', 'Önce Gereksiz (Spam) ve Promosyonlar klasörüne bak. Birkaç dakika içinde gelmezse "Diğer: bize yaz" ile bildir, hemen bakalım.'],
        ['Şifremi unuttum', 'Hesap sayfasında "Şifremi unuttum"a bas ve e-posta adresini yaz. Gelen maildeki bağlantıyla yeni şifreni belirlersin.', L('hesap.html', 'Hesap sayfası')],
        ['Ekibimi nasıl eklerim?', 'Sien\'de Daha fazla → Kişiler bölümünden "Kişi ekle"ye bas. Pro\'da 3, Plus\'ta 5 kişi aynı dükkânda çalışır; kimin neyi göreceğini sen seçersin.'],
        ['Hesabımı silmek istiyorum', 'Veri silme sayfasındaki adımlarla talebini iletebilirsin. İstersen önce Ayarlar → Yedek bölümünden kayıtlarının yedeğini al.', L('veri-silme.html', 'Veri silme')],
      ],
    },
    instagram: {
      t: 'Instagram botu', k: 'Instagram botu', i: 'msg',
      q: [
        ['Bot için ne lazım?', 'Instagram hesabının İşletme ya da İçerik Üreticisi hesabı olması yeterli. Bağlantıyı kendi Instagram girişinle yaparsın, şifreni kimseye vermezsin.'],
        ['Bot yanlış cevap verirse?', 'Bot sadece senin yazdığın cevapları kullanır. Bilmediği soruda müşteriyi sana bırakır, sen uygulamadan cevaplarsın.'],
        ['Günde kaç mesaja cevap verir?', 'Pro\'da günde 15 mesaj ve 30 yorum cevabı. Plus\'ta adil kullanımla. Ücretsiz Standart pakette bot yok.'],
        ['Başka bir hesap bağlayabilir miyim?', 'Her pakete tek Instagram hesabı bağlanır. Hesabını değiştirmen gerekirse "Diğer: bize yaz" ile bildir.'],
      ],
    },
    pazar: {
      t: 'Trendyol ve pazar yerleri', k: 'Trendyol ve pazar yerleri', i: 'store',
      q: [
        ['Trendyol nasıl bağlanır?', 'Plus pakette Sien\'de Daha fazla → Pazar yerleri bölümüne gir, Trendyol satıcı bilgilerini yapıştır. Siparişler her 10 dakikada bir kendiliğinden gelir.'],
        ['Hepsiburada ve Shopier ne zaman?', 'Üzerinde çalışıyoruz; şu an "Yakında" durumunda. Hazır olduğunda Plus pakete eklenecek.'],
        ['Trendyol bilgilerim güvende mi?', 'Mağaza anahtarların şifrelenerek saklanır; uygulamada bile yalnızca son 4 hanesi görünür.'],
      ],
    },
    guven: {
      t: 'Güvenlik ve verilerim', k: 'Diğer', i: 'shield',
      q: [
        ['Verilerimi kim görüyor?', 'Şifreli bağlantıyla, güvenli sunucularda saklanır. Dükkânının verisini sadece sen ve eklediğin ekip görür.', L('kvkk.html', 'KVKK Aydınlatma Metni')],
        ['Siencan müşteri bilgilerimi yapay zekâya gönderiyor mu?', 'Hayır. Hesapları kendi kayıtlarından yapar; yapay zekâya sadece sayılar gider, müşteri adı ve mesajı gitmez.'],
        ['Verilerimi dışarı alabilir miyim?', 'Evet. Ayarlar → Yedek bölümünden bütün kayıtlarının yedeğini alırsın. Raporlar\'dan siparişleri Excel dosyası olarak kaydedersin.'],
      ],
    },
  };
  const DIGER = { t: 'Diğer / başka bir konu', i: 'pen' };

  const IC = {
    box: '<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><path d="M3.3 7 12 12l8.7-5M12 22V12"/>',
    tag: '<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
    gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    msg: '<path d="M21 12a8.5 8.5 0 0 1-12.4 7.5L3 21l1.6-5.2A8.5 8.5 0 1 1 21 12z"/>',
    store: '<path d="M3 9 4.5 4h15L21 9M3 9v11h18V9M3 9h18M9 20v-6h6v6"/>',
    shield: '<path d="M12 3 4 6v6c0 5 3.4 8.3 8 9 4.6-.7 8-4 8-9V6l-8-3z"/><path d="m9 12 2 2 4-4"/>',
    pen: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    home: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
    send: '<path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/>',
    ok: '<circle cx="12" cy="12" r="10"/><path d="m8 12 3 3 5-6"/>',
    back: '<path d="m15 18-6-6 6-6"/>',
    arrow: '<path d="M7 17 17 7M8 7h9v9"/>',
  };
  const svg = (n) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]}</svg>`;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fox = `<span class="sd-av"><img src="${ASSET}fox.webp" alt="" width="64" height="64"></span>`;

  // ---------------------------------------------------------------- iskelet
  const root = document.createElement('div');
  root.className = 'sd';
  root.id = 'sd';
  root.innerHTML = `
<button class="sd-fab" type="button" aria-expanded="false" aria-controls="sd-panel">${fox}<span class="sd-fl">Destek</span></button>
<section class="sd-panel" id="sd-panel" role="dialog" aria-labelledby="sd-title" hidden>
  <header class="sd-hd">${fox}<div class="sd-tt"><b id="sd-title">Siencan</b><small><i></i>Sien destek asistanı</small></div>
    <button class="sd-ic" type="button" data-a="home" aria-label="Başa dön" title="Başa dön">${svg('home')}</button>
    <button class="sd-ic" type="button" data-a="close" aria-label="Kapat" title="Kapat">${svg('x')}</button></header>
  <div class="sd-log" aria-live="polite"></div>
</section>`;
  document.body.appendChild(root);
  const fab = root.querySelector('.sd-fab');
  const panel = root.querySelector('.sd-panel');
  const log = root.querySelector('.sd-log');
  let started = false;
  let openedAt = 0;
  let busy = Promise.resolve();

  const scrollEnd = () => requestAnimationFrame(() => { log.scrollTop = log.scrollHeight; });
  const wait = (ms) => new Promise((r) => setTimeout(r, az ? 0 : ms));
  const clearOpts = () => log.querySelectorAll('.sd-opts,.sd-form').forEach((n) => n.remove());

  function link(l) {
    const href = /^(https?:|mailto:)/.test(l.href) ? l.href : base + l.href;
    return `<a class="sd-ln" href="${esc(href)}">${esc(l.label)}${svg('arrow')}</a>`;
  }
  function bot(text, l, cls = '') {
    busy = busy.then(async () => {
      const typing = document.createElement('div');
      typing.className = 'sd-row';
      typing.innerHTML = '<div class="sd-b sd-typing" aria-hidden="true"><i></i><i></i><i></i></div>';
      log.appendChild(typing);
      scrollEnd();
      await wait(Math.min(900, 350 + text.length * 4));
      typing.remove();
      const row = document.createElement('div');
      row.className = 'sd-row';
      row.innerHTML = `<div class="sd-b ${cls}">${esc(text).replace(/\n/g, '<br>')}${l ? link(l) : ''}</div>`;
      log.appendChild(row);
      scrollEnd();
    });
    return busy;
  }
  function me_(text) {
    const row = document.createElement('div');
    row.className = 'sd-row me';
    row.innerHTML = `<div class="sd-b">${esc(text)}</div>`;
    log.appendChild(row);
    scrollEnd();
  }
  function opts(list, grid = false) {
    busy = busy.then(() => {
      const box = document.createElement('div');
      box.className = `sd-opts${grid ? ' grid' : ''}`;
      list.forEach((o) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `sd-o${o.cls ? ` ${o.cls}` : ''}`;
        b.innerHTML = `${o.i ? svg(o.i) : ''}<span>${esc(o.label)}</span>`;
        b.addEventListener('click', () => { clearOpts(); if (o.say !== false) me_(o.label); o.fn(); });
        box.appendChild(b);
      });
      log.appendChild(box);
      scrollEnd();
    });
    return busy;
  }

  // ---------------------------------------------------------------- akış
  function anaMenu(first) {
    bot(first ? 'Merhaba, ben Siencan. Sien hakkında sana yardımcı olayım.' : 'Başka ne konuda yardım edebilirim?');
    if (first) bot('Ne hakkında destek almak istersin?');
    opts([
      ...Object.entries(KONU).map(([key, k]) => ({ label: k.t, i: k.i, fn: () => konu(key) })),
      { label: DIGER.t, i: DIGER.i, cls: 'alt', fn: () => form('Diğer') },
    ], true);
  }
  function konu(key) {
    const k = KONU[key];
    bot('Hangisini merak ediyorsun?');
    opts([
      ...k.q.map((q, n) => ({ label: q[0], fn: () => cevap(key, n) })),
      { label: 'Diğer: bize yaz', i: 'pen', cls: 'alt', fn: () => form(k.k) },
      { label: 'Ana menü', i: 'back', cls: 'ghost', say: false, fn: () => anaMenu(false) },
    ]);
  }
  function cevap(key, n) {
    const [, text, l] = KONU[key].q[n];
    bot(text, l);
    const kalan = KONU[key].q.length > 1;
    opts([
      ...(kalan ? [{ label: 'Bu konuda başka soru', fn: () => konu(key) }] : []),
      { label: 'Diğer: bize yaz', i: 'pen', cls: 'alt', fn: () => form(KONU[key].k) },
      { label: 'Ana menü', i: 'back', cls: 'ghost', say: false, fn: () => anaMenu(false) },
    ]);
  }
  function form(konuAdi) {
    bot('Yaz, sana e-postayla dönelim. Konuyu seç ve mesajını yaz.');
    busy = busy.then(() => {
      const f = document.createElement('form');
      f.className = 'sd-form';
      f.noValidate = true;
      f.innerHTML = `
<label><span>Konu</span><select name="konu">${KONULAR.map((k) => `<option${k === konuAdi ? ' selected' : ''}>${esc(k)}</option>`).join('')}</select></label>
<label><span>Adın <em>(isteğe bağlı)</em></span><input name="ad" autocomplete="name" maxlength="80"></label>
<label><span>E-posta adresin</span><input name="eposta" type="email" inputmode="email" autocomplete="email" maxlength="254" required></label>
<label><span>Mesajın</span><textarea name="mesaj" rows="4" maxlength="2000" required placeholder="Ne konuda yardım istediğini kısaca anlat"></textarea><span class="sd-cnt">0 / 2000</span></label>
<input class="sd-hp" name="web" tabindex="-1" autocomplete="off" aria-hidden="true">
<p class="sd-kv">Bilgilerin yalnızca sana dönüş yapmak için kullanılır. <a href="${base}kvkk.html">Aydınlatma metni</a></p>
<p class="sd-err" role="alert"></p>
<div class="sd-fb"><button class="sd-send" type="submit">${svg('send')}<span>Gönder</span></button><button class="sd-o ghost" type="button" data-back>${svg('back')}<span>Vazgeç</span></button></div>`;
      const ta = f.mesaj;
      ta.addEventListener('input', () => { f.querySelector('.sd-cnt').textContent = `${ta.value.length} / 2000`; });
      f.querySelector('[data-back]').addEventListener('click', () => { f.remove(); anaMenu(false); });
      f.addEventListener('submit', (e) => { e.preventDefault(); gonder(f); });
      log.appendChild(f);
      scrollEnd();
      setTimeout(() => f.eposta.focus({ preventScroll: true }), 60);
    });
  }
  async function gonder(f) {
    const err = f.querySelector('.sd-err');
    const btn = f.querySelector('.sd-send');
    const veri = {
      konu: f.konu.value, ad: f.ad.value.trim(), eposta: f.eposta.value.trim(), mesaj: f.mesaj.value.trim(),
      web: f.web.value, sure: Date.now() - openedAt, sayfa: location.pathname + location.hash,
    };
    err.textContent = '';
    if (!/^[^@\s<>"]+@[^@\s<>"]+\.[^@\s<>"]+$/.test(veri.eposta)) { err.textContent = 'Sana dönebilmemiz için geçerli bir e-posta adresi yaz.'; f.eposta.focus(); return; }
    if (veri.mesaj.length < 10) { err.textContent = 'Mesajın çok kısa. Biraz daha ayrıntı yazar mısın?'; f.mesaj.focus(); return; }
    btn.disabled = true;
    btn.querySelector('span').textContent = 'Gönderiliyor…';
    try {
      if (CANLI) {
        const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(veri) });
        const j = await r.json().catch(() => ({}));
        if (!r.ok || !j.ok) throw new Error(j.error || 'Şu an gönderilemedi. Lütfen biraz sonra tekrar dene.');
      } else {
        await wait(700); // önizleme: gerçek gönderim yapılmaz
      }
      f.remove();
      me_('Mesajımı gönder');
      bot('Talebiniz alınmıştır, en kısa sürede size dönüş yapılacaktır.', null, 'ok');
      opts([
        { label: 'Ana menü', i: 'back', cls: 'ghost', say: false, fn: () => anaMenu(false) },
        { label: 'Kapat', i: 'x', cls: 'ghost', say: false, fn: () => setOpen(false) },
      ]);
    } catch (e) {
      err.textContent = e instanceof TypeError ? 'Bağlantı kurulamadı. İnternetini kontrol edip tekrar dene.' : e.message;
      btn.disabled = false;
      btn.querySelector('span').textContent = 'Gönder';
    }
  }

  // ---------------------------------------------------------------- aç / kapat
  const mobil = matchMedia('(max-width: 600px)');
  function setOpen(open) {
    panel.hidden = !open;
    root.classList.toggle('open', open);
    fab.setAttribute('aria-expanded', String(open));
    document.documentElement.classList.toggle('sd-kilit', open && mobil.matches);
    if (open) {
      if (!openedAt) openedAt = Date.now();
      if (!started) { started = true; anaMenu(true); }
      setTimeout(() => (panel.querySelector('.sd-o') || panel.querySelector('[data-a="close"]')).focus({ preventScroll: true }), az ? 0 : 950);
    } else {
      fab.focus({ preventScroll: true });
    }
  }
  fab.addEventListener('click', () => setOpen(panel.hidden));
  panel.addEventListener('click', (e) => {
    const a = e.target.closest('[data-a]');
    if (a && a.dataset.a === 'close') setOpen(false);
    if (a && a.dataset.a === 'home') { busy = busy.then(() => { log.innerHTML = ''; }); anaMenu(true); }
    if (e.target.closest('.sd-ln') && mobil.matches) setOpen(false);
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) setOpen(false); });
  document.addEventListener('click', (e) => { if (!panel.hidden && !mobil.matches && e.target.isConnected && !root.contains(e.target)) setOpen(false); });

  // Telefonda ana sayfanın ilk ekranında düğme gizli (fiyat satırını örtmesin); biraz kaydırınca görünür
  if (document.querySelector('.ahero')) {
    const yer = () => root.classList.toggle('uzak', mobil.matches && scrollY < 360 && panel.hidden);
    addEventListener('scroll', yer, { passive: true });
    mobil.addEventListener('change', yer);
    yer();
  }
  if (location.hash === '#destek') setOpen(true);
})();
