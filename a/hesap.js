// Sitedeki Hesap sayfası: hesap aç, giriş yap, şifre yenile, hesap bilgisi.
// Oturum, Sien web uygulamasıyla aynı yerde saklanır: burada giriş yapan, "Sien'i aç" deyince giriş yapmış olur.
(function () {
  var URL = 'https://wcaacqodhsfquhnuhcri.supabase.co';
  var KEY = 'sb_publishable_81piX4cJAU9vbNQrsbDdQw_PU5TF683';
  var sb = window.supabase.createClient(URL, KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'implicit' } });
  var here = location.origin + location.pathname;
  var $ = function (s) { return document.querySelector(s); };
  var views = ['kayit', 'giris', 'sifre', 'yeni', 'onay', 'hesap', 'yukleniyor'];
  var recovery = /type=recovery/.test(location.hash);
  var PLAN = { standart: 'Standart (ücretsiz)', deneme: 'Deneme', pro: 'Pro', plus: 'Plus', sahip: 'Sahip' };

  function show(v) {
    views.forEach(function (x) { var el = document.getElementById('v-' + x) || document.querySelector('[data-view="v-' + x + '"]'); if (el) el.hidden = x !== v; });
    document.querySelectorAll('.atabs button').forEach(function (b) { b.classList.toggle('on', b.dataset.v === v); });
    $('.atabs').hidden = !(v === 'kayit' || v === 'giris');
    msg('');
  }
  function msg(t, ok) { var m = $('#amsg'); m.textContent = t || ''; m.hidden = !t; m.className = 'amsg' + (ok ? ' ok' : ''); }
  function busy(form, on) { form.querySelectorAll('button, input').forEach(function (e) { e.disabled = on; }); }
  function err(e) {
    var m = ((e && (e.code || '')) + ' ' + (e && e.message || '')).toLowerCase();
    if (/invalid login credentials/.test(m)) return 'E-posta ya da şifre hatalı.';
    if (/email not confirmed/.test(m)) return 'E-postanı henüz onaylamadın. Gelen kutuna (ve Spam klasörüne) bak.';
    if (/already.registered|user_already_exists/.test(m)) return 'Bu e-postayla zaten bir hesap var. Giriş yap ya da şifreni yenile.';
    if (/signup.*(disabled|not allowed)|signups not allowed/.test(m)) return 'Yeni kayıt şu an kapalı.';
    if (/weak|password should|at least/.test(m)) return 'Şifre çok zayıf. En az 8 karakter, harf ve rakam kullan.';
    if (/rate.limit|too many|over_email_send_rate/.test(m)) return 'Çok fazla deneme yapıldı. Birkaç dakika sonra tekrar dene.';
    if (/same.password|same_password/.test(m)) return 'Yeni şifre eskisiyle aynı olamaz.';
    if (/fetch|network/.test(m)) return 'İnternet bağlantısı yok gibi görünüyor.';
    return 'İşlem yapılamadı. Biraz sonra tekrar dene.';
  }
  function weak(p) {
    if (p.length < 8) return 'Şifre en az 8 karakter olmalı.';
    if (!/[0-9]/.test(p) || !/[^0-9]/.test(p)) return 'Şifrede hem harf hem rakam olsun.';
    return '';
  }

  async function account(session) {
    show('hesap');
    $('#h-email').textContent = session.user.email || '';
    $('#h-shop').textContent = 'Sien';
    $('#h-plan').textContent = '…';
    $('#h-trial').hidden = true;
    var r = await sb.rpc('my_shop');
    if (r.error) { $('#h-plan').textContent = '—'; return; }
    var s = r.data || {};
    if (s.name) $('#h-shop').textContent = s.name;
    $('#h-plan').textContent = PLAN[s.plan] || s.plan || '—';
    if (s.plan === 'deneme' && s.trial_ends) {
      var d = Math.max(0, Math.ceil((Date.parse(s.trial_ends) - Date.now()) / 86400000));
      $('#h-trial').textContent = d === 0 ? 'Denemen bugün bitiyor.' : 'Denemenin bitmesine ' + d + ' gün kaldı.';
      $('#h-trial').hidden = false;
    } else if (s.paid_until) {
      $('#h-trial').textContent = 'Paketinin bitiş günü: ' + new Date(s.paid_until).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Istanbul' }) + '. Kendiliğinden yenilenmez.';
      $('#h-trial').hidden = false;
    } else if (s.plan === 'standart') {
      $('#h-trial').textContent = 'Ücretsiz pakettesin: ayda 30 sipariş. Siencan, Instagram botu ve etiket Pro\'da.';
      $('#h-trial').hidden = false;
    }
  }

  document.querySelectorAll('a[data-v], .atabs button[data-v]').forEach(function (b) { b.addEventListener('click', function (e) { e.preventDefault(); show(b.dataset.v); }); });

  $('#f-kayit').addEventListener('submit', async function (e) {
    e.preventDefault(); var f = e.target;
    var w = weak(f.sifre.value); if (w) return msg(w);
    if (!f.onay.checked) return msg('Devam etmek için sözleşmeyi onayla.');
    busy(f, true);
    var r = await sb.auth.signUp({ email: f.eposta.value.trim().toLowerCase(), password: f.sifre.value,
      options: { emailRedirectTo: here, data: { kayit: 'site', dukkan: f.dukkan.value.trim().slice(0, 40) } } });
    busy(f, false);
    if (r.error) return msg(err(r.error));
    if (r.data.user && Array.isArray(r.data.user.identities) && r.data.user.identities.length === 0) return msg(err({ code: 'user_already_exists' }));
    if (r.data.session) return account(r.data.session);
    show('onay');
    $('#onay-txt').textContent = f.eposta.value.trim() + ' adresine onay bağlantısı gönderdik. Bağlantıya dokununca hesabın açılır ve 7 günlük denemen başlar. Gelen kutunda yoksa Spam klasörüne de bak.';
  });

  $('#f-giris').addEventListener('submit', async function (e) {
    e.preventDefault(); var f = e.target; busy(f, true);
    var r = await sb.auth.signInWithPassword({ email: f.eposta.value.trim().toLowerCase(), password: f.sifre.value });
    busy(f, false);
    if (r.error) return msg(err(r.error));
    account(r.data.session);
  });

  $('#f-sifre').addEventListener('submit', async function (e) {
    e.preventDefault(); var f = e.target; busy(f, true);
    var r = await sb.auth.resetPasswordForEmail(f.eposta.value.trim().toLowerCase(), { redirectTo: here });
    busy(f, false);
    if (r.error) return msg(err(r.error));
    show('onay');
    $('#onay-txt').textContent = f.eposta.value.trim() + ' bir Sien hesabına aitse şifre yenileme bağlantısı gönderdik.';
  });

  $('#f-yeni').addEventListener('submit', async function (e) {
    e.preventDefault(); var f = e.target;
    var w = weak(f.sifre.value); if (w) return msg(w);
    busy(f, true);
    var r = await sb.auth.updateUser({ password: f.sifre.value });
    busy(f, false);
    if (r.error) return msg(err(r.error));
    recovery = false;
    var s = await sb.auth.getSession();
    if (s.data.session) { await account(s.data.session); msg('Şifren değişti.', true); }
  });

  $('#cikis').addEventListener('click', async function () { await sb.auth.signOut(); show('giris'); });

  sb.auth.onAuthStateChange(function (ev, session) {
    if (ev === 'PASSWORD_RECOVERY') { recovery = true; show('yeni'); }
  });

  (async function start() {
    var h = new URLSearchParams(location.hash.replace(/^#/, ''));
    var bad = h.get('error');
    var s = await sb.auth.getSession();
    if (/access_token|error/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search);
    if (bad) {
      show('giris');
      msg(/expired/i.test(h.get('error_code') + ' ' + h.get('error_description')) ? 'Bağlantının süresi dolmuş. Yeniden iste.' : 'Bağlantı geçersiz. Yeniden iste.');
      return;
    }
    if (recovery && s.data.session) return show('yeni');
    if (s.data.session) return account(s.data.session);
    show(/kayit/.test(location.search + location.hash) ? 'kayit' : 'giris');
  })();
})();
