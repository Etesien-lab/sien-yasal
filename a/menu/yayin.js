/* Menüyü yayınlama: hesap, fotoğrafları yükleme, sunucuya yazma, onayın durumu. İlk menüyü Sien onaylar, sonraki değişiklikler hemen yayına girer. Taslağı duzenle.js tutar, buraya "d" ile gelir.
   Kurallar sunucuda (supabase/migrations/20261231150000_menu.sql); buradaki denetimler yalnızca erken uyarır. */
(function () {
  const KITAPLIK = new URL('../supabase.js', document.currentScript.src).href, DEPO = 'menu-gorselleri', BEKLE = 'sien-qr-yayin';
  const { SUNUCU, ANAHTAR, oku, depo, cagir, ornekMi, telefon } = window.SienMenu, $ = (s, k = document) => k.querySelector(s), $$ = (s, k = document) => [...k.querySelectorAll(s)];

  // Taslağın yayındakinden farkı: aynı içerik aynı özeti verir. Yüklenmemiş fotoğrafın yalnız sonuna bakılır, yazarken takılmasın.
  const kisa = (f) => f.startsWith('data:') ? f.length + f.slice(-60) : f;
  function ozet(m) {
    const s = JSON.stringify([m.sablon, m.renk, m.yazi, m.ad, m.soz, kisa(m.logo), kisa(m.kapak), m.siparis, m.wa, m.link, m.gruplar.map((g) => [g.ad, g.urunler.filter((u) => u.ad.trim()).map((u) => [u.ad, u.fiyat, kisa(u.foto), u.not, u.icerik, u.kalori, u.yok])])]);
    let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36) + s.length;
  }
  const RET = { dogrulama: 'Linkini Instagram profilinde göremedik', telefon: 'Telefondan sana ulaşamadık', gorsel: 'Fotoğraflardan biri uygun değil', yazi: 'Yazılardan biri uygun değil' };
  function neden(e) {
    const m = `${e?.code || ''} ${e?.message || ''} ${e?.statusCode || ''}`.toLowerCase();
    if (e?.code === 'P0001' || e?.code === '42501' && /yönetici|hesap/i.test(e.message)) return e.message + '.';
    if (/invalid login/.test(m)) return 'E-posta ya da şifre hatalı.';
    if (/already.registered|user_already_exists/.test(m)) return 'Bu e-postayla zaten hesabın var, giriş yap.';
    if (/not confirmed/.test(m)) return 'E-postanı henüz onaylamadın.';
    if (/weak|password should|at least/.test(m)) return 'Şifre çok zayıf, daha uzun bir tane yaz.';
    if (/rate|too many/.test(m)) return 'Çok denendi, birkaç dakika sonra tekrar dene.';
    if (/row-level|exceeded|too large|413/.test(m)) return 'Fotoğraf yüklenemedi, birkaçını silip tekrar dene.';
    if (/fetch|network|load failed|yüklenemedi/.test(m)) return 'İnternet bağlantın yok gibi görünüyor.';
    return 'Olmadı, biraz sonra tekrar dene.';
  }

  window.SienYayin = function (d) {
    const H = $('#q-hesap'), S = $('#q-soru'), D = $('#q-dogrula');
    let sb = null, yukleniyor = null, hesap = null, mesgul = '', bekleyen = null; // bekleyen: onay postası beklenen e-posta ve şifre, yalnız bellekte

    // ---- bağlantı: kütüphane ancak gerekince yüklenir
    function baglan() {
      return yukleniyor ||= new Promise((ok, hata) => { const s = document.createElement('script'); s.src = KITAPLIK; s.onload = ok; s.onerror = () => { yukleniyor = null; hata(new Error('yüklenemedi')); }; document.head.append(s); })
        .then(() => { sb ||= window.supabase.createClient(SUNUCU, ANAHTAR, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'implicit' } }); });
    }
  // İki sekme aynı anda yayınlamasın (onay postası ikinci bir sekme açar)
    const kilit = (is) => navigator.locks ? navigator.locks.request('sien-qr-menu', is) : is();
    const oturum = async () => { await baglan(); return (await sb.auth.getSession()).data.session; };
    const sor = async (ad, govde) => { const r = await sb.rpc(ad, govde); if (r.error) throw r.error; return r.data; };

    // ---- soru: "evet" ya da "hayır" ile kapanır, vazgeçilirse boş döner
    function soru(baslik, evet, hayir) {
      return new Promise((ok) => {
        $('h2', S).textContent = baslik; const [e, h] = $$('button[value]', S); e.textContent = evet; h.textContent = hayir;
        S.returnValue = ''; S.onclose = () => ok(S.returnValue); S.showModal();
      });
    }

    // bekliyor: ilk menü onay bekliyor. ret: geri çevrilme sebebi
    const durum = (y) => ({ link: y.link, zaman: y.updated_at, acik: y.published && y.live, bekliyor: y.waiting, ret: y.rejected || '' });

    // ---- sunucudaki menü ile buradaki taslağı buluşturur. false: kullanıcı vazgeçti ya da yayındakini açtı
    async function eslesir() {
      hesap = await sor('my_menu'); const m = d.al(), y = hesap.menu;
      urunler().catch(() => { /* ürünler gelmezse elle yazılır */ });
      if (m.klasor && m.klasor !== hesap.shop) { d.koy(null); if (y) yayindaki(); return false; } // başka hesabın taslağı
      if (!y) { m.yayin = null; return true; }
      if (!m.kendi) { yayindaki(); return false; }
      if (m.yayin && Date.parse(m.yayin.zaman) === Date.parse(y.updated_at)) { m.yayin = { ...durum(y), ozet: m.yayin.ozet }; return true; }
      const c = await soru('Yayında bir menün var', 'Yayındakini aç', 'Buradakiyle değiştir');
      if (c === 'evet') { yayindaki(); return false; }
      if (c !== 'hayir') return false;
      m.klasor = hesap.shop; m.link = y.link; m.yayin = { ...durum(y), ozet: '' }; return true;
    }
    function yayindaki() {
      const y = hesap.menu, m = { ...oku(y.content), kendi: true, klasor: hesap.shop, link: y.link };
      m.yayin = { ...durum(y), ozet: ozet(m) }; d.koy(m);
    }

    // ---- fotoğraflar: yüklenen her biri hemen taslağa yazılır, yarıda kalırsa kaldığı yerden sürer
    async function yukle(m, ilerle) {
      const is = [[m, 'logo'], [m, 'kapak'], ...m.gruplar.flatMap((g) => g.urunler.map((u) => [u, 'foto']))].filter(([o, k]) => o[k]);
      for (const [o, k] of is) if (/^[a-z]+$/.test(o[k])) o[k] = ''; // örnek fotoğraf yayına girmez
      const yeni = is.filter(([o, k]) => o[k].startsWith('data:')); let n = 0;
      m.klasor = hesap.shop; depo(m.klasor);
      const sira = [...yeni]; ilerle(0, yeni.length);
      await Promise.all(Array.from({ length: Math.min(3, sira.length) }, async () => {
        for (let x; (x = sira.shift());) {
          const [o, k] = x, ham = o[k], b = await (await fetch(ham)).blob(), uz = { 'image/webp': 'webp', 'image/png': 'png' }[b.type] || 'jpg';
          const ad = [...crypto.getRandomValues(new Uint8Array(10))].map((t) => (t % 36).toString(36)).join('') + Date.now().toString(36) + '.' + uz;
          const r = await sb.storage.from(DEPO).upload(`${m.klasor}/${ad}`, b, { contentType: b.type, cacheControl: '31536000' });
          if (r.error) { sira.length = 0; throw r.error; }
          if (o[k] === ham) o[k] = ad; // bu sırada değiştirildiyse yenisi kalsın
          ilerle(++n, yeni.length);
        }
      }));
    }
    // Menüde artık olmayan dosyalar depodan silinir; olmazsa bir sonraki yayında silinir.
    async function supur(m) {
      const var_ = new Set([m.logo, m.kapak, ...m.gruplar.flatMap((g) => g.urunler.map((u) => u.foto))]);
      const r = await sb.storage.from(DEPO).list(m.klasor, { limit: 1000 }), fazla = (r.data || []).filter((f) => f.id && !var_.has(f.name)).map((f) => `${m.klasor}/${f.name}`);
      if (fazla.length) await sb.storage.from(DEPO).remove(fazla);
    }

    // ---- eksikler: engel olan varsa yayınlanmaz
    function eksik() {
      const m = d.al(), u = m.gruplar.flatMap((g) => g.urunler).filter((x) => x.ad.trim());
      if (!m.ad.trim() || ornekMi(0, m.ad)) return ['Dükkanının adı yok.', true];
      if (u.some((x) => x.id[0] === 'o')) return ['Örnek ürünler duruyor.', true];
      if (!u.length) return ['Menünde ürün yok.', true];
      return [m.kapak, ...u.map((x) => x.foto)].some((f) => /^[a-z]+$/.test(f)) ? ['Örnek fotoğraflar duruyor.', false] : ['', false];
    }

    async function yayinla() {
      if (mesgul) return;
      const [yazi, engel] = eksik(); if (engel) { d.de(yazi); return; }
      const m = d.al(); if (m.link.length < 3) { d.git('qr'); $('#q-link').focus(); return; }
      mesgul = 'Bağlanıyor'; ciz();
      try {
        if (!await oturum()) { girisAc(true); return; }
        await kilit(async () => {
          const k = d.kayitli(); if (k?.yayin && k.yayin.zaman !== m.yayin?.zaman) { d.koy(k); d.git('qr'); return; } // öteki sekme yayınladı
          if (!await eslesir()) return;
          if (!hesap.admin) throw { code: 'P0001', message: 'Menüyü yalnızca yönetici yayınlar' };
          let kanit = null; if (!hesap.menu?.verified && !(hesap.menu?.proof && !hesap.menu.rejected)) { mesgul = ''; ciz(); kanit = await dogrula(); if (!kanit) return; }
          await yukle(m, (n, t) => { mesgul = t ? `Fotoğraflar ${n}/${t}` : 'Yayınlanıyor'; ciz(); d.kaydet(); });
          mesgul = 'Yayınlanıyor'; ciz();
          const o = ozet(m), r = await sor('menu_save', { p_link: m.link, p_content: JSON.parse(JSON.stringify(m, (_, v) => typeof v === 'string' && v.startsWith('data:') ? '' : v)), ...(kanit && { p_proof: kanit }) });
          hesap = await sor('my_menu'); m.yayin = { ...durum(hesap.menu), zaman: r.updated_at, ozet: o };
          d.yaz(); if (r.waiting) { d.git('qr'); haber(); } else d.de('Menün güncellendi.');
          supur(m).catch(() => { /* bir sonraki yayında silinir */ });
        });
      } catch (e) {
        if (/\blink/i.test(e?.message || '') && e.code === 'P0001') { linkSorun = { link: m.link, yazi: e.message + '.' }; d.git('qr'); $('#q-link').focus(); } else d.de(neden(e));
      } finally { mesgul = ''; d.kumanda(); }
    }
    // Sien'e "onay bekleyen menü var" postası; gitmezse menü panelde yine görünür
    const haber = () => sb.functions.invoke('destek', { body: { menu: 'bekliyor' } }).catch(() => { /* panelde görünür */ });

    // ---- dükkanın kanıtı: Instagram adı ya da dükkanın telefonu. Vazgeçilirse boş döner
    function dogrula() {
      return new Promise((ok) => {
        const f = $('form', D), eski = hesap.menu?.proof || ''; let tel = /^\d/.test(eski), son = '';
        const kur = () => { $('span', f).textContent = tel ? 'Dükkanın telefonu' : 'Instagram adın'; f.kanit.type = tel ? 'tel' : 'text'; f.kanit.value = tel === /^\d/.test(eski) ? eski : ''; $('#q-oteki').textContent = tel ? 'Instagram ile doğrula' : 'Instagram\'ım yok'; $('.qhata', f).hidden = true; f.kanit.focus(); };
        $('#q-oteki').onclick = () => { tel = !tel; kur(); };
        f.onsubmit = (o) => {
          o.preventDefault(); const h = f.kanit.value.trim(), k = tel ? telefon(h) : '@' + h.toLowerCase().replace(/^.*instagram\.com\//, '').replace(/[/?].*$/, '').replace(/^@/, '');
          if (tel ? !k : !/^@[a-z0-9._]{1,30}$/.test(k)) { $('.qhata', f).textContent = tel ? 'Telefon eksik görünüyor.' : 'Instagram adını yaz.'; $('.qhata', f).hidden = false; f.kanit.focus(); return; }
          son = k; D.close();
        };
        D.onclose = () => ok(son); D.showModal(); kur();
      });
    }
    async function kaldir() {
      if (await soru('Yayından kalksın mı?', 'Kaldır', 'Vazgeç') !== 'evet') return;
      try { if (!await oturum()) { girisAc(false); return; } await sor('menu_publish', { p_on: false }); d.al().yayin.acik = false; d.yaz(); d.kumanda(); d.de('Menün yayından kalktı.'); } catch (e) { d.de(neden(e)); }
    }

    // ---- hesap penceresi
    let sonra = false; // giriş bitince yayınlansın mı
    const hata = (t) => { const p = $('.qhata', $('form:not([hidden])', H)); p.textContent = t; p.hidden = !t; };
    function bak(v) { for (const f of $$('form', H)) { f.hidden = f.dataset.v !== v; } hata(''); $(`[data-v=${v}] input`, H)?.focus(); }
    function girisAc(yayin) { sonra = yayin; mesgul = ''; ciz(); bak(yayin ? 'kayit' : 'giris'); if (!H.open) H.showModal(); $('form:not([hidden]) input', H)?.focus(); }
    async function girildi(soz) {
      bekleyen = null; H.close(); const y = sonra; sonra = false; try { localStorage.removeItem(BEKLE); } catch { /* depolama kapalı */ }
      if (y) { await yayinla(); return; }
      try { await eslesir(); d.kumanda(); if (soz) d.de(soz); } catch (e) { d.de(neden(e)); }
    }
    async function gonder(o) {
      o.preventDefault(); const f = o.target, v = f.dataset.v, dg = $('.qana', f), eposta = (f.eposta?.value || bekleyen?.eposta || '').trim().toLowerCase(), sifre = f.sifre?.value || bekleyen?.sifre;
      if (v === 'kayit' && (sifre.length < 8 || !/\d/.test(sifre) || !/\D/.test(sifre))) { hata('Şifre en az 8 karakter olsun, içinde harf ve rakam bulunsun.'); f.sifre.focus(); return; }
      if (v === 'kayit' && !f.onay.checked) { hata('Devam etmek için sözleşmeyi onayla.'); f.onay.focus(); return; }
      dg.disabled = true; hata('');
      try {
        await baglan();
        if (v === 'kayit') {
          const r = await sb.auth.signUp({ email: eposta, password: sifre, options: { emailRedirectTo: location.origin + location.pathname, data: { kayit: 'site', dukkan: d.al().ad.trim().slice(0, 40) } } });
          if (r.error) throw r.error;
          if (r.data.user?.identities?.length === 0) throw { code: 'user_already_exists' };
          if (r.data.session) { await girildi(); return; }
          bekleyen = { eposta, sifre }; try { localStorage.setItem(BEKLE, '1'); } catch { /* depolama kapalı */ }
          $('#q-posta').textContent = eposta; bak('onay');
        } else {
          const r = await sb.auth.signInWithPassword({ email: eposta, password: sifre });
          if (r.error) { if (/not confirmed/i.test(r.error.message) && v === 'giris') { bekleyen = { eposta, sifre }; $('#q-posta').textContent = eposta; bak('onay'); return; } throw r.error; }
          await girildi();
        }
      } catch (e) {
        if (/already/.test(`${e.code} ${e.message}`)) { bak('giris'); $('[data-v=giris]', H).eposta.value = eposta; }
        hata(neden(e));
      } finally { dg.disabled = false; }
    }
    H.addEventListener('submit', gonder);
    for (const x of [H, S, D]) x.addEventListener('click', (o) => { if (o.target === x || o.target.closest('.qkapat')) x.close(); });
    H.addEventListener('click', async (o) => {
      const b = o.target.closest('[data-gv],#q-tekrar'); if (!b) return;
      if (b.dataset.gv) { const e = $('form:not([hidden])', H).eposta?.value; bak(b.dataset.gv); const y = $('form:not([hidden])', H).eposta; if (y && e) y.value = e; return; }
      b.disabled = true; const r = await sb.auth.resend({ type: 'signup', email: bekleyen.eposta, options: { emailRedirectTo: location.origin + location.pathname } }); hata(r.error ? neden(r.error) : 'Yeniden gönderdik.'); setTimeout(() => { b.disabled = false; }, 30000);
    });
    // Postadan dönünce kendiliğinden girer: onay başka tarayıcıda açılmış olabilir.
    let son = 0;
    document.addEventListener('visibilitychange', async () => {
      if (document.hidden || Date.now() - son < 4000) return; son = Date.now();
      if (sb && hesap && d.al().yayin?.bekliyor && !mesgul && !document.querySelector('dialog[open]')) { try { if (await oturum() && await eslesir()) { d.yaz(); d.kumanda(); } } catch { /* sonraki dönüşte yeniden bakılır */ } }
      if (!bekleyen || !H.open) return;
      const r = await sb.auth.signInWithPassword({ email: bekleyen.eposta, password: bekleyen.sifre }); if (!r.error && bekleyen) girildi();
    });

    // ---- Sien'deki ürünler menüye
    let liste = [];
    async function urunler() {
      const r = await sb.from('products').select('name,category,price').eq('active', true).eq('archived', false).order('category').order('name').limit(200);
      const adlar = new Set(d.al().gruplar.flatMap((g) => g.urunler.map((u) => u.ad.toLocaleLowerCase('tr')))); liste = (r.data || []).filter((u) => !adlar.has(u.name.toLocaleLowerCase('tr')));
      const b = $('#q-sien'); b.hidden = !liste.length; b.textContent = `Sien'deki ${liste.length} ürünümü ekle`;
    }
    $('#q-sien').onclick = () => { d.urunEkle(liste.map((u) => ({ bolum: u.category || '', ad: u.name, fiyat: Number(u.price) ? Number(u.price).toLocaleString('tr-TR', { maximumFractionDigits: 2 }) : '' }))); $('#q-sien').hidden = true; };

    // ---- QR ekranı ve alttaki düğme
    let linkSorun = null, linkZaman; // sunucunun beğenmediği link ve sebebi
    // Link dolu mu, hesap açmadan önce söylenir. Addan gelen link doluysa sonuna sayı eklenir.
    function linkBak() {
      clearTimeout(linkZaman); const l = d.al().link; if (!d.al().kendi || l.length < 3 || l === d.al().yayin?.link || linkSorun?.link === l) return;
      linkZaman = setTimeout(async () => {
        try {
          let ad = l, y = ''; for (let i = 2; i < 7; i++) { y = hesap ? await sor('menu_link_check', { p_link: ad }) : await cagir('menu_link_check', { p_link: ad }); if (!y || d.linkElle()) break; ad = l.slice(0, 27) + '-' + i; }
          if (d.al().link !== l) return; if (y) linkSorun = { link: l, yazi: y + '.' }; else if (ad !== l) d.al().link = ad; d.kumanda(); d.kaydet();
        } catch { /* yayınlarken yeniden bakılır */ }
      }, 400);
    }
    function ciz() {
      const m = d.al(), y = m.yayin, acik = !!y?.acik, bekliyor = !!y?.bekliyor, kirli = (acik || bekliyor) && ozet(m) !== y.ozet, [yazi] = eksik(), kapali = !!hesap?.menu?.closed, hazir = acik && m.link === y.link;
      $('#q-ornek').hidden = !yazi; $('#q-ornek span').textContent = yazi; 
      const lh = m.link.length < 3 ? 'En az 3 harf yaz.' : linkSorun?.link === m.link ? linkSorun.yazi : ''; $('#q-linkhata').textContent = lh; $('#q-linkhata').hidden = !lh;
      const a = $('#q-yayin'); a.hidden = kapali || (acik || bekliyor) && !kirli && !y.ret; a.textContent = mesgul || (y?.ret || bekliyor ? 'Yeniden gönder' : acik ? 'Değişiklikleri yayınla' : 'Menümü yayınla'); a.toggleAttribute('aria-busy', !!mesgul);
      $('#q-indir').hidden = kapali || !hazir; $('#q-indir').classList.toggle('iki', kirli); $('#q-hazir').hidden = kapali || !hazir; $('#q-kapali').hidden = !kapali; $('#q-ac').href = '../m/?' + (y?.link || '');
      $('#q-bas').textContent = kapali ? 'Menün kapalı' : acik ? 'Menün yayında' : bekliyor ? 'Onay bekliyor' : y?.ret ? 'Onaylanmadı' : 'QR\'ın hazır';
      const sz = kapali ? '' : y?.ret ? RET[y.ret === 'dogrulama' && /^\d/.test(hesap?.menu?.proof || '') ? 'telefon' : y.ret] : bekliyor && hesap?.menu?.proof?.[0] === '@' ? 'Linkini Instagram profiline ekle' : ''; $('#q-durum').hidden = !sz; $('#q-durum span').textContent = sz; $('#q-durum button').hidden = !bekliyor;
      const n = hesap?.menu?.total; $('#q-sayi').hidden = !acik || !n; $('#q-sayi').textContent = n ? `Bugün ${hesap.menu.today}, toplam ${n.toLocaleString('tr-TR')} kez açıldı` : '';
      const k = $('.qkum .qana'); k.textContent = mesgul || (kirli ? 'Yayınla' : 'QR\'ını al'); k.toggleAttribute('aria-busy', !!mesgul); if (kirli) delete k.dataset.gitEkran; else k.dataset.gitEkran = 'qr';
      $('#q-gir').hidden = !!hesap;
    }
    $('#q-yayin').onclick = yayinla; $('.qkum .qana').addEventListener('click', (o) => { if (!o.currentTarget.dataset.gitEkran) yayinla(); });
    $('#q-durum button').onclick = () => $('#q-kopya').click(); $('#q-kaldir').onclick = kaldir; $('#q-gir').onclick = () => girisAc(false);

    // ---- açılış: postadaki bağlantıdan dönüldüyse ya da zaten giriş yapılmışsa
    let donus = /access_token=|error_code=/.test(location.hash);
    async function basla() {
      let var_ = false; try { var_ = Object.keys(localStorage).some((k) => /^sb-[a-z0-9]+-auth-token$/.test(k)); } catch { /* depolama kapalı */ }
      if (!donus && !var_) return;
      const bozuk = /error_code=/.test(location.hash); let geldi = false;
      try {
        const s = await oturum(); if (donus) { donus = false; history.replaceState(null, '', location.pathname); d.git(d.al().kendi ? 'qr' : 'sablon'); geldi = true; }
        if (!s) { if (bozuk) d.de('Bağlantının süresi dolmuş. Giriş yap, yenisini gönderelim.'); return; }
        let bekliyor = false; try { bekliyor = localStorage.getItem(BEKLE) === '1'; } catch { /* depolama kapalı */ }
        sonra = geldi && bekliyor && d.al().kendi;
        await girildi(geldi && !d.al().kendi ? 'Onaylandı, önceki sayfaya dön.' : '');
      } catch (e) { if (donus || geldi) d.de(neden(e)); }
    }
    return { ciz, basla, linkBak, bekle: () => donus };
  };
})();
