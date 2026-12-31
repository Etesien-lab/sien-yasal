// Dışarıdan gelen metin (dükkan adı, e-posta, mesaj) her zaman textContent ile konur, HTML olarak işlenmez.
(function () {
  var URL_ = 'https://wcaacqodhsfquhnuhcri.supabase.co';
  var sb = window.supabase.createClient(URL_, 'sb_publishable_81piX4cJAU9vbNQrsbDdQw_PU5TF683',
    { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } });
  var PLAN = { standart: 'Standart', deneme: 'Deneme', pro: 'Pro', plus: 'Plus', sahip: 'Sahip' };
  var FIYAT = { pro: 499, plus: 849 }; // tutar kutusunu doldurur; paket fiyatı değişirse burası da değişir (build3.py denetler)
  var ADAY = { yeni: 'Yeni', yazildi: 'Yazıldı', deniyor: 'Deniyor', musteri: 'Müşteri oldu', olmadi: 'Olmadı' };
  var SAYFA = { '/': 'Ana sayfa', '/hesap': 'Hesap', '/sorular': 'Sorular', '/sien-nedir': 'Sien nedir', '/rehber/': 'Rehber', '/siparisler/': 'Siparişler',
    '/siencan/': 'Siencan', '/instagram/': 'Instagram botu', '/etiket/': 'Etiket ve barkod', '/stok/': 'Stok ve malzeme', '/kazanc/': 'Kazanç ve rapor',
    '/pazar-yerleri/': 'Pazar yerleri', '/ekip/': 'Ekip', '/qr-menu/': 'QR menü', '/kar-hesaplama/': 'Kâr hesaplama', '/gizlilik': 'Gizlilik', '/kvkk': 'KVKK', '/kullanim': 'Sözleşme', '/abonelik': 'Abonelik', '/veri-silme': 'Veri silme' };
  var FONK = [['destek', 'Destek kutusu'], ['uyeler', 'Üye ekleme ve silme'], ['ekip', 'Ekip (dükkan çalışanları)'], ['cirakcan-ai', 'Siencan yapay zeka'],
    ['mail', 'Müşteriye e-posta'], ['instagram', 'Instagram botu'], ['pazaryeri', 'Trendyol']];
  var IKON = {
    ozet: 'M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z',
    uyeler: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.3a3.5 3.5 0 0 1 0 6.4M18 14.2a6.5 6.5 0 0 1 3.5 5.8',
    adaylar: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
    menuler: 'M5 4h10l4 4v12H5zM9 10h6M9 13.5h6M9 17h3',
    destek: 'M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-8l-5 4v-4H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z',
    gelir: 'M3 7h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 7a2 2 0 0 1 2-2h11v2M16.5 13.5h.5',
    ziyaret: 'M5 20v-9M11 20V4M17 20v-6M3 20h18',
    sistem: 'M4 4h16v6H4zM4 14h16v6H4zM8 7h.5M8 17h.5',
    daha: 'M5 12h.5M12 12h.5M19 12h.5', yenile: 'M20 11a8 8 0 1 0-2.3 6.3M20 4v7h-7', cikis: 'M14 4h5a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-5M10 8l-4 4 4 4M6 12h9',
    kapat: 'M6 6l12 12M18 6L6 18', ileri: 'M9 6l6 6-6 6', arti: 'M12 5v14M5 12h14', kopya: 'M9 9h10v11H9zM5 15V4h10', tamam: 'M5 12.5l4.5 4.5L19 7.5',
    saat: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2', posta: 'M3 6h18v12H3zM3 7l9 7 9-7', durdur: 'M8 5v14M16 5v14', sil: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',
    anahtar: 'M15 14a5 5 0 1 0-4.6-3L3 18.5V21h3v-2h2v-2h2l1.4-1.4A5 5 0 0 0 15 14zM16 8h.5', indir: 'M12 4v11M7 11l5 5 5-5M5 20h14', dis: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6'
  };
  var GUN = 86400000, TZ = 'Europe/Istanbul';
  var data = null, page = 'ozet', ui = { filter: 'hepsi', query: '', shown: 25, lead: 'acik', reply: 'bekleyen', range: 30, month: '', logs: 25 };
  var visits = {}, health = null, sheet = null;

  // ---------------------------------------------------------------- yardımcılar
  function add(e, kids) { kids.flat(3).forEach(function (c) { if (c || c === 0) e.append(c); }); return e; }
  function el(tag, props) {
    var e = document.createElement(tag);
    Object.keys(props || {}).forEach(function (k) {
      if (k === 'class') e.className = props[k];
      else if (k === 'text') e.textContent = props[k];
      else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), props[k]);
      else if (props[k] !== false && props[k] != null) e.setAttribute(k, props[k] === true ? '' : props[k]);
    });
    return add(e, Array.prototype.slice.call(arguments, 2));
  }
  function icon(n) {
    var ns = 'http://www.w3.org/2000/svg', s = document.createElementNS(ns, 'svg'), p = document.createElementNS(ns, 'path');
    s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'i'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', IKON[n]); s.append(p); return s;
  }
  function btn(text, onclick, cls, ic, label) { return el('button', { type: 'button', class: cls || 'b', onclick: onclick, 'aria-label': label }, ic && icon(ic), text); }
  function num(n) { return Number(n).toLocaleString('tr-TR'); }
  function tl(n) { return '₺' + num(n); }
  // Kendi e-postandan yazma: telefonda posta uygulaması, bilgisayarda Gmail'in yazma penceresi açılır.
  function mailLink(cls, text, to, subject) {
    var tel = /Android|iPhone|iPad/.test(navigator.userAgent), a = encodeURIComponent(to), k = encodeURIComponent(subject || '');
    return el('a', { class: cls, text: text, target: tel ? null : '_blank', rel: 'noopener noreferrer',
      href: tel ? 'mailto:' + a.replace('%40', '@') + (k && '?subject=' + k) : 'https://mail.google.com/mail/?view=cm&fs=1&to=' + a + (k && '&su=' + k) });
  }
  function failText(e, other) { return e.code === 'P0001' ? e.message + '.' : /PGRST202/.test(e.code || '') ? "Bunun için panelin ikinci dosyası Supabase'te çalıştırılmalı." : other; }
  var NET = ' İnternetini kontrol edip tekrar dene.';
  function day(v, year) { return new Date(v).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', year: year ? 'numeric' : undefined, timeZone: TZ }); }
  function iso(v) { return new Date(v).toLocaleDateString('en-CA', { timeZone: TZ }); }
  function dayNo(v) { return Math.floor(Date.parse(iso(v)) / GUN); }
  // Bugüne göre takvim günü farkı: 0 bugün, 1 yarın, -1 dün
  function diff(v) { return dayNo(v) - dayNo(data.now); }
  function when(n) { return n === 0 ? 'bugün' : n === 1 ? 'yarın' : n === -1 ? 'dün' : n > 0 ? n + ' gün sonra' : -n + ' gün önce'; }
  function monthName(m, long) { return new Date(m + '-15T12:00:00Z').toLocaleDateString('tr-TR', { month: long ? 'long' : 'short', year: long ? 'numeric' : undefined, timeZone: TZ }); }
  function name(s) { return s.name || 'Adsız dükkan'; }
  function sum(list, f) { return list.reduce(function (a, x) { return a + Number(f(x)); }, 0); }
  function toast(t) { document.querySelectorAll('.toast').forEach(function (x) { x.remove(); }); var e = el('div', { class: 'toast', role: 'status', text: t }); e.popover = 'manual'; document.body.append(e); if (e.showPopover) e.showPopover(); /* açık pencerenin üstünde */ setTimeout(function () { e.remove(); }, 5000); }
  async function copy(text, done) { try { await navigator.clipboard.writeText(text); toast(done); return ''; } catch (e) { return 'Kopyalanamadı. Yazıya basılı tutup kendin kopyala.'; } }
  // Sunucu fonksiyonu; hata varsa anlaşılır cümle döner.
  async function invoke(fn, body, missing) {
    var r = await sb.functions.invoke(fn, { body: body });
    if (!r.error) return { data: r.data };
    var j = r.error.context && r.error.context.json ? await r.error.context.json().catch(function () { return null; }) : null;
    return { error: (j && j.error) || missing };
  }

  var root = el('div', { class: 'ic' });
  document.body.replaceChildren(root);
  document.title = 'Sien';

  // ---------------------------------------------------------------- giriş
  function mid() { root.className = 'ic mid'; root.replaceChildren(add(el('main', { class: 'ic-mid' }, el('img', { src: '/a/sien-logo-yatay.svg', alt: 'Sien', width: 124, height: 28 })), Array.prototype.slice.call(arguments))); }
  async function exit() { await sb.auth.signOut({ scope: 'local' }); data = null; visits = {}; health = null; login(); }
  function note(text, retry) { mid(el('p', { text: text, role: 'alert' }), retry && btn('Tekrar dene', load, 'b hot'), btn('Çıkış yap', exit)); }
  function login() {
    var msg = el('p', { class: 'ic-err', role: 'alert', hidden: true });
    var ok = el('button', { class: 'b hot', type: 'submit', text: 'Giriş yap' });
    var form = el('form', { class: 'ic-login', onsubmit: async function (e) {
      e.preventDefault(); ok.disabled = true; msg.hidden = true;
      var r = await sb.auth.signInWithPassword({ email: form.eposta.value.trim().toLowerCase(), password: form.sifre.value });
      ok.disabled = false;
      if (!r.error) return load();
      var m = String(r.error.message || '');
      msg.textContent = /invalid login/i.test(m) ? 'E-posta ya da şifre hatalı.' : /rate|too many/i.test(m) ? 'Çok fazla deneme yapıldı. Birkaç dakika sonra tekrar dene.' : 'Giriş yapılamadı.' + NET;
      msg.hidden = false;
    } },
      el('label', {}, 'E-posta', el('input', { name: 'eposta', type: 'email', autocomplete: 'username', required: true })),
      el('label', {}, 'Şifre', el('input', { name: 'sifre', type: 'password', autocomplete: 'current-password', required: true })),
      msg, ok);
    mid(form);
  }

  async function load() {
    root.setAttribute('aria-busy', 'true');
    var both = await Promise.all([sb.rpc('admin_panel'), sb.rpc('admin_menus')]), r = both[0];
    root.removeAttribute('aria-busy');
    if (r.error) {
      var m = (r.error.code || '') + ' ' + (r.error.message || '');
      if (/42501|JWT|PGRST30/i.test(m)) return note('Bu hesapla açılamıyor. Çıkış yapıp doğru hesapla gir.');
      if (/PGRST202/.test(m)) return note('Veritabanı dosyası henüz çalıştırılmamış.');
      return note('Bilgiler alınamadı. İnternetini kontrol et.', true);
    }
    data = r.data; data.menus = both[1].error ? null : both[1].data; visits = {}; // null: menünün veritabanı dosyası henüz yok
    draw();
  }

  // ---------------------------------------------------------------- çerçeve
  var SAYFALAR = { ozet: ['Özet', ozet], uyeler: ['Üyeler', uyeler], adaylar: ['Adaylar', adaylar], menuler: ['Menüler', menuler], destek: ['Destek', destek], gelir: ['Gelir', gelir], ziyaret: ['Ziyaretçiler', ziyaret], sistem: ['Sistem', sistem] };
  function waiting() { return data.support.filter(function (t) { return !t.done; }); }
  function due() { return (data.leads || []).filter(function (a) { return a.next_at && a.status !== 'olmadi' && a.status !== 'musteri' && diff(a.next_at + 'T12:00:00Z') <= 0; }); }
  function flagged() { return data.menus ? data.menus.menus.filter(function (m) { return m.waiting || m.reports.length; }) : []; }
  function badge(k) { return k === 'destek' ? waiting().length : k === 'adaylar' ? due().length : k === 'menuler' ? flagged().length : 0; }
  function go(k) { if (location.hash === '#' + k) return draw(); location.hash = k; }
  window.addEventListener('hashchange', function () { if (data) { draw(); scrollTo(0, 0); } });
  function navItem(k, text) {
    var n = badge(k);
    return el('a', { href: '#' + k, 'aria-current': page === k ? 'page' : null }, icon(k), el('span', { text: text || SAYFALAR[k][0] }), n > 0 && el('em', { text: n, 'aria-label': n + ' bekleyen' }));
  }
  function draw() {
    var k = location.hash.slice(1); page = SAYFALAR[k] ? k : 'ozet';
    var alt = ['ozet', 'uyeler', 'adaylar', 'destek'], other = alt.indexOf(page) < 0;
    root.className = 'ic';
    root.replaceChildren(
      el('aside', { class: 'side' }, el('img', { src: '/a/sien-logo-yatay-beyaz.svg', alt: 'Sien', width: 112, height: 25 }),
        el('nav', { 'aria-label': 'Bölümler' }, Object.keys(SAYFALAR).map(function (x) { return navItem(x); })),
        el('div', { class: 'side-b' }, btn('Yenile', load, 'sb', 'yenile'), btn('Çıkış yap', exit, 'sb', 'cikis'))),
      el('header', { class: 'mtop' }, el('img', { src: '/a/sien-logo-yatay.svg', alt: 'Sien', width: 98, height: 22 }), btn(null, load, 'ib', 'yenile', 'Yenile')),
      el('main', {}, data.v !== 2 && el('p', { class: 'warn', text: "Yeni özelliklerin çalışması için panelin ikinci dosyası Supabase'te çalıştırılmalı." }), SAYFALAR[page][1]()),
      el('nav', { class: 'tabs', 'aria-label': 'Bölümler' }, alt.map(function (x) { return navItem(x); }),
        el('button', { type: 'button', 'aria-current': other ? 'page' : null, onclick: moreBox }, icon('daha'), el('span', { text: 'Daha Fazla' }))));
    if (sheet) sheet();
  }
  function moreBox() {
    var d = el('dialog', { class: 'more', 'aria-label': 'Daha fazla', onclose: function () { d.remove(); }, onclick: function () { d.close(); } },
      el('div', {}, ['menuler', 'gelir', 'ziyaret', 'sistem'].map(function (k) { return navItem(k); }), btn('Çıkış yap', exit, 'sb', 'cikis')));
    document.body.append(d); d.showModal();
  }
  function head(title, sub, action) { return el('div', { class: 'ph' }, el('div', {}, el('h1', { text: title }), sub && el('p', { text: sub })), action); }
  function card(title, sub) {
    return add(el('section', { class: 'card' }, title && el('div', { class: 'ch' }, el('h2', { text: title }), sub && (typeof sub === 'string' ? el('p', { text: sub }) : sub))), Array.prototype.slice.call(arguments, 2));
  }
  function empty(text) { return el('p', { class: 'empty', text: text }); }
  function pill(k, text) { return el('span', { class: 'pl ' + k, text: text }); }
  // Rakam şeridi: [etiket, değer, alt yazı, yüzde değişim]
  function strip(items) {
    return el('dl', { class: 'strip' }, items.map(function (x) {
      return el('div', {}, el('dt', { text: x[0] }), el('dd', { text: x[1] }), el('p', {}, x[3] != null && el('b', { class: x[3] < 0 ? 'dn' : 'up', text: (x[3] < 0 ? '▼ %' : '▲ %') + num(Math.abs(x[3])) }), x[2]));
    }));
  }
  function change(now, before) { return Number(before) > 0 ? Math.round((now - before) / before * 100) : null; }
  function seg(label, items, get, set) {
    var g = el('div', { class: 'seg', role: 'group', 'aria-label': label }, items.map(function (i) { return el('button', { type: 'button', 'data-v': i[0], text: i[1], onclick: function () { set(i[0]); g.sync(); } }); }));
    g.sync = function () { g.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.v === String(get()))); }); };
    g.sync(); return g;
  }

  // ---------------------------------------------------------------- özet
  function ozet() {
    var s = data.shops, d = data.days, c = function (p) { return s.filter(function (x) { return x.plan === p; }).length; };
    var soon = s.filter(function (x) { return x.plan === 'deneme' && x.trial_ends && diff(x.trial_ends) <= 2; }).length, jobs = todo();
    return [head('Özet', new Date(data.now).toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: TZ }), btn('Üye ekle', function () { memberBox(); }, 'b hot', 'arti')),
      strip([['Bu ay gelen para', tl(data.income), 'Geçen ay ' + tl(data.income_last)],
        ['Ücretli dükkan', num(c('pro') + c('plus')), num(c('pro')) + ' Pro, ' + num(c('plus')) + ' Plus'],
        ['Denemede', num(c('deneme')), soon ? soon + ' tanesi 2 gün içinde bitiyor' : 'Yakında biten yok'],
        ['Bugünkü ziyaret', num(d[29].visits), 'Dün ' + num(d[28].visits)]]),
      el('div', { class: 'cols' },
        card('Bugün Yapılacaklar', jobs.length ? jobs.length + ' iş' : null, jobs.length ? el('ul', { class: 'jobs' }, jobs.slice(0, 12).map(function (j) {
          return el('li', { class: j.hot ? 'hot' : null }, icon(j.icon), el('div', {}, el('b', { text: j.title }), el('p', { text: j.sub })), j.act);
        })) : empty('Bekleyen iş yok.')),
        el('div', { class: 'stack' }, card('Son 30 Gün', el('a', { href: '#ziyaret', text: 'Ayrıntı' }), bars(d.map(function (x) { return { n: x.visits, a: num(x.visits) + ' ziyaret', b: day(x.day + 'T12:00:00Z'), l: day(x.day + 'T12:00:00Z') }; }), 'Son 30 günün günlük ziyaret grafiği', 110),
          funnel(sum(d, function (x) { return x.visits; }), data.joined, data.bought)), card('Son İşlemler', null, recent()))),
      card('Son Üyeler', el('a', { href: '#uyeler', text: 'Hepsi' }), memberList(s.slice(0, 5)))];
  }
  var ISLEM = { menu_onay: 'Menüsü onaylandı', menu_ret: 'Menüsü geri çevrildi', menu_kapandi: 'Menüsü kapatıldı', menu_acildi: 'Menüsü açıldı', eklendi: 'Üye eklendi', durduruldu: 'Girişi durduruldu', acildi: 'Yeniden açıldı', silindi: 'Üye silindi' };
  function recent() {
    var list = data.log.map(function (l) { return { at: l.at, who: l.name || l.email || 'Silinen hesap', what: l.undone ? 'İşlem geri alındı' : PLAN[l.new_plan] + (FIYAT[l.new_plan] ? ' açıldı, ' + tl(l.amount) : l.new_plan === 'deneme' ? ' 7 gün uzadı' : ' pakete döndü') }; })
      .concat((data.moves || []).map(function (m) { return { at: m.at, who: m.name || m.email || 'Silinen hesap', what: ISLEM[m.kind] }; }))
      .sort(function (a, b) { return Date.parse(b.at) - Date.parse(a.at); }).slice(0, 5);
    return list.length ? el('ul', { class: 'pl0' }, list.map(function (x) { return el('li', {}, el('span', {}, el('b', { text: x.who }), ' ' + x.what), el('small', { text: when(diff(x.at)) })); })) : empty('Henüz işlem yok.');
  }
  function funnel(v, j, b) {
    return el('dl', { class: 'fun' }, [['Ziyaret', v], ['Yeni üye', j], ['Paket alan', b]].map(function (x) { return el('div', {}, el('dt', { text: x[0] }), el('dd', { text: num(x[1]) })); }));
  }
  function todo() {
    var out = [];
    waiting().forEach(function (t) { out.push({ o: 0, hot: true, icon: 'destek', title: (t.name || t.email) + ' cevap bekliyor', sub: t.subject + ' · ' + when(diff(t.at)), act: btn('Cevap yaz', function () { replyBox(t); }) }); });
    data.shops.forEach(function (s) {
      var see = btn('Aç', function () { memberSheet(s.id); }, 'b', null, name(s) + ' ayrıntısını aç'), end = s.trial_ends || s.paid_until, n = end ? diff(end) : null;
      if (s.frozen || s.plan === 'sahip') return;
      if (s.paid_until && n <= 5 && n >= -14) out.push({ o: 1 + n / 100, hot: n <= 0, icon: 'gelir', title: name(s) + ': ' + state(s).toLocaleLowerCase('tr').replace(/^(pro|plus)/, function (m) { return m[0].toUpperCase() + m.slice(1); }), sub: s.email, act: see });
      else if (s.raw_plan === 'deneme' && end && n <= 2 && n >= -7) out.push({ o: 2 + n / 100, icon: 'saat', title: name(s) + ': ' + state(s).toLocaleLowerCase('tr'), sub: s.email, act: see });
      else if (!s.confirmed && diff(s.created_at) <= 0 && diff(s.created_at) >= -7) out.push({ o: 4, icon: 'posta', title: name(s) + ' e-postasını onaylamadı', sub: s.email + ' · ' + when(diff(s.created_at)) + ' üye oldu', act: see });
    });
    flagged().forEach(function (m) { out.push({ o: .5, hot: true, icon: 'menuler', title: m.name + (m.waiting ? ' menüsü onay bekliyor' : ' menüsü bildirildi'), sub: m.waiting ? '' : reasons(m), act: m.waiting ? btn('Bak', function () { menuView(m); }) : el('a', { class: 'b', href: '#menuler', text: 'Bak' }) }); });
    due().forEach(function (a) { out.push({ o: 3, icon: 'adaylar', title: a.name + ' ile konuşma günü', sub: [ADAY[a.status], a.note].filter(Boolean).join(' · '), act: btn('Aç', function () { leadBox(a); }, 'b', null, a.name + ' adayını aç') }); });
    return out.sort(function (a, b) { return a.o - b.o; });
  }

  // ---------------------------------------------------------------- üyeler
  // Paketin durumu tek cümle
  function state(s) {
    if (s.raw_plan === 'deneme' && s.trial_ends) { var t = diff(s.trial_ends); return s.plan === 'deneme' ? 'Denemesi ' + when(t) + ' bitiyor' : 'Denemesi ' + when(t) + ' bitti'; }
    if (s.paid_until) { var p = diff(s.paid_until); return s.plan === 'standart' ? PLAN[s.raw_plan] + ' paketi ' + when(p) + ' bitti' : (p <= 5 ? PLAN[s.plan] + ' paketi ' + when(p) + ' bitiyor' : 'Bitiş: ' + day(s.paid_until, true)); }
    if (s.plan === 'pro' || s.plan === 'plus') return 'Bitiş tarihi yok';
    return s.plan === 'sahip' ? 'Süresiz' : 'Ücretsiz paket';
  }
  function seen(s) { return !s.confirmed ? 'E-postası onaysız' : s.last_seen ? when(diff(s.last_seen)) : 'hiç girmedi'; }
  function planPill(s) { return s.frozen ? pill('dur', 'Durduruldu') : pill(s.plan, PLAN[s.plan] || s.plan); }
  function memberList(list) {
    return el('div', { class: 'tb' }, el('div', { class: 'tr th', 'aria-hidden': 'true' }, ['Dükkan', 'Paket', 'Durum', 'Son giriş', 'Ödediği'].map(function (x) { return el('span', { text: x }); })),
      list.map(function (s) {
        return el('button', { type: 'button', class: 'tr', onclick: function () { memberSheet(s.id); } },
          el('span', { class: 'who' }, el('b', { text: name(s) }), el('small', { text: s.email })),
          el('span', { class: 'c2' }, planPill(s)), el('span', { class: 'c3', text: state(s) }),
          el('span', { class: 'c4', text: seen(s) }), el('span', { class: 'c5', text: s.paid == null ? '' : Number(s.paid) ? tl(s.paid) : '–' }));
      }));
  }
  function uyeler() {
    var box = el('div', {}), more = btn('Daha fazla göster', function () { ui.shown += 50; fill(); }), none = empty('Bu aramaya uyan üye yok.');
    var F = { hepsi: 'Hepsi', deneme: 'Denemede', ucretli: 'Ücretli', standart: 'Standart', durdu: 'Durdurulan' };
    var match = function (s, f) { return f === 'hepsi' || (f === 'durdu' ? s.frozen : f === 'ucretli' ? s.plan === 'pro' || s.plan === 'plus' : s.plan === f); };
    var keys = Object.keys(F).filter(function (f) { return f !== 'durdu' || data.shops.some(function (s) { return s.frozen; }); });
    if (keys.indexOf(ui.filter) < 0) ui.filter = 'hepsi';
    var chips = seg('Pakete göre süz', keys.map(function (f) { return [f, F[f] + ' ' + num(data.shops.filter(function (s) { return match(s, f); }).length)]; }), function () { return ui.filter; }, function (v) { ui.filter = v; ui.shown = 25; fill(); });
    var search = el('input', { type: 'search', placeholder: 'Dükkan ya da e-posta ara', 'aria-label': 'Üye ara', value: ui.query, oninput: function () { ui.query = search.value; ui.shown = 25; fill(); } });
    function fill() {
      var q = ui.query.trim().toLocaleLowerCase('tr');
      var hits = data.shops.filter(function (s) { return match(s, ui.filter) && (!q || (name(s) + ' ' + s.email).toLocaleLowerCase('tr').includes(q)); });
      box.replaceChildren(memberList(hits.slice(0, ui.shown))); box.hidden = !hits.length; none.hidden = hits.length > 0; more.hidden = hits.length <= ui.shown;
    }
    fill();
    return [head('Üyeler', num(data.total) + ' dükkan' + (data.total > data.shops.length ? ', en yeni ' + num(data.shops.length) + ' tanesi listede' : ''), btn('Üye ekle', function () { memberBox(); }, 'b hot', 'arti')),
      el('div', { class: 'bar' }, search, chips), card(null, null, box, none, more)];
  }
  // Üyenin ayrıntısı: sağdan açılan bölme (telefonda alttan). Her yenilemede içeriği tazelenir.
  function memberSheet(id) {
    var inner = el('div', { class: 'in' });
    var d = el('dialog', { class: 'draw', 'aria-label': 'Üye ayrıntısı', onclose: function () { d.remove(); sheet = null; }, onclick: function (e) { if (e.target === d) d.close(); } }, inner);
    function line(k, v) { return v && el('div', {}, el('dt', { text: k }), el('dd', {}, v)); }
    function act(ic, title, sub, run, cls) { return el('button', { type: 'button', class: 'act ' + (cls || ''), onclick: run }, icon(ic), el('span', {}, el('b', { text: title }), sub && el('small', { text: sub })), icon('ileri')); }
    function render() {
      var s = data.shops.find(function (x) { return x.id === id; });
      if (!s) return d.close();
      var logs = data.log.filter(function (l) { return l.shop ? l.shop === id : l.email === s.email; }), msgs = data.support.filter(function (t) { return t.email.toLowerCase() === s.email.toLowerCase(); }), own = s.plan === 'sahip';
      inner.replaceChildren(); add(inner, [
        el('div', { class: 'dh' }, el('div', {}, el('h2', { text: name(s) }), planPill(s)), btn(null, function () { d.close(); }, 'ib', 'kapat', 'Kapat')),
        s.frozen && el('p', { class: 'warn', text: 'Bu dükkan durduruldu, kimse giremiyor. Kayıtları duruyor.' }),
        el('div', { class: 'mailrow' }, el('span', { text: s.email }), btn(null, async function () { var hata = await copy(s.email, 'E-posta kopyalandı.'); if (hata) toast(hata); }, 'ib', 'kopya', 'E-postayı kopyala')),
        el('div', { class: 'ra' }, !own && btn('Paketi değiştir', function () { planBox(s); }, 'b hot'), mailLink('b', 'E-posta yaz', s.email), btn('Not yaz', function () { noteBox(s); })),
        s.note && el('p', { class: 'nt', text: s.note }),
        el('dl', { class: 'inf' }, line('Durum', state(s)), line('Son giriş', seen(s)), line('Üyelik', day(s.created_at, true)), line('Toplam ödediği', s.paid == null ? null : tl(s.paid)), line('Kişi', num(s.people))),
        s.team && s.team.length > 0 && el('div', { class: 'ds' }, el('h3', { text: 'Ekip' }), el('ul', { class: 'pl0' }, s.team.map(function (m) { return el('li', {}, el('span', { text: m.email || 'E-posta yok' }), el('small', { text: m.role === 'yonetici' ? 'Yönetici' : 'Çalışan' })); }))),
        logs.length > 0 && el('div', { class: 'ds' }, el('h3', { text: 'Paket Geçmişi' }), logList(logs.slice(0, 10), true)),
        msgs.length > 0 && el('div', { class: 'ds' }, el('h3', { text: 'Destek Mesajları' }), el('ul', { class: 'pl0' }, msgs.slice(0, 5).map(function (t) { return el('li', {}, el('span', { text: t.subject + ': ' + t.message }), el('small', { text: t.done ? 'Cevaplandı' : 'Bekliyor' })); }))),
        !own && el('div', { class: 'ds' }, el('h3', { text: 'Hesap' }), el('div', { class: 'acts' },
          act('anahtar', 'Şifre yenileme postası gönder', '', function () { resetBox(s); }),
          !s.confirmed && act('tamam', 'E-postasını onayla', '', function () { confirmBox(s); }),
          act(s.frozen ? 'tamam' : 'durdur', s.frozen ? 'Yeniden aç' : 'Girişini durdur', '', function () { freezeBox(s); }),
          act('sil', 'Üyeyi sil', '', function () { deleteBox(s); }, 'red')))]);
    }
    render(); if (!inner.childNodes.length) return;
    sheet = render; document.body.append(d); d.showModal();
  }

  // ---------------------------------------------------------------- adaylar
  function contact(c) {
    if (!c) return null;
    var h = c.trim(), tel = h.replace(/[\s()+-]/g, '');
    if (/^@[\w.]{1,30}$/.test(h)) return el('a', { href: 'https://www.instagram.com/' + h.slice(1) + '/', target: '_blank', rel: 'noopener noreferrer', text: h });
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(h)) return mailLink(null, h, h);
    if (/^(90|0)?5\d{9}$/.test(tel)) return el('a', { href: 'https://wa.me/90' + tel.slice(-10), target: '_blank', rel: 'noopener noreferrer', text: h });
    return el('span', { text: h });
  }
  function adaylar() {
    var all = data.leads || [], F = [['acik', 'Takipte'], ['musteri', ADAY.musteri], ['olmadi', ADAY.olmadi]];
    var is = function (a, f) { return f === 'acik' ? a.status !== 'musteri' && a.status !== 'olmadi' : a.status === f; };
    var list = all.filter(function (a) { return is(a, ui.lead); }).sort(function (a, b) { return (a.next_at || '9') < (b.next_at || '9') ? -1 : (a.next_at || '9') > (b.next_at || '9') ? 1 : b.id - a.id; });
    return [head('Adaylar', '', btn('Aday ekle', function () { leadBox(); }, 'b hot', 'arti')),
      el('div', { class: 'bar' }, seg('Duruma göre süz', F.map(function (f) { return [f[0], f[1] + ' ' + num(all.filter(function (a) { return is(a, f[0]); }).length)]; }), function () { return ui.lead; }, function (v) { ui.lead = v; draw(); })),
      card(null, null, list.length ? el('ul', { class: 'leads' }, list.map(function (a) {
        var n = a.next_at ? diff(a.next_at + 'T12:00:00Z') : null, open = is(a, 'acik');
        return el('li', {}, el('div', {}, el('p', { class: 'nm' }, el('b', { text: a.name }), pill('a-' + a.status, ADAY[a.status])), a.contact && el('p', { class: 'ct' }, contact(a.contact)), a.note && el('p', { class: 'st', text: a.note })),
          open && n != null && el('p', { class: n <= 0 ? 'dt due' : 'dt', text: n < 0 ? when(n) + ' yazacaktın' : when(n) + ' yaz' }), btn('Düzenle', function () { leadBox(a); }, 'b', null, a.name + ' adayını düzenle'));
      })) : empty(ui.lead === 'acik' ? 'Henüz aday yok.' : 'Burada kimse yok.')),
      el('p', { class: 'fine', text: '"Olmadı" dediklerin 6 ay sonra silinir.' })];
  }

  // ---------------------------------------------------------------- QR menüler (sieno.com.tr/m/?link)
  var NEDEN = { yanlis: 'Bilgiler yanlış', taklit: 'Dükkan başkasının', uygunsuz: 'Uygunsuz' };
  function reasons(m) { return Object.keys(NEDEN).map(function (k) { var n = m.reports.filter(function (x) { return x === k; }).length; return n && NEDEN[k] + ' (' + n + ')'; }).filter(Boolean).join(', '); }
  function menuler() {
    var d = data.menus; if (!d) return [head('Menüler'), card(null, null, empty('QR menü henüz açılmadı.'))];
    return [head('Menüler', num(d.total) + ' menü, ' + num(d.photos) + ' fotoğraf'),
      card(null, null, d.menus.length ? el('ul', { class: 'leads' }, d.menus.map(function (m) {
        var shop = data.shops.find(function (s) { return s.id === m.id; }), bad = m.reports.length > 0;
        return el('li', {}, el('div', {}, el('p', { class: 'nm' }, el('b', { text: m.name }), pill(m.closed || bad ? 'dur' : m.waiting ? 'deneme' : m.live && m.published ? 'iyi' : '', m.closed ? 'Kapattın' : bad ? 'Bildirildi' : m.waiting ? 'Onay bekliyor' : m.rejected && !m.live ? 'Geri çevrildi' : m.live && m.published ? 'Yayında' : 'Yayında değil')),
            el('p', { class: 'ct' }, shop ? el('button', { type: 'button', class: 'lnk', text: m.email, onclick: function () { memberSheet(m.id); } }) : m.email),
            el('p', { class: 'st', text: num(m.items) + ' ürün, 30 günde ' + num(m.hits) + ' kez açıldı' }), bad && el('p', { class: 'dt due', text: reasons(m) })),
          el('div', { class: 'ra' }, m.waiting && btn('Bak', function () { menuView(m); }, 'b hot'), m.live && el('a', { class: 'b', href: '/m/?' + m.link, target: '_blank', rel: 'noopener', 'aria-label': m.name + ' menüsünü aç' }, icon('dis'), 'Aç'), bad && !m.closed && btn('Sorun yok', function () { menuSet(m, false, 'Bildirim kapandı.'); }), m.closed ? btn('Yeniden aç', function () { menuSet(m, false, 'Menü yeniden açıldı.'); }) : m.live && btn('Kapat', function () { menuClose(m); })));
      })) : empty('Henüz menü yok.'))];
  }
  var MENU_DEGISEN = { sablon: 'şablon', renk: 'renk', yazi: 'yazı tipi', siparis: 'WhatsApp siparişi', gruplar: 'ürünler' };
  // Onay: müşterinin göreceği yeni her şey burada. Görülmeyen sürüm onaylanamaz (no).
  async function menuView(m) {
    var r = await sb.rpc('admin_menu_view', { p_shop: m.id }), v = r.data;
    if (r.error || !v) { toast(r.error ? failText(r.error, 'Açılamadı.' + NET) : 'Bekleyen menü kalmamış.'); return load(); }
    var ig = v.proof[0] === '@', of = function (t) { return v.news.filter(function (x) { return x.tur === t; }).map(function (x) { return x.deger; }); };
    var foto = of('logo').concat(of('kapak'), of('foto')), yazi = of('yazi'), out = function (href, text) { return el('a', { class: 'b', href: href, target: '_blank', rel: 'noopener noreferrer' }, icon('dis'), text); };
    var karar = el('select', {}, [['', v.first ? 'Dükkan doğrulandı, onayla' : 'Onayla'], v.first && ['dogrulama', 'Dükkan doğrulanamadı'], ['gorsel', 'Fotoğraf uygun değil'], ['yazi', 'Yazı uygun değil']].filter(Boolean).map(function (x) { return el('option', { value: x[0], text: x[1] }); }));
    var ok = openBox(v.name, [
      v.first && el('div', { class: 'ra' }, ig ? out('https://www.instagram.com/' + v.proof.slice(1) + '/', v.proof) : [out('https://www.google.com/search?q=' + encodeURIComponent(v.name + ' ' + v.proof), 'Google'), out('tel:+' + v.proof, '+' + v.proof)]),
      v.first && ig && p('Profilinde olmalı: sieno.com.tr/m/?' + v.link, 'sum'),
      of('ad').length > 0 && !v.first && p('Yeni ad: ' + of('ad')[0], 'sum'), v.link_new && !v.first && p('Yeni link: ' + v.link, 'sum'), of('wa').length > 0 && p('WhatsApp: ' + of('wa')[0], 'sum'),
      v.gone.length > 0 && p('Kaldırılan: ' + v.gone.join(', '), 'sum'), v.changed.length > 0 && p('Değişen: ' + v.changed.map(function (k) { return MENU_DEGISEN[k]; }).join(', '), 'sum'),
      foto.length > 0 && el('div', { class: 'mfo' }, foto.map(function (f) { var u = URL_ + '/storage/v1/object/public/menu-gorselleri/' + m.id + '/' + f; return el('a', { href: u, target: '_blank', rel: 'noopener noreferrer' }, el('img', { src: u, alt: 'Yeni fotoğraf', loading: 'lazy' })); })),
      yazi.length > 0 && el('ul', { class: 'dots mya' }, yazi.map(function (t) { return el('li', { text: t }); })),
      fld('Karar', karar)], 'Onayla', async function () {
      var x = await sb.rpc('admin_menu_decide', { p_shop: m.id, p_no: v.no, p_reason: karar.value || null });
      if (x.error) return failText(x.error, 'İşlem yapılamadı.' + NET);
      var haber = await invoke('destek', { menu: m.id }, 'hata');
      await load(); toast((karar.value ? m.name + ' geri çevrildi.' : m.name + ' yayında.') + (haber.error ? ' Dükkana posta gitmedi.' : ''));
    });
    karar.onchange = function () { ok.textContent = karar.value ? 'Geri çevir' : 'Onayla'; ok.className = karar.value ? 'b red' : 'b hot'; };
  }
  async function menuSet(m, closed, done) {
    var r = await sb.rpc('admin_menu_set', { p_shop: m.id, p_closed: closed });
    if (r.error) return failText(r.error, 'İşlem yapılamadı.' + NET);
    await load(); toast(done);
  }
  function menuClose(m) {
    openBox('Menü Kapatılsın mı?', p(m.name, 'sum'), 'Kapat', function () { return menuSet(m, true, m.name + ' menüsü kapandı.'); }, 'b red');
  }

  // ---------------------------------------------------------------- destek
  // Cevabı "destek" sunucu fonksiyonu yollar ve mesajı cevaplandı diye işaretler.
  function destek() {
    var wait = waiting(), done = data.support.filter(function (t) { return t.done; }), list = ui.reply === 'bekleyen' ? wait : done;
    return [head('Destek'),
      el('div', { class: 'bar' }, seg('Duruma göre süz', [['bekleyen', 'Bekleyen ' + wait.length], ['cevaplanan', 'Cevaplanan ' + done.length]], function () { return ui.reply; }, function (v) { ui.reply = v; draw(); })),
      list.length ? el('ul', { class: 'msgs' }, list.map(function (t) {
        var shop = data.shops.find(function (s) { return s.email.toLowerCase() === t.email.toLowerCase(); });
        return el('li', { class: 'card' }, el('div', { class: 'mh' }, el('div', {}, el('b', { text: t.name || t.email }), t.name && el('small', { text: t.email })), el('small', { text: day(t.at, true) })),
          el('p', { class: 'nm' }, pill('', t.subject), shop && el('button', { type: 'button', class: 'lnk', text: 'Üye: ' + name(shop), onclick: function () { memberSheet(shop.id); } })),
          el('p', { class: 'msg', text: t.message }),
          el('div', { class: 'ra' }, !t.done && btn('Cevap yaz', function () { replyBox(t); }, 'b hot'), btn(t.done ? 'Bekleyene al' : 'Cevaplandı', async function (e) {
            var b = e.currentTarget; b.disabled = true;
            var r = await sb.rpc('admin_support_done', { p_id: t.id, p_done: !t.done });
            if (r.error) { b.disabled = false; return toast('İşaretlenemedi.' + NET); }
            t.done = !t.done; draw();
          })));
      })) : card(null, null, empty(ui.reply === 'bekleyen' ? 'Cevap bekleyen mesaj yok.' : 'Henüz cevaplanan mesaj yok.'))];
  }

  // ---------------------------------------------------------------- gelir
  function was(p, u) { return (PLAN[p] || p) + (u ? ' (' + day(u, true) + ')' : ''); }
  function logList(list, brief) {
    return el('ul', { class: 'log' }, list.map(function (l) {
      var who = l.name || l.email || 'Silinen hesap';
      return el('li', { class: l.undone ? 'undone' : null }, el('span', { text: day(l.at, true) }),
        el('p', {}, !brief && el('b', { text: who + ' ' }), was(l.old_plan, l.old_until) + ' → ' + was(l.new_plan, l.new_until) + (l.undone ? ' · Geri alındı' : '')),
        el('strong', { text: Number(l.amount) ? tl(l.amount) : '' }),
        l.can_undo && btn('Geri al', function () { undoBox(l, who, was(l.old_plan, l.old_until)); }, 'b', null, who + ' işlemini geri al'));
    }));
  }
  function gelir() {
    var s = data.shops, paying = s.filter(function (x) { return FIYAT[x.plan]; }), m = data.months || [];
    var soon = paying.filter(function (x) { return x.paid_until && diff(x.paid_until) <= 30; }).sort(function (a, b) { return Date.parse(a.paid_until) - Date.parse(b.paid_until); });
    var months = [''].concat(data.log.map(function (l) { return iso(l.at).slice(0, 7); }).filter(function (x, i, a) { return a.indexOf(x) === i; }));
    if (months.indexOf(ui.month) < 0) ui.month = '';
    var logs = data.log.filter(function (l) { return !ui.month || iso(l.at).slice(0, 7) === ui.month; });
    var pick = el('select', { 'aria-label': 'Ay seç', onchange: function () { ui.month = pick.value; ui.logs = 25; draw(); } }, months.map(function (x) { return el('option', { value: x, selected: x === ui.month, text: x ? monthName(x, true) : 'Bütün aylar' }); }));
    return [head('Gelir'),
      strip([['Bu ay', tl(data.income), monthName(iso(data.now).slice(0, 7), true)], ['Geçen ay', tl(data.income_last), 'Ayın tamamı'], ['Son 12 ay', m.length ? tl(sum(m, function (x) { return x.amount; })) : '–', 'Geri alınanlar hariç'],
        ['Aylık paket değeri', tl(sum(paying, function (x) { return FIYAT[x.plan]; })), num(paying.length) + ' ücretli dükkan yenilerse']]),
      el('div', { class: 'cols' },
        card('Aylara Göre', null, m.length ? bars(m.map(function (x) { return { n: x.amount, a: tl(x.amount), b: monthName(x.month, true), l: monthName(x.month) }; }), 'Son 12 ayın gelir grafiği', 170, tl) : empty('Henüz veri yok.')),
        card('Yaklaşan Yenilemeler', '30 gün', soon.length ? el('ul', { class: 'soon' }, soon.map(function (x) {
          return el('li', {}, el('button', { type: 'button', onclick: function () { memberSheet(x.id); } }, el('span', {}, el('b', { text: name(x) }), el('small', { text: PLAN[x.plan] + ' · ' + when(diff(x.paid_until)) })), el('strong', { text: tl(FIYAT[x.plan]) })));
        })) : empty('30 gün içinde biten paket yok.'))),
      card('Paket Geçmişi', el('div', { class: 'ra' }, pick, btn('Excel için indir', function () { csv(logs); }, 'b', 'indir')), logs.length ? logList(logs.slice(0, ui.logs)) : empty('Henüz paket açılmadı.'), logs.length > ui.logs && btn('Daha fazla göster', function () { ui.logs += 50; draw(); }))];
  }
  // Excel'in Türkçe ayarına uygun: noktalı virgül, virgüllü kuruş. Formül gibi başlayan metin düz yazıya çevrilir.
  function csv(list) {
    var q = function (v) { v = String(v == null ? '' : v); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };
    var rows = [['Tarih', 'Dükkan', 'E-posta', 'Paket', 'Bitiş', 'Tutar (TL)', 'Durum']].concat(list.filter(function (l) { return Number(l.amount) > 0; }).map(function (l) {
      return [iso(l.at).split('-').reverse().join('.'), l.name || 'Silinen ya da adsız', l.email || '', PLAN[l.new_plan], l.new_until ? iso(l.new_until).split('-').reverse().join('.') : '', Number(l.amount).toFixed(2).replace('.', ','), l.undone ? 'Geri alındı' : 'Geçerli'];
    }));
    if (rows.length < 2) return toast('Bu aralıkta ödeme yok.');
    var a = el('a', { href: URL.createObjectURL(new Blob(['\ufeff' + rows.map(function (r) { return r.map(q).join(';'); }).join('\r\n')], { type: 'text/csv;charset=utf-8' })), download: 'sien-gelir-' + (ui.month || iso(data.now)) + '.csv' });
    document.body.append(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
  }

  // ---------------------------------------------------------------- ziyaretçiler
  function ziyaret() {
    var pickr = seg('Aralık', [[7, '7 gün'], [30, '30 gün'], [90, '90 gün']], function () { return ui.range; }, function (v) { ui.range = Number(v); draw(); });
    var top = head('Ziyaretçiler', '', pickr), v = visits[ui.range];
    if (!v) {
      sb.rpc('admin_visits', { p_days: ui.range }).then(function (r) {
        if (!data) return;
        if (r.error) { ui.range = 30; visits[30] = { days: data.days, before: 0, mobile: data.mobile, joined: data.joined, bought: data.bought, sources: data.sources, pages: data.pages }; toast(failText(r.error, 'Bu aralık alınamadı.' + NET)); }
        else visits[r.data.days.length] = r.data;
        if (page === 'ziyaret') draw();
      });
      return [top, card(null, null, empty('Yükleniyor…'))];
    }
    var total = sum(v.days, function (d) { return d.visits; }), T = function (d) { return d.day + 'T12:00:00Z'; };
    if (!total) return [top, card(null, null, empty('Bu aralıkta ziyaret yok.'))];
    return [top,
      strip([['Ziyaret', num(total), change(total, v.before) != null ? 'önceki ' + ui.range + ' güne göre' : 'Günde ortalama ' + num(Math.round(total / v.days.length)), change(total, v.before)],
        ['Telefondan', '%' + Math.round(v.mobile / total * 100), 'Kalanı bilgisayardan'], ['Yeni üye', num(v.joined), '100 ziyaretten ' + num(Math.round(v.joined / total * 1000) / 10)], ['Paket alan', num(v.bought), 'Pro ya da Plus']]),
      card('Günlük Ziyaret', null, bars(v.days.map(function (d) { return { n: d.visits, a: num(d.visits) + ' ziyaret', b: day(T(d)) + ' · ' + num(d.views) + ' sayfa açıldı', l: day(T(d)) }; }), 'Günlük ziyaret grafiği. Rakamlar aşağıdaki tabloda.', 180),
        el('details', {}, el('summary', { text: 'Günlük tablo' }), el('table', {},
          el('thead', {}, el('tr', {}, ['Gün', 'Ziyaret', 'Açılan sayfa'].map(function (t) { return el('th', { scope: 'col', text: t }); }))),
          el('tbody', {}, v.days.slice().reverse().map(function (d) { return el('tr', {}, el('td', { text: day(T(d)) }), el('td', { text: num(d.visits) }), el('td', { text: num(d.views) })); }))))),
      el('div', { class: 'two' }, card('Nereden Geldiler', null, ranks(v.sources, function (n) { return n; })),
        card('Hangi Sayfaya Baktılar', null, ranks(v.pages, function (n) { return SAYFA[n] || n.replace(/^\/rehber\/(.+)\/$/, function (m, x) { return 'Rehber: ' + x.replace(/-/g, ' '); }); })))];
  }
  function nice(max) { var p = Math.pow(10, Math.floor(Math.log10(Math.max(max, 5)))); return [1, 1.5, 2, 3, 4, 5, 6, 8, 10].map(function (x) { return x * p; }).find(function (x) { return x >= max && x % 1 === 0; }); }
  // Çubuk grafik: rows = {n: değer, a: kalın yazı, b: ince yazı, l: eksen}
  function bars(rows, label, height, fmt) {
    var max = nice(Math.max.apply(null, rows.map(function (x) { return Number(x.n); }))), at = -1, N = rows.length;
    var tip = el('div', { class: 'tip', hidden: true });
    var cols = rows.map(function (x) { var c = el('i', {}); c.style.height = Number(x.n) / max * 100 + '%'; return el('div', { class: 'col' }, c); });
    function pick(i) {
      if (at >= 0) cols[at].classList.remove('on');
      at = i; tip.hidden = i < 0;
      if (i < 0) return;
      cols[i].classList.add('on'); tip.replaceChildren(el('b', { text: rows[i].a }), el('span', { text: rows[i].b }));
      tip.style.left = Math.min(80, Math.max(20, (i + .5) / N * 100)) + '%';
    }
    function move(e) { var r = plot.getBoundingClientRect(); pick(Math.min(N - 1, Math.max(0, Math.floor((e.clientX - r.left) / r.width * N)))); }
    var plot = el('div', { class: 'plot', tabindex: 0, role: 'img', 'aria-label': label, onpointermove: move, onpointerdown: move,
      onpointerleave: function (e) { if (e.pointerType === 'mouse') pick(-1); }, onblur: function () { pick(-1); },
      onkeydown: function (e) { var k = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0; if (!k) return; e.preventDefault(); pick(at < 0 ? N - 1 : Math.min(N - 1, Math.max(0, at + k))); } }, cols, tip);
    plot.style.height = height + 'px';
    return el('figure', { class: 'chart' + (N > 40 ? ' ince' : '') },
      el('div', { class: 'cw' }, el('div', { class: 'ya', 'aria-hidden': 'true' }, el('span', { text: (fmt || num)(max) }), el('span', { text: '0' })), el('div', {}, plot,
        el('div', { class: N <= 12 ? 'xa hep' : 'xa', 'aria-hidden': 'true' }, (N <= 12 ? rows : [0, Math.floor(N / 3), Math.floor(N * 2 / 3), N - 1].map(function (i) { return rows[i]; })).map(function (x) { return el('span', { text: x.l }); })))));
  }
  function ranks(list, label) {
    var max = list.length ? Number(list[0].n) : 1;
    return el('ol', { class: 'ranks' }, list.map(function (x) {
      var b = el('i', {}); b.style.width = Math.max(1, Number(x.n) / max * 100) + '%';
      return el('li', {}, el('span', { text: label(x.name) }), el('b', { text: num(x.n) }), el('div', {}, b));
    }));
  }

  // ---------------------------------------------------------------- sistem
  function sistem() {
    var y = data.system;
    if (!health) {
      health = {};
      // Yüklü fonksiyon bu isteğe "ok" der; yüklenmemişse tarayıcı isteği hata sayar.
      Promise.all(FONK.map(function (f) { return fetch(URL_ + '/functions/v1/' + f[0], { method: 'OPTIONS' }).then(function (r) { health[f[0]] = r.ok; }, function () { health[f[0]] = false; }); }))
        .then(function () { health.done = true; if (!FONK.some(function (f) { return health[f[0]]; })) health = { done: true, off: true }; if (data && page === 'sistem') draw(); });
    }
    function row(text, ok, good, bad) { return el('li', {}, el('span', { text: text }), ok == null ? pill('', health.off ? 'Kontrol edilemedi' : 'Bakılıyor…') : pill(ok ? 'iyi' : 'dur', ok ? good : bad)); }
    return [head('Sistem', '', btn('Yeniden kontrol et', function () { health = null; draw(); }, 'b', 'yenile')),
      el('div', { class: 'two' },
        card('Sunucu Fonksiyonları', null, el('ul', { class: 'sys' }, FONK.map(function (f) { return row(f[1], health.done && !health.off ? !!health[f[0]] : null, 'Çalışıyor', 'Yüklenmemiş'); }))),
        card('Veritabanı', null, y ? el('ul', { class: 'sys' }, row('Panelin dosyaları', true, 'Tamam', ''), row('Destek kutusu dosyası', y.support_ready, 'Tamam', 'Çalıştırılmamış'), row('Yeni bot metinleri dosyası', y.bot_texts_ready, 'Tamam', 'Çalıştırılmamış'),
          el('li', {}, el('span', { text: 'Kaplanan yer' }), el('b', { text: num(Math.round(y.db_bytes / 1048576)) + ' MB' })), el('li', {}, el('span', { text: "Bugün Siencan'ın yapay zekasına sorulan" }), el('b', { text: num(y.ai_today) })))
          : empty('Panelin ikinci dosyası çalıştırılınca görünür.'))),
      card('Kısayollar', null, el('div', { class: 'ra' }, [['Supabase', 'https://supabase.com/dashboard/project/wcaacqodhsfquhnuhcri'], ['Google Search Console', 'https://search.google.com/search-console'], ['Meta geliştirici paneli', 'https://developers.facebook.com/apps/'], ['Site', 'https://sieno.com.tr/']].map(function (x) {
        return el('a', { class: 'b', href: x[1], target: '_blank', rel: 'noopener noreferrer' }, icon('dis'), x[0]);
      }))),
      card('Üye İşlemleri', null, (data.moves || []).length ? el('ul', { class: 'log' }, data.moves.slice(0, 30).map(function (m) { return el('li', {}, el('span', { text: day(m.at, true) }), el('p', {}, el('b', { text: (m.name || m.email || 'Silinen hesap') + ' ' }), ISLEM[m.kind])); })) : empty('Henüz işlem yok.'))];
  }

  // ---------------------------------------------------------------- pencereler
  // Ortak pencere: başlık + içerik + Vazgeç / onay. save() hata metni döndürürse pencere açık kalır.
  function openBox(title, body, okText, save, cls, cancel) {
    var err = el('p', { class: 'ic-err', role: 'alert', hidden: true });
    var ok = btn(okText, async function () {
      ok.disabled = true; err.hidden = true;
      var fail = await save(box);
      if (fail) { ok.disabled = false; err.textContent = fail; err.hidden = false; } else box.close();
    }, cls || 'b hot');
    var box = el('dialog', { class: 'box', 'aria-label': title, onclose: function () { box.remove(); }, oninput: function () { err.hidden = true; } },
      el('div', { class: 'in' }, el('h2', { text: title }), body, err, el('div', { class: 'foot' }, btn(cancel || 'Vazgeç', function () { box.close(); }), ok)));
    document.body.append(box); box.showModal();
    return ok;
  }
  function fld(label, input) { return el(input.tagName === 'DIV' ? 'div' : 'label', { class: 'fld' }, el('span', { text: label }), input); }
  function p(text, cls) { return el('p', { class: cls || 'st', text: text }); }

  function noteBox(s) {
    var t = el('textarea', { rows: 4, maxlength: 500, 'aria-label': 'Not', placeholder: 'Örneğin: Arandı, haftaya dönecek' });
    t.value = s.note || '';
    openBox('Not: ' + name(s), [t], 'Kaydet', async function () {
      var r = await sb.rpc('admin_set_note', { p_shop: s.id, p_note: t.value });
      if (r.error) return failText(r.error, 'Not kaydedilemedi.' + NET);
      s.note = t.value.trim() || null; draw(); toast('Not kaydedildi.');
    });
  }
  function replyBox(t) {
    var a = el('textarea', { rows: 7, maxlength: 3000, 'aria-label': 'Cevabın', placeholder: 'Merhaba, …', oninput: function () { t.draft = a.value; } });
    a.value = t.draft || '';
    openBox('Cevap: ' + (t.name || t.email), [p(t.email + ' · ' + t.subject), p(t.message, 'sum msg'), a,
      mailLink('lnk', 'Kendi e-postamdan yazayım', t.email, 'Sien destek: ' + t.subject)], 'Gönder', async function () {
      if (a.value.trim().length < 2) return 'Cevabını yaz.';
      var r = await invoke('destek', { cevap: { id: t.id, metin: a.value } }, "Cevap gitmedi. Destek fonksiyonunun yeni hali Supabase'e yüklenmemiş olabilir.");
      if (r.error) return r.error;
      t.done = r.data.isaret; t.draft = ''; draw(); toast(r.data.isaret ? 'Cevabın gönderildi.' : 'Cevabın gönderildi. Mesajı "Cevaplandı" diye işaretle.');
    });
    a.focus();
  }
  function undoBox(l, who, back) {
    openBox('İşlem Geri Alınsın mı?', p(who + ' eski haline döner: ' + back + '.' + (Number(l.amount) ? ' ' + tl(l.amount) + ' gelen paradan düşer.' : ''), 'sum'), 'Geri al', async function () {
      var r = await sb.rpc('admin_undo', { p_id: l.id });
      if (r.error) return failText(r.error, 'Geri alınamadı.' + NET);
      await load(); toast(who + ' eski haline döndü.');
    });
  }
  function resetBox(s) {
    openBox('Şifre Yenileme Postası', p(s.email + ' adresine yeni şifre belirleme bağlantısı gider. Eski şifresi, yenisini belirleyene kadar çalışır.', 'sum'), 'Gönder', async function () {
      var r = await sb.auth.resetPasswordForEmail(s.email, { redirectTo: location.origin + '/hesap.html' });
      if (r.error) return /rate|too many|429/i.test(r.error.message + r.error.status) ? 'Kısa sürede çok posta istendi. Bir saat sonra tekrar dene.' : 'Posta gönderilemedi.' + NET;
      toast('Şifre yenileme postası gönderildi.');
    });
  }
  var FN_YOK = "İşlem yapılamadı. \"uyeler\" fonksiyonu Supabase'e yüklenmemiş olabilir.";
  function confirmBox(s) {
    openBox('E-postası Onaylansın mı?', p(s.email + ' adresinin gerçekten ona ait olduğundan eminsen onayla. Onaylayınca hemen giriş yapabilir.', 'sum'), 'Onayla', async function () {
      var r = await invoke('uyeler', { action: 'onayla', id: s.id }, FN_YOK);
      if (r.error) return r.error;
      await load(); toast('E-posta onaylandı.');
    });
  }
  function freezeBox(s) {
    var on = !s.frozen;
    openBox(on ? 'Girişi Durdurulsun mu?' : 'Yeniden Açılsın mı?', p(on ? name(s) + ' ve ekibi hemen Sien\'e giremez olur. Kayıtları silinmez, paket süresi işlemeye devam eder.' : name(s) + ' ve ekibi eski yetkileriyle yeniden girebilir.', 'sum'), on ? 'Durdur' : 'Yeniden aç', async function () {
      var r = await sb.rpc('admin_freeze', { p_shop: s.id, p_on: on });
      if (r.error) return failText(r.error, 'İşlem yapılamadı.' + NET);
      await load(); toast(name(s) + (on ? ' durduruldu.' : ' yeniden açıldı.'));
    });
  }
  function deleteBox(s) {
    var i = el('input', { type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false' }), left = s.paid_until && s.plan === s.raw_plan ? diff(s.paid_until) : 0;
    openBox('Üyeyi Sil', [p(name(s) + ' için şunlar kalıcı olarak silinir ve geri getirilemez:', 'st'),
      el('ul', { class: 'dots' }, ['Giriş hesabı' + (s.people > 1 ? ' ve ' + (s.people - 1) + ' ekip arkadaşının hesabı' : ''), 'Siparişler, stok, müşteriler ve kasa', 'Fotoğraflar, Instagram ve destek yazışmaları'].map(function (x) { return el('li', { text: x }); })),
      p('Aldığın ödemeler ve sözleşme onayları yasal kayıt olarak kalır.' + (left > 0 ? ' Bu üyenin ödenmiş ' + left + ' günü daha var.' : ''), 'sum'),
      fld('Silmek için e-postasını yaz: ' + s.email, i)], 'Kalıcı olarak sil', async function () {
      if (i.value.trim().toLowerCase() !== s.email.toLowerCase()) return 'E-posta aynı değil.';
      var r = await invoke('uyeler', { action: 'sil', id: s.id, email: i.value.trim() }, FN_YOK);
      if (r.error) return r.error;
      await load(); toast(name(s) + ' silindi.');
    }, 'b red');
  }

  function addMonths(from, n) { // sunucudaki gibi: ay sonu taşarsa ayın son günü
    var d = new Date(from), g = d.getUTCDate(); d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() + n);
    d.setUTCDate(Math.min(g, new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate())); return d;
  }
  // Paket + süre + gelen para alanları; hem paket değiştirmede hem yeni üyede kullanılır.
  function planFields(plans, first, onSync) {
    var f = { plan: first, months: 1, paid: el('input', { type: 'number', inputmode: 'decimal', min: 0, step: 'any' }) };
    var gm = seg('Süre', [[1, '1 ay'], [3, '3 ay'], [6, '6 ay'], [12, '12 ay']], function () { return f.months; }, function (v) { f.months = Number(v); sync(); });
    var gp = seg('Paket', plans, function () { return f.plan; }, function (v) { f.plan = v; sync(); });
    var dur = fld('Süre', gm), money = fld('Hesabına gelen para (₺)', f.paid);
    function sync() { dur.hidden = money.hidden = !FIYAT[f.plan]; if (FIYAT[f.plan]) f.paid.value = FIYAT[f.plan] * f.months; onSync(f); }
    f.sync = sync; f.nodes = [fld('Paket', gp), dur, money];
    f.bad = function () { return FIYAT[f.plan] && (f.paid.value === '' || !(Number(f.paid.value) >= 0)) ? 'Gelen parayı yaz. Ücretsiz açıyorsan 0 yaz.' : null; };
    f.save = function (shop) { return sb.rpc('admin_set_plan', { p_shop: shop, p_plan: f.plan, p_months: FIYAT[f.plan] ? f.months : null, p_amount: FIYAT[f.plan] ? Number(f.paid.value) : null }); };
    return f;
  }
  function planBox(s) {
    var active = s.paid_until && s.plan === s.raw_plan, paying = !!FIYAT[s.plan], left = active ? diff(s.paid_until) : 0, info = p('', 'sum'), ok;
    // Süren ücretli pakete deneme açılmaz; zaten Standart olana Standart sunulmaz.
    var plans = [['pro', 'Pro'], ['plus', 'Plus']].concat(paying ? [] : [['deneme', '7 gün deneme']], s.raw_plan === 'standart' ? [] : [['standart', 'Standart']]);
    var f = planFields(plans, s.raw_plan === 'plus' ? 'plus' : 'pro', function () {
      if (!ok) return;
      if (FIYAT[f.plan]) {
        var same = active && s.raw_plan === f.plan;
        info.textContent = 'Yeni bitiş: ' + day(addMonths(same ? s.paid_until : data.now, f.months), true) + '.' + (same ? ' Kalan ' + left + ' günün üstüne eklenir.' : left > 0 ? ' ' + PLAN[s.raw_plan] + ' paketinden kalan ' + left + ' gün iptal olur.' : '');
        ok.textContent = PLAN[f.plan] + ', ' + f.months + ' ay ' + (same ? 'uzat' : 'aç');
      } else if (f.plan === 'deneme') {
        var on = s.plan === 'deneme' && s.trial_ends;
        info.textContent = 'Yeni bitiş: ' + day((on ? Date.parse(s.trial_ends) : Date.parse(data.now)) + 7 * GUN, true) + '.' + (on ? ' Kalan günlerin üstüne eklenir.' : '') + ' Ücretsizdir.';
        ok.textContent = '7 gün ekle';
      } else {
        info.textContent = 'Dükkan hemen ücretsiz Standart pakete döner. Kayıtları silinmez.' + (left > 0 ? ' Kalan ' + left + ' gün iptal olur.' : '');
        ok.textContent = "Standart'a al";
      }
    });
    ok = openBox('Paket: ' + name(s), [p([PLAN[s.plan], state(s)].join(' · ')), f.nodes, info], 'Kaydet', async function () {
      if (f.bad()) return f.bad();
      var r = f.plan === 'deneme' ? await sb.rpc('admin_extend_trial', { p_shop: s.id }) : await f.save(s.id);
      if (r.error) return failText(r.error, 'Paket değişmedi.' + NET);
      await load(); toast(name(s) + ': ' + PLAN[r.data.plan] + (r.data.until ? ', bitiş ' + day(r.data.until, true) : ''));
    });
    f.sync();
  }

  // Geçici şifre: karışan harfler (0/o, 1/l) yok.
  function tempPassword() {
    var a = 'abcdefghjkmnpqrstuvwxyz', n = '23456789', r = crypto.getRandomValues(new Uint32Array(8)), w = function (i, set) { return set[r[i] % set.length]; };
    return 'sien-' + w(0, a) + w(1, n) + w(2, a) + w(3, a) + '-' + w(4, n) + w(5, a) + w(6, a) + w(7, n);
  }
  function memberBox(lead) {
    var nm = el('input', { type: 'text', maxlength: 40, autocomplete: 'off', value: lead ? lead.name.slice(0, 40) : null }), mail = el('input', { type: 'email', autocomplete: 'off', autocapitalize: 'off', value: lead && /^[^\s@]+@[^\s@]+$/.test(lead.contact || '') ? lead.contact : null });
    var info = p('', 'sum'), made = null, pass = tempPassword();
    var f = planFields([['deneme', 'Deneme'], ['pro', 'Pro'], ['plus', 'Plus'], ['standart', 'Standart']], 'deneme', function () {
      info.textContent = f.plan === 'deneme' ? '7 gün bütün Pro özelliklerini ücretsiz dener.' : f.plan === 'standart' ? 'Ücretsiz paket: 1 kişi, ayda 30 sipariş.' : 'Paket bugün başlar, bitiş: ' + day(addMonths(data.now, f.months), true) + '.';
    });
    openBox('Üye Ekle', [fld('Dükkan adı', nm), fld('E-posta', mail), f.nodes, info], 'Üyeyi ekle', async function () {
      var e = mail.value.trim().toLowerCase();
      if (!nm.value.trim()) return 'Dükkan adını yaz.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) return 'Geçerli bir e-posta adresi yaz.';
      if (f.bad()) return f.bad();
      if (!made) { // paket adımı başarısız olursa ikinci denemede hesap yeniden açılmaz
        var r = await invoke('uyeler', { action: 'ekle', email: e, name: nm.value.trim(), password: pass }, FN_YOK);
        if (r.error) return r.error;
        made = r.data.id; nm.disabled = mail.disabled = true;
      }
      if (f.plan !== 'deneme') { var q = await f.save(made); if (q.error) return 'Hesap açıldı ama paket açılmadı.' + NET; }
      if (lead) await sb.rpc('admin_lead_save', { p_id: lead.id, p_name: lead.name, p_contact: lead.contact, p_status: 'musteri', p_note: lead.note, p_next: null });
      await load(); welcomeBox(nm.value.trim(), e, pass);
    });
    f.sync(); nm.focus();
  }
  function welcomeBox(shop, email, pass) {
    var text = 'Merhaba, Sien hesabın hazır.\n\nGiriş: https://sieno.com.tr/hesap.html\nE-posta: ' + email + '\nGeçici şifre: ' + pass + '\n\nİlk girişten sonra şifreni değiştir: giriş ekranında "Şifremi unuttum"a basman yeter.';
    openBox('Üye Eklendi', [p(text, 'sum msg'), p('Şifre bir daha gösterilmez.')], 'Mesajı kopyala', function () { return copy(text, 'Mesaj kopyalandı. Şimdi ona gönder.'); }, null, 'Kapat');
  }

  function leadBox(a) {
    var x = a || { name: '', contact: '', status: 'yeni', note: '', next_at: '' }, st = x.status;
    var nm = el('input', { type: 'text', maxlength: 80, autocomplete: 'off', value: x.name }), ct = el('input', { type: 'text', maxlength: 120, autocomplete: 'off', autocapitalize: 'off', placeholder: '@kullaniciadi, telefon ya da e-posta', value: x.contact });
    var nt = el('textarea', { rows: 3, maxlength: 500, placeholder: 'Örneğin: Takı satıyor, siparişleri deftere yazıyor' }), nx = el('input', { type: 'date', value: x.next_at }); nt.value = x.note || '';
    var links = a && el('div', { class: 'ra' }, a.status !== 'musteri' && btn('Üye yap', function (e) { e.target.closest('dialog').close(); memberBox(a); }), btn('Adayı sil', async function (e) {
      var b = e.currentTarget, d = b.closest('dialog');
      if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Silmek için tekrar bas'; return; }
      b.disabled = true; var r = await sb.rpc('admin_lead_delete', { p_id: a.id });
      if (r.error) { b.disabled = false; return toast('Silinemedi.' + NET); }
      d.close(); await load(); toast(a.name + ' silindi.');
    }));
    openBox(a ? a.name : 'Aday Ekle', [fld('Dükkan adı', nm), fld('Nereden ulaşılır', ct), fld('Durum', seg('Durum', Object.keys(ADAY).map(function (k) { return [k, ADAY[k]]; }), function () { return st; }, function (v) { st = v; })), fld('Ne zaman yazacaksın', nx), fld('Not', nt), links], 'Kaydet', async function () {
      if (!nm.value.trim()) return 'Dükkan adını yaz.';
      var r = await sb.rpc('admin_lead_save', { p_id: a ? a.id : null, p_name: nm.value, p_contact: ct.value, p_status: st, p_note: nt.value, p_next: nx.value || null });
      if (r.error) return failText(r.error, 'Kaydedilemedi.' + NET);
      await load(); toast('Aday kaydedildi.');
    });
    if (!a) nm.focus();
  }

  (async function () { var r = await sb.auth.getSession(); if (r.data.session) load(); else login(); })();
})();
