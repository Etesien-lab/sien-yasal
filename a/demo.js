// Özellik sayfalarındaki telefon içi canlı gösterimler
(() => {
  const scr = document.getElementById('scr');
  if (!scr) return;
  const name = scr.dataset.demo;
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const init = scr.innerHTML;
  let vis = true;
  if ('IntersectionObserver' in window) new IntersectionObserver((es) => { vis = es[0].isIntersecting; }, { threshold: 0.2 }).observe(scr);
  const hidden = () => document.hidden || !vis;

  const q = (s) => scr.querySelector(s);
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  async function wait(ms) { if (still) return; await sleep(ms); while (hidden()) await sleep(300); }
  const el = (x) => (typeof x === 'string' ? q(x) : x);
  async function tap(x) {
    const e = el(x), t = q('#tap'); if (!e || !t || still) return;
    const r = e.getBoundingClientRect(), b = scr.getBoundingClientRect();
    t.style.left = (r.left - b.left + r.width / 2) + 'px';
    t.style.top = (r.top - b.top + r.height / 2) + 'px';
    t.classList.add('on'); await wait(520);
    t.classList.remove('hit'); void t.offsetWidth; t.classList.add('hit');
    e.classList.add('pressed'); await wait(200); e.classList.remove('pressed');
  }
  const untap = () => { const t = q('#tap'); t && t.classList.remove('on'); };
  async function type(x, text, sp = 55) {
    const i = el(x); if (!i) return;
    const f = i.closest('.fld'); f && f.classList.add('typing');
    if (still) { i.textContent = text; } else { i.textContent = ''; for (const ch of text) { i.textContent += ch; await wait(sp); } }
    f && f.classList.remove('typing');
  }
  const cap = (n) => document.querySelectorAll('#cap span').forEach((s, i) => s.classList.toggle('on', i === n));
  const on = (s, v = true) => { const e = el(s); e && e.classList.toggle('on', v); };
  async function toast(t, ms = 2000) { const e = q('#toast'); if (!e) return; e.querySelector('span').textContent = t; e.classList.add('on'); await wait(ms); if (!still) e.classList.remove('on'); }
  const fmt = (n) => '₺' + Math.round(n).toLocaleString('tr-TR');
  async function count(s, a, b, ms) {
    const e = q(s); if (still) { e.textContent = fmt(b); return; }
    const t0 = performance.now();
    await new Promise((res) => { const f = (t) => { const k = Math.min(1, (t - t0) / ms), v = a + (b - a) * (1 - Math.pow(1 - k, 3)); e.textContent = fmt(v); k < 1 ? requestAnimationFrame(f) : res(); }; requestAnimationFrame(f); });
  }
  const scrollEnd = (box) => { if (box) box.scrollTop = box.scrollHeight; };
  const CK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>';
  const BOT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M15 13v2M9 13v2"/></svg>';
  const row = (id, n, p, due, no, ch, pr, tag, cls) => `<div class="lrow new hl" id="${id}"><div><b>${n}</b><small>${p}</small><small>${due} · ${no} · ${ch}</small></div><div class="rt"><b>${pr}</b><span class="tag ${cls}">${tag}</span></div></div>`;
  const setTag = (e, t, c) => { const g = el(e); if (g) { g.textContent = t; g.className = 'tag ' + c; } };

  // Sohbet yardımcıları
  const chat = () => q('#chat');
  const add = (h) => { chat().insertAdjacentHTML('beforeend', h); scrollEnd(chat().parentElement); };
  async function think(h, ms = 1100) { add('<div class="bub l dots" id="dt"><i></i><i></i><i></i></div>'); await wait(ms); const d = q('#dt'); d && d.remove(); add(h); }

  const S = {
    async siparisler() {
      await wait(700); await tap('#fab'); on('#sh'); untap(); await wait(450);
      await type('#f1 i', 'Zeynep Arslan'); await type('#f2 i', 'Çikolatalı pasta'); await type('#f3 i', '₺1.250'); await type('#f4 i', 'Cumartesi');
      await tap('#save'); on('#sh', false); untap(); await wait(350);
      q('#ol').insertAdjacentHTML('afterbegin', row('n1', 'Zeynep Arslan', 'Çikolatalı pasta', '3 gün kaldı', 'S-1009', 'Instagram', '₺1.250', 'Yeni', 'blue'));
      q('#cAll').textContent = '5'; q('#cNew').textContent = '3';
      await toast('Sipariş kaydedildi · S-1009', 1500);
      cap(1); await wait(300); await tap('#n1'); on('#dv'); untap(); await wait(800);
      const st = (k) => scr.querySelectorAll('#stp span').forEach((s, i) => { s.classList.toggle('on', i < k); s.classList.toggle('cur', i === k); });
      await tap('#adv'); st(1); setTag('#dtag', 'Üretimde', 'org'); q('#advt').textContent = 'Hazır olarak işaretle'; untap(); await wait(1100);
      await tap('#adv'); st(2); setTag('#dtag', 'Hazır', 'grn'); q('#advt').textContent = 'Kargoya ver'; untap();
      cap(2); await toast('Zeynep\'e "Siparişin hazır" maili gitti', 2400);
      cap(3); await tap('#dv .bk'); on('#dv', false); untap(); setTag('#n1 .tag', 'Hazır', 'grn'); q('#cNew').textContent = '2'; await wait(2200);
    },
    async siencan() {
      const say = async (t) => { await tap('#cin'); untap(); await type('#cin', t, 45); await tap('#snd'); untap(); q('#cin').textContent = ''; add(`<div class="bub r">${t}</div>`); };
      await wait(700); await say('Bu ay ne kazandım?');
      await think('<div class="bub l card"><b>Aralık özeti</b><div class="kv"><span>Ciro</span><b>₺11.303</b></div><div class="kv"><span>Gider</span><b>−₺2.219</b></div><div class="kv"><span>Net kar</span><b style="color:var(--ok)">₺9.083</b></div><div class="kv"><span>Ay sonu tahmini</span><b>~₺27.481</b></div></div>');
      await wait(1900); cap(1); await say("Yarın 10'da kargoyu hatırlat");
      await think('<div class="bub l">Hallettim. Yanlışsa "Geri al"a bas.</div>'); add(`<div class="undo"><span style="display:flex;gap:6px;align-items:center">${CK}Kargo · yarın 10:00</span><u>Geri al</u></div>`);
      await wait(1900); cap(2); await say('Geciken siparişim var mı?');
      await think('<div class="bub l">1 sipariş gecikti: <b>Ayşe Kaya</b> · Doğum günü pastası (S-1006). Bugün teslim etmeyi unutma.</div>');
      await wait(2400);
    },
    async instagram() {
      await wait(600); on('#nt'); await wait(1800); on('#nt', false);
      add('<div class="bub l">Merhaba, doğum günü pastası yapıyor musunuz? Fiyat alabilir miyim?</div>'); await wait(600);
      cap(1); await think('<div class="bub r">Merhaba! Evet yapıyoruz. Pastalarımız ₺1.250\'den başlıyor. Kaç kişilik düşünüyorsunuz?</div>', 900);
      add(`<div class="botnote">${BOT}Bot 2 saniyede cevap verdi · sen uyuyordun</div>`);
      await wait(1500); add('<div class="bub l">8 kişilik, cumartesiye yetişir mi?</div>');
      await think('<div class="bub r">Cumartesi için yerimiz var. Sipariş için adınızı ve telefonunuzu yazar mısınız?</div>', 900);
      await wait(700); await toast('Konuşma sabah Sien\'de seni bekliyor', 1900);
      cap(2); q('#ntb').textContent = 'Instagram · yeni yorum'; q('#nts').textContent = 'zeynep.art: fiyatı ne kadar?'; on('#nt'); await wait(1500); on('#nt', false); on('#pv'); await wait(800);
      await tap('#hrt'); q('#hrt').classList.add('on'); q('#lk').textContent = '129 beğenme'; untap(); await wait(500);
      q('#cms').insertAdjacentHTML('beforeend', '<div class="cm"><b>zeynep.art</b> fiyatı ne kadar?</div>'); await wait(1100);
      q('#cms').insertAdjacentHTML('beforeend', '<div class="cm rep"><b>atolyebal</b><span class="bt">BOT</span> Merhaba! Fiyat ve detayları DM\'den gönderdik.</div>');
      await wait(2600);
    },
    async etiket() {
      await wait(700); await tap('#pl'); q('#q1').textContent = '2'; await wait(250); await tap('#pl'); q('#q1').textContent = '3'; untap(); await wait(500);
      cap(1); await tap('#paper'); q('#ppt').textContent = 'Özel ölçü'; await wait(300);
      await tap('#w'); untap(); await type('#w i', '62', 140); await tap('#h'); untap(); await type('#h i', '29', 140); await wait(500);
      cap(2); await tap('#prt'); untap();
      const lb = scr.querySelectorAll('.lb'); for (let i = 0; i < 5; i++) { lb[i].classList.add('on', 'pop'); await wait(240); }
      await toast('5 etiket yazıcıya gönderildi', 2400); await wait(800);
    },
    async stok() {
      await wait(900); const k = q('#kur');
      k.querySelector('em').textContent = '12 m'; k.querySelector('.sbarx i').style.setProperty('--w', '22%'); await wait(1000);
      cap(1); k.classList.add('low'); k.querySelector('em').classList.add('low'); on('#nt'); await wait(2000); on('#nt', false);
      await tap('#kur'); untap(); await toast('Kurdele alışveriş listesine eklendi', 1800);
      cap(2); await tap('#fab'); on('#sh'); untap(); await wait(400);
      await type('#f1 i', 'Pasta kutusu'); await type('#f2 i', '50 adet'); await type('#f3 i', '20 adet');
      await tap('#save'); on('#sh', false); untap();
      q('#sl').insertAdjacentHTML('afterbegin', '<div class="srow" style="animation:slideIn .5s both;background:#fff7f1;border-radius:12px"><div class="t"><span>Pasta kutusu</span><em>50 adet</em></div><div class="sbarx"><i style="--w:90%"></i></div><small>en az 20 adet</small></div>');
      q('#mc').textContent = '6'; await toast('Malzeme eklendi', 1600); await wait(1200);
    },
    async kazanc() {
      await wait(500);
      scr.querySelectorAll('#fb i').forEach((b, i) => setTimeout(() => { b.style.height = b.dataset.h + '%'; }, still ? 0 : i * 70));
      await count('#net', 0, 9083, 1400); await wait(600);
      cap(1); scr.querySelectorAll('.ch .meter i').forEach((m) => { m.style.width = m.dataset.w + '%'; }); await wait(1700);
      cap(2); await tap('#fab'); on('#sh'); untap(); await wait(400);
      await type('#f1 i', 'Fuar satışı'); await type('#f2 i', '₺1.200');
      await tap('#save'); on('#sh', false); untap(); q('#xin').style.display = 'flex';
      await count('#net', 9083, 10283, 900); await toast('Gelir eklendi, net kar güncellendi', 2200); await wait(800);
    },
    async 'pazar-yerleri'() {
      await wait(700); await tap('#tbtn'); on('#sh'); untap(); await wait(400);
      await type('#f1 i', '100200'); await type('#f2 i', '••••••••••••', 35); await type('#f3 i', '••••••••••••', 35);
      await tap('#save'); on('#sh', false); untap();
      setTag('#tst', 'Bağlı', 'grn'); q('#tinfo').style.display = 'block'; q('#tbtn').style.display = 'none';
      await toast('Trendyol bağlandı', 1600);
      cap(1); await wait(500); on('#nt'); q('#tcnt').textContent = '1'; await wait(1800); on('#nt', false); on('#ov'); await wait(600);
      q('#ol').insertAdjacentHTML('afterbegin', row('t1', 'Deniz Koç', 'Keten elbise · M', '3 gün kaldı', 'S-1010', 'Trendyol', '₺1.450', 'Yeni', 'blue'));
      await wait(1800);
      cap(2); setTag('#t1 .tag', 'Kargoda', 'gry'); await toast("Trendyol'da kargoya verildi, Sien'de de güncellendi", 2600); await wait(600);
    },
    async ekip() {
      await wait(700); await tap('#add'); on('#sh'); untap(); await wait(400);
      await type('#f1 i', 'ali@dukkan.com');
      cap(1); await tap('#rl'); q('#rlt').textContent = 'Çalışan'; untap(); await wait(400); await tap('#save'); on('#sh', false); untap();
      q('#pl').insertAdjacentHTML('beforeend', '<div class="person" style="animation:slideIn .5s both"><div><b>ali@dukkan.com</b><small>Davet gönderildi</small></div><span class="role">Çalışan</span></div>');
      q('#cnt').textContent = '2 / 3'; await toast("Ali'ye davet gönderildi", 1800);
      cap(2); const p = q('#perm'); p.style.display = 'block'; p.style.animation = 'slideIn .5s both'; await wait(3000);
    },
  };

  async function loop() {
    for (;;) {
      scr.innerHTML = init; cap(0);
      await wait(400);
      try { await S[name](); } catch (e) { console.error(e); return; }
      untap();
      if (still) return;
      await wait(2400);
    }
  }
  if (S[name]) loop();
})();
