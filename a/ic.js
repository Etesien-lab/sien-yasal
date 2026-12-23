// Dışarıdan gelen metin (dükkan adı, e-posta) her zaman textContent ile konur, HTML olarak işlenmez.
(function () {
  var sb = window.supabase.createClient('https://wcaacqodhsfquhnuhcri.supabase.co', 'sb_publishable_81piX4cJAU9vbNQrsbDdQw_PU5TF683',
    { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } });
  var PLAN = { standart: 'Standart', deneme: 'Deneme', pro: 'Pro', plus: 'Plus', sahip: 'Sahip' };
  var SAYFA = { '/': 'Ana sayfa', '/hesap': 'Hesap', '/sorular': 'Sorular', '/sien-nedir': 'Sien nedir', '/rehber/': 'Rehber', '/siparisler/': 'Siparişler',
    '/siencan/': 'Siencan', '/instagram/': 'Instagram botu', '/etiket/': 'Etiket ve barkod', '/stok/': 'Stok ve malzeme', '/kazanc/': 'Kazanç ve rapor',
    '/pazar-yerleri/': 'Pazar yerleri', '/ekip/': 'Ekip', '/gizlilik': 'Gizlilik', '/kvkk': 'KVKK', '/kullanim': 'Sözleşme', '/abonelik': 'Abonelik', '/veri-silme': 'Veri silme' };
  var FIYAT = { pro: 499, plus: 849 }; // tutar kutusunu doldurur; paket fiyatı değişirse burası da değişir (build3.py denetler)
  var GUN = 86400000, TZ = 'Europe/Istanbul';
  var data = null, filter = 'hepsi', query = '', shown = 20;

  function el(tag, props) {
    var e = document.createElement(tag);
    Object.keys(props || {}).forEach(function (k) {
      if (k === 'class') e.className = props[k];
      else if (k === 'text') e.textContent = props[k];
      else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), props[k]);
      else if (props[k] !== false && props[k] != null) e.setAttribute(k, props[k] === true ? '' : props[k]);
    });
    Array.prototype.slice.call(arguments, 2).flat().forEach(function (c) { if (c) e.append(c); });
    return e;
  }
  function num(n) { return Number(n).toLocaleString('tr-TR'); }
  function tl(n) { return '₺' + num(n); }
  // Kendi e-postandan yazma: telefonda posta uygulaması, bilgisayarda Gmail'in yazma penceresi açılır.
  function mailLink(cls, text, to, subject) {
    var tel = /Android|iPhone|iPad/.test(navigator.userAgent), a = encodeURIComponent(to), k = encodeURIComponent(subject || '');
    return el('a', { class: cls, text: text, target: tel ? null : '_blank', rel: 'noopener noreferrer',
      href: tel ? 'mailto:' + a.replace('%40', '@') + (k && '?subject=' + k) : 'https://mail.google.com/mail/?view=cm&fs=1&to=' + a + (k && '&su=' + k) });
  }
  function failText(e, other) { return e.code === 'P0001' ? e.message : other; }
  function day(v, year) { return new Date(v).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', year: year ? 'numeric' : undefined, timeZone: TZ }); }
  function dayNo(v) { return Math.floor(Date.parse(new Date(v).toLocaleDateString('en-CA', { timeZone: TZ })) / GUN); }
  // Bugüne göre takvim günü farkı: 0 bugün, 1 yarın, -1 dün
  function diff(v) { return dayNo(v) - dayNo(data.now); }
  function when(n) { return n === 0 ? 'bugün' : n === 1 ? 'yarın' : n === -1 ? 'dün' : n > 0 ? n + ' gün sonra' : -n + ' gün önce'; }
  function name(s) { return s.name || 'Adsız dükkan'; }

  var root = el('div', { class: 'ic' });
  document.body.replaceChildren(root);
  document.title = 'Sien';

  function top(withExit) {
    return el('header', { class: 'ic-top' },
      el('img', { src: '/a/sien-logo-yatay.svg', alt: 'Sien', width: 104, height: 23 }),
      withExit && el('div', { class: 'ic-acts' },
        el('button', { type: 'button', class: 'b', text: 'Yenile', onclick: load }),
        el('button', { type: 'button', class: 'b', text: 'Çıkış yap', onclick: exit })));
  }
  async function exit() { await sb.auth.signOut({ scope: 'local' }); data = null; login(); }
  function note(text, retry) {
    root.replaceChildren(top(true), el('main', { class: 'ic-mid' }, el('p', { text: text, role: 'alert' }), retry && el('button', { type: 'button', class: 'b hot', text: 'Tekrar dene', onclick: load })));
  }

  // ---------------------------------------------------------------- giriş
  function login() {
    var msg = el('p', { class: 'ic-err', role: 'alert', hidden: true });
    var btn = el('button', { class: 'b hot', type: 'submit', text: 'Giriş yap' });
    var form = el('form', { class: 'ic-login', onsubmit: async function (e) {
      e.preventDefault(); btn.disabled = true; msg.hidden = true;
      var r = await sb.auth.signInWithPassword({ email: form.eposta.value.trim().toLowerCase(), password: form.sifre.value });
      btn.disabled = false;
      if (!r.error) return load();
      var m = String(r.error.message || '');
      msg.textContent = /invalid login/i.test(m) ? 'E-posta ya da şifre hatalı.' : /rate|too many/i.test(m) ? 'Çok fazla deneme yapıldı. Birkaç dakika sonra tekrar dene.' : 'Giriş yapılamadı. İnternetini kontrol edip tekrar dene.';
      msg.hidden = false;
    } },
      el('label', {}, 'E-posta', el('input', { name: 'eposta', type: 'email', autocomplete: 'username', required: true })),
      el('label', {}, 'Şifre', el('input', { name: 'sifre', type: 'password', autocomplete: 'current-password', required: true })),
      msg, btn);
    root.replaceChildren(top(false), el('main', { class: 'ic-mid' }, form));
  }

  async function load() {
    root.setAttribute('aria-busy', 'true');
    var r = await sb.rpc('admin_panel');
    root.removeAttribute('aria-busy');
    if (r.error) {
      var m = (r.error.code || '') + ' ' + (r.error.message || '');
      if (/42501|JWT|PGRST30/i.test(m)) return note('Bu hesapla açılamıyor. Çıkış yapıp doğru hesapla gir.');
      if (/PGRST202/.test(m)) return note('Veritabanı dosyası henüz çalıştırılmamış.');
      return note('Bilgiler alınamadı. İnternetini kontrol et.', true);
    }
    data = r.data; draw();
  }

  // ---------------------------------------------------------------- ekran
  function draw() {
    root.replaceChildren(top(true), el('main', {}, tiles(), support(), todo(), members(), visitors(), history()));
  }
  function section(title, sub) {
    return el.apply(null, ['section', { class: 'ic-sec' }, el('div', { class: 'ic-h' }, el('h2', { text: title }), sub && el('p', { text: sub }))].concat(Array.prototype.slice.call(arguments, 2)));
  }
  function tile(label, value, sub) { return el('div', { class: 'tile' }, el('span', { text: label }), el('b', { text: value }), el('small', { text: sub })); }
  function tiles() {
    var s = data.shops, d = data.days, count = function (p) { return s.filter(function (x) { return x.plan === p; }).length; };
    var week = s.filter(function (x) { return diff(x.created_at) > -7; }).length;
    var pro = count('pro'), plus = count('plus');
    return el('div', { class: 'tiles' },
      tile('Bugünkü ziyaret', num(d[29].visits), 'Dün ' + num(d[28].visits)),
      tile('Üye dükkan', num(data.total), 'Son 7 günde ' + num(week) + ' yeni'),
      tile('Denemede', num(count('deneme')), '7 gün ücretsiz'),
      tile('Ücretli', num(pro + plus), num(pro) + ' Pro, ' + num(plus) + ' Plus'),
      tile('Bu ay gelen para', tl(data.income), 'Geçen ay ' + tl(data.income_last)),
      tile('Cevap bekleyen', num(data.support.filter(function (t) { return !t.done; }).length), 'Destek mesajı'));
  }

  // Destek kutusuna yazanlar. Cevabı "destek" sunucu fonksiyonu yollar ve mesajı cevaplandı diye işaretler.
  function support() {
    var wait = data.support.filter(function (t) { return !t.done; }), done = data.support.filter(function (t) { return t.done; });
    function item(t) {
      return el('li', { class: 'row brief' },
        el('div', { class: 'who' },
          el('p', { class: 'nm' }, el('b', { text: t.name || t.email }), el('span', { class: 'pl', text: t.subject })),
          t.name && el('p', { class: 'ml', text: t.email }),
          el('p', { class: 'msg', text: t.message }),
          el('p', { class: 'st', text: day(t.at, true) })),
        el('div', { class: 'ra' },
          !t.done && el('button', { type: 'button', class: 'b', text: 'Cevap yaz', onclick: function () { replyBox(t); } }),
          el('button', { type: 'button', class: 'b', text: t.done ? 'Bekleyene al' : 'Cevaplandı', onclick: async function (e) {
            e.target.disabled = true;
            var r = await sb.rpc('admin_support_done', { p_id: t.id, p_done: !t.done });
            if (r.error) { e.target.disabled = false; return toast('İşaretlenemedi. İnternetini kontrol edip tekrar dene.'); }
            t.done = !t.done; draw();
          } })));
    }
    return section('Destek mesajları', null,
      wait.length ? el('ul', { class: 'rows' }, wait.map(item)) : el('p', { class: 'empty', text: 'Cevap bekleyen mesaj yok.' }),
      done.length && el('details', {}, el('summary', { text: 'Cevaplananlar (' + done.length + ')' }), el('ul', { class: 'rows' }, done.map(item))));
  }

  // Paketin durumu tek cümle
  function state(s) {
    if (s.raw_plan === 'deneme' && s.trial_ends) { var t = diff(s.trial_ends); return s.plan === 'deneme' ? 'Denemesi ' + when(t) + ' bitiyor' : 'Denemesi ' + when(t) + ' bitti'; }
    if (s.paid_until) { var p = diff(s.paid_until); return s.plan === 'standart' ? PLAN[s.raw_plan] + ' paketi ' + when(p) + ' bitti' : (p <= 5 ? PLAN[s.plan] + ' paketi ' + when(p) + ' bitiyor' : 'Bitiş: ' + day(s.paid_until, true)); }
    if (s.plan === 'pro' || s.plan === 'plus') return 'Bitiş tarihi yok';
    return '';
  }
  function todo() {
    var list = data.shops.filter(function (s) {
      if (s.raw_plan === 'deneme' && s.trial_ends) { var t = diff(s.trial_ends); return t <= 2 && t >= -7; }
      if (s.paid_until) { var p = diff(s.paid_until); return p <= 5 && p >= -14; }
      return false;
    }).sort(function (a, b) { return Date.parse(a.trial_ends || a.paid_until) - Date.parse(b.trial_ends || b.paid_until); });
    return section('Ulaşman gerekenler', 'Denemesi ya da paketi bitmek üzere olanlar ve yeni bitenler.',
      list.length ? el('ul', { class: 'rows' }, list.map(function (s) { return row(s, true); })) : el('p', { class: 'empty', text: 'Şu an kimse yok.' }));
  }
  function row(s, brief) {
    var info = [state(s)];
    if (!brief) {
      info.push('Kayıt: ' + day(s.created_at, true));
      info.push(s.confirmed ? (s.last_seen ? 'Son giriş: ' + when(diff(s.last_seen)) : 'Hiç giriş yapmadı') : 'E-postasını onaylamadı');
      if (s.people > 1) info.push(s.people + ' kişi');
    }
    return el('li', { class: brief ? 'row brief' : 'row' },
      el('div', { class: 'who' },
        el('p', { class: 'nm' }, el('b', { text: name(s) }), el('span', { class: 'pl ' + s.plan, text: PLAN[s.plan] || s.plan })),
        el('p', { class: 'ml', text: s.email }),
        el('p', { class: 'st', text: info.filter(Boolean).join(' · ') }),
        s.note && el('p', { class: 'nt', text: s.note })),
      el('div', { class: 'ra' },
        brief && s.email && mailLink('b', 'E-posta', s.email),
        el('button', { type: 'button', class: 'b', text: 'Not', 'aria-label': name(s) + ' için not', onclick: function () { noteBox(s); } }),
        s.plan !== 'sahip' && el('button', { type: 'button', class: 'b', text: 'Paket', 'aria-label': name(s) + ' paketini değiştir', onclick: function () { planBox(s); } })));
  }
  function members() {
    var list = el('ul', { class: 'rows' }), more = el('button', { type: 'button', class: 'b', text: 'Daha fazla göster', onclick: function () { shown += 50; fill(); } });
    var empty = el('p', { class: 'empty', text: 'Bu aramaya uyan üye yok.' });
    var F = [['hepsi', 'Hepsi'], ['deneme', 'Denemede'], ['ucretli', 'Ücretli'], ['standart', 'Standart']];
    var chips = el('div', { class: 'chips', role: 'group', 'aria-label': 'Pakete göre süz' }, F.map(function (f) {
      return el('button', { type: 'button', 'data-f': f[0], text: f[1], onclick: function () { filter = f[0]; shown = 20; fill(); } });
    }));
    var search = el('input', { type: 'search', placeholder: 'Dükkan ya da e-posta ara', 'aria-label': 'Üye ara', value: query, oninput: function () { query = search.value; shown = 20; fill(); } });
    function fill() {
      var q = query.trim().toLocaleLowerCase('tr');
      var hits = data.shops.filter(function (s) {
        return (filter === 'hepsi' || s.plan === filter || (filter === 'ucretli' && (s.plan === 'pro' || s.plan === 'plus')))
          && (!q || (name(s) + ' ' + s.email).toLocaleLowerCase('tr').includes(q));
      });
      chips.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.f === filter)); });
      list.replaceChildren.apply(list, hits.slice(0, shown).map(function (s) { return row(s); }));
      empty.hidden = hits.length > 0; more.hidden = hits.length <= shown;
    }
    fill();
    return section('Üyeler', data.total > data.shops.length ? 'En yeni ' + num(data.shops.length) + ' dükkan gösteriliyor.' : null, el('div', { class: 'bar' }, search, chips), list, empty, more);
  }

  // ---------------------------------------------------------------- ziyaretçiler
  function visitors() {
    var total = data.days.reduce(function (a, d) { return a + Number(d.visits); }, 0);
    if (!total) return section('Ziyaretçiler', null, el('p', { class: 'empty', text: 'Henüz ziyaret yok. Sayaç, yeni site yayına girince saymaya başlar.' }));
    return section('Ziyaretçiler', 'Son 30 günde ziyaretlerin %' + Math.round(data.mobile / total * 100) + ' kadarı telefondan.',
      el('dl', { class: 'yol' }, [['Ziyaret', total], ['Yeni üye', data.joined], ['Paket alan', data.bought]].map(function (x) { return el('div', {}, el('dt', { text: x[0] }), el('dd', { text: num(x[1]) })); })),
      chart(),
      el('details', {}, el('summary', { text: 'Günlük tablo' }), el('table', {},
        el('thead', {}, el('tr', {}, ['Gün', 'Ziyaret', 'Açılan sayfa'].map(function (t) { return el('th', { scope: 'col', text: t }); }))),
        el('tbody', {}, data.days.slice().reverse().map(function (d) { return el('tr', {}, el('td', { text: day(d.day + 'T12:00:00Z') }), el('td', { text: num(d.visits) }), el('td', { text: num(d.views) })); })))),
      el('div', { class: 'two' }, ranks('Nereden geldiler', data.sources, function (n) { return n; }), ranks('Hangi sayfaya baktılar', data.pages, function (n) { return SAYFA[n] || n.replace(/^\/rehber\/(.+)\/$/, function (m, x) { return 'Rehber: ' + x.replace(/-/g, ' '); }); })));
  }
  function nice(max) { var s = [5, 10, 20, 30, 40, 60, 80, 100, 150, 200, 300, 400, 600, 800, 1000, 1500, 2000, 3000, 5000, 10000, 20000, 50000, 100000]; return s.find(function (x) { return x >= max; }) || max; }
  function chart() {
    var d = data.days, max = nice(Math.max.apply(null, d.map(function (x) { return Number(x.visits); }))), at = -1;
    var tip = el('div', { class: 'tip', hidden: true });
    var cols = d.map(function (x) { var c = el('i', {}); c.style.height = Number(x.visits) / max * 100 + '%'; return el('div', { class: 'col' }, c); });
    function pick(i) {
      if (at >= 0) cols[at].classList.remove('on');
      at = i; tip.hidden = i < 0;
      if (i < 0) return;
      cols[i].classList.add('on');
      tip.replaceChildren(el('b', { text: num(d[i].visits) + ' ziyaret' }), el('span', { text: day(d[i].day + 'T12:00:00Z') + ' · ' + num(d[i].views) + ' sayfa açıldı' }));
      tip.style.left = Math.min(82, Math.max(18, (i + .5) / d.length * 100)) + '%';
    }
    var plot = el('div', { class: 'plot', tabindex: 0, role: 'img', 'aria-label': 'Son 30 günün günlük ziyaret grafiği. Rakamlar aşağıdaki günlük tabloda.',
      onpointermove: function (e) { var r = plot.getBoundingClientRect(); pick(Math.min(29, Math.max(0, Math.floor((e.clientX - r.left) / r.width * 30)))); },
      onpointerdown: function (e) { var r = plot.getBoundingClientRect(); pick(Math.min(29, Math.max(0, Math.floor((e.clientX - r.left) / r.width * 30)))); },
      onpointerleave: function (e) { if (e.pointerType === 'mouse') pick(-1); }, onblur: function () { pick(-1); },
      onkeydown: function (e) { var k = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0; if (!k) return; e.preventDefault(); pick(at < 0 ? 29 : Math.min(29, Math.max(0, at + k))); } }, cols, tip);
    return el('figure', { class: 'chart' }, el('figcaption', { text: 'Günlük ziyaret' }),
      el('div', { class: 'cw' }, el('div', { class: 'ya', 'aria-hidden': 'true' }, el('span', { text: num(max) }), el('span', { text: '0' })), plot),
      el('div', { class: 'xa', 'aria-hidden': 'true' }, [0, 10, 20, 29].map(function (i) { return el('span', { text: i === 29 ? 'Bugün' : day(d[i].day + 'T12:00:00Z') }); })));
  }
  function ranks(title, list, label) {
    var max = list.length ? Number(list[0].n) : 1;
    return el('div', { class: 'ranks' }, el('h3', { text: title }), el('ol', {}, list.map(function (x) {
      var b = el('i', {}); b.style.width = Math.max(1, Number(x.n) / max * 100) + '%';
      return el('li', {}, el('span', { text: label(x.name) }), el('b', { text: num(x.n) }), el('div', {}, b));
    })));
  }

  function history() {
    var was = function (p, u) { return (PLAN[p] || p) + (u ? ' (' + day(u, true) + ')' : ''); };
    return section('Paket geçmişi', null, data.log.length ? el('ul', { class: 'log' }, data.log.map(function (l) {
      var who = l.name || l.email || 'Silinen hesap';
      return el('li', { class: l.undone ? 'undone' : null }, el('span', { text: day(l.at, true) }),
        el('p', {}, el('b', { text: who }), ' ' + was(l.old_plan, l.old_until) + ' → ' + was(l.new_plan, l.new_until) + (Number(l.amount) ? ' · ' + tl(l.amount) : '') + (l.undone ? ' · Geri alındı' : '')),
        l.can_undo && el('button', { type: 'button', class: 'b', text: 'Geri al', 'aria-label': who + ' işlemini geri al', onclick: function () { undoBox(l, who, was(l.old_plan, l.old_until)); } }));
    })) : el('p', { class: 'empty', text: 'Henüz paket açılmadı.' }));
  }

  // ---------------------------------------------------------------- pencereler
  // Ortak pencere: başlık + içerik + Vazgeç / onay. save() hata metni döndürürse pencere açık kalır.
  function openBox(title, label, body, save) {
    var err = el('p', { class: 'ic-err', role: 'alert', hidden: true });
    var ok = el('button', { type: 'button', class: 'b hot', text: 'Kaydet', onclick: async function () {
      ok.disabled = true; err.hidden = true;
      var fail = await save();
      if (fail) { ok.disabled = false; err.textContent = fail; err.hidden = false; } else box.close();
    } });
    var box = el('dialog', { class: 'box', 'aria-label': label, onclose: function () { box.remove(); }, onclick: function (e) { if (e.target === box) box.close(); } },
      el('div', { class: 'in' }, el('h2', { text: title }), body, err,
        el('div', { class: 'foot' }, el('button', { type: 'button', class: 'b', text: 'Vazgeç', onclick: function () { box.close(); } }), ok)));
    document.body.append(box); box.showModal();
    return ok;
  }
  function noteBox(s) {
    var t = el('textarea', { rows: 4, maxlength: 500, 'aria-label': 'Not', placeholder: 'Örneğin: Arandı, haftaya dönecek' });
    t.value = s.note || '';
    openBox(name(s), 'Not yaz', [el('p', { class: 'st', text: 'Bu notu yalnızca sen görürsün.' }), t], async function () {
      var r = await sb.rpc('admin_set_note', { p_shop: s.id, p_note: t.value });
      if (r.error) return failText(r.error, 'Not kaydedilemedi. İnternetini kontrol edip tekrar dene.');
      s.note = t.value.trim() || null; draw(); toast('Not kaydedildi.');
    });
  }
  function replyBox(t) {
    var a = el('textarea', { rows: 7, maxlength: 3000, 'aria-label': 'Cevabın', placeholder: 'Merhaba, …', oninput: function () { t.draft = a.value; } });
    a.value = t.draft || '';
    openBox(t.name || t.email, 'Cevap yaz', [el('p', { class: 'st', text: t.email + ' · ' + t.subject }), el('p', { class: 'sum msg', text: t.message }), a,
      el('p', { class: 'st', text: 'Sien Destek adıyla e-posta gider, bir kopyası sana gelir.' }),
      mailLink('lnk', 'Kendi e-postamdan yazayım', t.email, 'Sien destek: ' + t.subject)], async function () {
      if (a.value.trim().length < 2) return 'Cevabını yaz.';
      var r = await sb.functions.invoke('destek', { body: { cevap: { id: t.id, metin: a.value } } });
      if (r.error) {
        var j = r.error.context && r.error.context.json ? await r.error.context.json().catch(function () { return null; }) : null;
        return (j && j.error) || "Cevap gitmedi. Destek fonksiyonunun yeni hali Supabase'e yüklenmemiş olabilir.";
      }
      t.done = r.data.isaret; t.draft = ''; draw(); toast(r.data.isaret ? 'Cevabın gönderildi.' : 'Cevabın gönderildi. Mesajı "Cevaplandı" diye işaretle.');
    }).textContent = 'Gönder';
    a.focus();
  }
  function undoBox(l, who, back) {
    openBox('İşlem geri alınsın mı?', 'İşlemi geri al', el('p', { class: 'sum', text: who + ' eski haline döner: ' + back + '.' + (Number(l.amount) ? ' ' + tl(l.amount) + ' gelen paradan düşer.' : '') }), async function () {
      var r = await sb.rpc('admin_undo', { p_id: l.id });
      if (r.error) return failText(r.error, 'Geri alınamadı. İnternetini kontrol edip tekrar dene.');
      await load(); toast(who + ' eski haline döndü.');
    }).textContent = 'Geri al';
  }
  function addMonths(from, n) { // sunucudaki gibi: ay sonu taşarsa ayın son günü
    var d = new Date(from), g = d.getUTCDate(); d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() + n);
    d.setUTCDate(Math.min(g, new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate())); return d;
  }
  function planBox(s) {
    var active = s.paid_until && s.plan === s.raw_plan, paying = s.plan === 'pro' || s.plan === 'plus', left = active ? diff(s.paid_until) : 0;
    var plan = s.raw_plan === 'plus' ? 'plus' : 'pro', months = 1;
    var sum = el('p', { class: 'sum' }), paid = el('input', { type: 'number', inputmode: 'decimal', min: 0, step: 'any' });
    function group(label, items, get, set) {
      var g = el('div', { class: 'seg', role: 'group', 'aria-label': label }, items.map(function (i) { return el('button', { type: 'button', 'data-v': i[0], text: i[1], onclick: function () { set(i[0]); sync(true); } }); }));
      g.sync = function () { g.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.v === String(get()))); }); };
      return g;
    }
    // Süren ücretli pakete deneme açılmaz; zaten Standart olana Standart sunulmaz.
    var plans = [['pro', 'Pro'], ['plus', 'Plus']].concat(paying ? [] : [['deneme', '7 gün deneme']], s.raw_plan === 'standart' ? [] : [['standart', 'Standart']]);
    var gp = group('Paket', plans, function () { return plan; }, function (v) { plan = v; });
    var gm = group('Süre', [[1, '1 ay'], [3, '3 ay'], [6, '6 ay'], [12, '12 ay']], function () { return months; }, function (v) { months = Number(v); });
    var dur = el('div', { class: 'fld' }, el('span', { text: 'Süre' }), gm), money = el('label', { class: 'fld' }, el('span', { text: 'Hesabına gelen para (₺)' }), paid);
    var ok = openBox(name(s), 'Paketi değiştir', [el('p', { class: 'ml', text: s.email }), el('p', { class: 'st', text: ['Şu an ' + PLAN[s.plan], state(s)].filter(Boolean).join(' · ') }),
      el('div', { class: 'fld' }, el('span', { text: 'Paket' }), gp), dur, money, sum], save);
    function sync(fill) {
      gp.sync(); gm.sync();
      dur.hidden = money.hidden = !FIYAT[plan];
      if (FIYAT[plan]) {
        if (fill) paid.value = FIYAT[plan] * months;
        var same = active && s.raw_plan === plan;
        sum.textContent = 'Yeni bitiş: ' + day(addMonths(same ? s.paid_until : data.now, months), true) + '.' + (same ? ' Kalan ' + left + ' günün üstüne eklenir.' : left > 0 ? ' ' + PLAN[s.raw_plan] + ' paketinden kalan ' + left + ' gün iptal olur.' : '');
        ok.textContent = PLAN[plan] + ', ' + months + ' ay ' + (same ? 'uzat' : 'aç');
      } else if (plan === 'deneme') {
        var on = s.plan === 'deneme' && s.trial_ends;
        sum.textContent = 'Yeni bitiş: ' + day((on ? Date.parse(s.trial_ends) : Date.parse(data.now)) + 7 * GUN, true) + '.' + (on ? ' Kalan günlerin üstüne eklenir.' : '') + ' Ücretsizdir.';
        ok.textContent = '7 gün ekle';
      } else {
        sum.textContent = 'Dükkan hemen ücretsiz Standart pakete döner. Kayıtları silinmez.' + (left > 0 ? ' Kalan ' + left + ' gün iptal olur.' : '');
        ok.textContent = "Standart'a al";
      }
    }
    async function save() {
      if (FIYAT[plan] && (paid.value === '' || !(Number(paid.value) >= 0))) return 'Gelen parayı yaz. Ücretsiz açıyorsan 0 yaz.';
      var r = plan === 'deneme' ? await sb.rpc('admin_extend_trial', { p_shop: s.id })
        : await sb.rpc('admin_set_plan', { p_shop: s.id, p_plan: plan, p_months: FIYAT[plan] ? months : null, p_amount: FIYAT[plan] ? Number(paid.value) : null });
      if (r.error) return failText(r.error, 'Paket değişmedi. İnternetini kontrol edip tekrar dene.');
      await load(); toast(name(s) + ': ' + PLAN[r.data.plan] + (r.data.until ? ', bitiş ' + day(r.data.until, true) : ''));
    }
    sync(true);
  }
  function toast(t) { document.querySelectorAll('.toast').forEach(function (x) { x.remove(); }); var e = el('div', { class: 'toast', role: 'status', text: t }); document.body.append(e); setTimeout(function () { e.remove(); }, 5000); }

  (async function () { var r = await sb.auth.getSession(); if (r.data.session) load(); else login(); })();
})();
