for (const D of document.querySelectorAll('.demo3')) {
  {
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const P = D.querySelector('.panel3'), M = P.querySelector('.pmain3'), SIDE = P.querySelector('.pside3');
    const cur = P.querySelector('.cur3'), T = P.querySelector('.ptoast3'), N = P.querySelector('.pnote3');
    const chips = [...D.querySelectorAll('.caps3 span')], CL = D.querySelector('.capline3');
    const scene = D.dataset.scene, init = M.innerHTML, sideInit = SIDE.innerHTML;
    const IC = {
      ok: '<svg class="si" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
      mail: '<svg class="si" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-10 6L2 7"/></svg>',
      sun: '<svg class="si" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    };

    // Telefonda panel masaüstündeki gibi çizilir ve ekrana sığacak kadar küçültülür (sütunlar sıkışmaz)
    const PW = 520, box = document.createElement('div');
    box.className = 'pbox3'; P.before(box); box.append(P);
    const fit = () => {
      const w = box.clientWidth;
      if (w && w < PW) { P.style.width = PW + 'px'; P.style.transform = `scale(${w / PW})`; box.style.height = P.offsetHeight * w / PW + 'px'; }
      else { P.style.width = P.style.transform = box.style.height = ''; }
    };
    new ResizeObserver(fit).observe(box); fit();

    let vis = false;
    new IntersectionObserver((es) => { vis = es[0].isIntersecting; }, { threshold: 0.25 }).observe(P);
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    const wait = async (ms) => { let t = 0; while (t < ms) { await sleep(50); if (vis && !document.hidden) t += 50; } };
    const q = (s) => P.querySelector(s);
    const pos = (el, fx = 0.5, fy = 0.5) => {
      const a = P.getBoundingClientRect(), b = el.getBoundingClientRect(), k = a.width / P.offsetWidth || 1;
      return [(b.left - a.left + b.width * fx) / k, (b.top - a.top + b.height * fy) / k];
    };
    const to = async (el, fx, fy, ms = 650) => {
      const [x, y] = pos(el, fx, fy);
      cur.classList.remove('off');
      cur.style.transitionDuration = ms + 'ms';
      cur.style.transform = `translate(${x}px,${y}px)`;
      await wait(ms + 60);
    };
    const click = async (el, fx, fy) => {
      await to(el, fx, fy);
      cur.classList.add('dn'); el.classList.add('prs');
      await wait(170);
      el.classList.remove('prs');
      await wait(260);
      cur.classList.remove('dn');
    };
    const type = async (el, txt, sp = 42) => {
      el.classList.remove('ph3'); el.textContent = ''; el.classList.add('typing3');
      for (const c of txt) { el.textContent += c; await wait(sp); }
      el.classList.remove('typing3');
    };
    const step = (i) => {
      chips.forEach((c, j) => { c.classList.toggle('on', j === i); c.classList.toggle('done', j < i); });
      if (CL && chips[i]) CL.textContent = chips[i].dataset.t;
    };
    const toast = async (html, ms = 2300) => { T.innerHTML = html; T.classList.add('on'); await wait(ms); T.classList.remove('on'); await wait(300); };
    const note = (html) => { N.innerHTML = html; N.classList.add('on'); };
    const unnote = () => N.classList.remove('on');
    const add = (parent, html, first) => {
      const t = document.createElement('div'); t.innerHTML = html.trim();
      const el = t.firstChild;
      first ? parent.insertBefore(el, first === true ? parent.firstChild : first) : parent.appendChild(el);
      return el;
    };
    const drag = async (el, target, before) => {
      await to(el, 0.55, 0.45);
      cur.classList.add('dn'); el.classList.add('lift');
      await wait(200);
      const f = el.getBoundingClientRect();
      before ? target.insertBefore(el, before) : target.appendChild(el);
      const l = el.getBoundingClientRect();
      el.style.transition = 'none';
      const k = P.getBoundingClientRect().width / P.offsetWidth || 1;
      el.style.transform = `translate(${(f.left - l.left) / k}px,${(f.top - l.top) / k}px) rotate(-2deg)`;
      void el.offsetWidth;
      el.style.transition = 'transform .8s cubic-bezier(.45,0,.2,1)';
      el.style.transform = 'rotate(-2deg)';
      await to(el, 0.55, 0.45, 800);
      el.style.transform = '';
      cur.classList.remove('dn'); el.classList.remove('lift');
      await wait(300);
      el.style.transition = '';
    };
    const count = async (el, from, toV, ms = 900, fmt = (n) => '₺' + Math.round(n).toLocaleString('tr-TR')) => {
      const n = Math.max(1, Math.round(ms / 40));
      for (let i = 1; i <= n; i++) { el.textContent = fmt(from + (toV - from) * (1 - Math.pow(1 - i / n, 3))); await wait(40); }
    };
    const badge = (key, v) => { const e = q(`#ni-${key} em`); if (!e) return; e.textContent = v; e.classList.toggle('on', !!v); };
    const park = () => { cur.style.transitionDuration = '0ms'; cur.style.transform = `translate(${P.offsetWidth * 0.72}px,${P.offsetHeight * 0.82}px)`; };

    const S = {};

    // 1) Siparişler
    S.siparisler = async () => {
      const cols = [1, 2, 3, 4].map((i) => q('#c' + i));
      const recount = () => cols.forEach((c) => { c.querySelector('p em').textContent = c.querySelectorAll('.oc').length; });
      step(0);
      await wait(700);
      note('<b>Instagram · ayse.kaya</b>"İsimli kolyeden 2 tane istiyorum, cuma kargoya verilir mi?"');
      await wait(1500);
      const k = add(cols[0], '<div class="oc hot"><b>Ayşe K. · S-1012</b><span>İsimli gümüş kolye</span><small>Teslim: Cuma</small></div>', cols[0].querySelector('.oc'));
      recount(); badge('siparisler', 1);
      await wait(1600); unnote(); await wait(400);
      step(1);
      await drag(k, cols[1], cols[1].querySelector('.oc'));
      k.classList.remove('hot'); recount();
      await toast(IC.ok + 'Ayşe\'nin siparişi üretimde');
      step(2);
      await drag(k, cols[2]); recount();
      await toast(IC.mail + 'Ayşe\'ye "Siparişin hazır" maili gitti', 2600);
      step(3);
      await drag(k, cols[3], cols[3].querySelector('.oc')); recount();
      await toast(IC.mail + 'Kargo takip numarası Ayşe\'ye gönderildi', 2600);
      await wait(1200);
    };

    // 2) Siencan
    S.siencan = async () => {
      const cb = q('#cb'), inp = q('#in'), snd = q('#snd'), mic = q('#mic'), st = q('#st');
      const ask = async (txt, answer, voice) => {
        if (voice) {
          await click(mic);
          mic.classList.add('rec'); inp.classList.remove('ph3'); inp.textContent = 'Dinliyorum…';
          await wait(1100);
          await type(inp, txt, 50);
          await wait(500);
          mic.classList.remove('rec');
        } else {
          await click(inp, 0.3);
          await type(inp, txt);
          await wait(300);
          await click(snd);
        }
        add(cb, `<div class="mg me">${txt}</div>`);
        inp.textContent = 'Yaz ya da söyle…'; inp.classList.add('ph3');
        st.textContent = 'Düşünüyor…';
        const d = add(cb, '<div class="dots3"><i></i><i></i><i></i></div>');
        await wait(1300); d.remove(); st.textContent = 'Şu an aktif';
        const a = add(cb, answer);
        await wait(300);
        return a;
      };
      step(0);
      await wait(600);
      const a = await ask('Bu ay ne kazandım?', '<div class="mg it"><b>Aralık</b><div class="nm"><span>Ciro</span><b id="x1">₺0</b><span>Gider</span><b id="x2">₺0</b><span>Net kâr</span><b class="g" id="x3">₺0</b></div></div>');
      await Promise.all([count(a.querySelector('#x1'), 0, 11303), count(a.querySelector('#x2'), 0, 2220), count(a.querySelector('#x3'), 0, 9083)]);
      await wait(1800);
      step(1);
      await ask('Yarın 10\'da Ayşe\'nin kargosunu hatırlat', `<div class="mg card3">${IC.ok}<span>Hatırlatıcı kuruldu · Yarın 10:00</span><u>Geri al</u></div>`);
      const r = add(q('#rl'), '<span class="hl">Ayşe\'nin kargosu<small>Yarın 10:00</small></span>', true);
      await wait(2200);
      step(2);
      await ask('Geciken sipariş var mı?', '<div class="mg it">Evet, 1 sipariş gecikti: <b>Mert Demir</b> · Deri cüzdan · 1 gün geçti.</div>', true);
      await wait(2400);
      void r;
    };

    // 3) Instagram
    S.instagram = async () => {
      const igb = q('#igb'), cvl = q('#cvl'), tm = q('#tm'), tmv = q('#tmv');
      cur.classList.add('off');
      step(0);
      await wait(900);
      const cv = add(cvl, '<div class="cvi new"><span class="av3">A</span><div><b>ayse.kaya</b><small>Merhaba, fiyat alabilir miyim?</small></div></div>', true);
      badge('instagram', 1);
      add(igb, '<div class="mg it">Merhaba, fiyat alabilir miyim?</div>');
      await wait(1500);
      step(1);
      const d = add(igb, '<div class="dots3"><i></i><i></i><i></i></div>');
      await wait(1400); d.remove();
      add(igb, '<div class="mg me"><span class="bt3">Sien botu · 2 sn sonra</span>Merhaba! İsimli kolye ₺650, 2 iş gününde kargoda. Hangi isim olsun?</div>');
      cv.querySelector('small').textContent = 'Sien botu: Merhaba! İsimli kolye…'; cv.classList.remove('new');
      await wait(2200);
      step(2);
      q('#tdm').classList.remove('on'); q('#tcm').classList.add('on');
      q('#igr').innerHTML = '<div class="igh"><span class="av3 o">a</span><div><b>atolyebal</b><small>Gönderin · 2 saat önce</small></div></div><div class="post3"><div class="pimg3"><span>Gönderi</span></div><div class="pbody3"><div class="pcap3"><b>atolyebal</b>Yeni koleksiyon yayında. Sipariş için DM atın.<small>Gönderi açıklaması</small></div><div class="cms3" id="cms"><div class="cm3"><span class="av3 b">m</span><div><b>mehmet.k</b>Çok güzel olmuş<small>1 sa</small></div></div></div><div class="pact3"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7Z"/></svg><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg><b>128 beğeni</b><span id="ccount">1 yorum</span></div></div></div>';
      await wait(1000);
      const nc = add(q('#cms'), '<div class="cm3 new"><span class="av3 c">c</span><div><b>can_y</b>fiyat?<small>şimdi</small></div></div>');
      q('#ccount').textContent = '2 yorum';
      await wait(1500);
      const dd = add(q('#cms'), '<div class="dots3"><i></i><i></i><i></i></div>');
      await wait(1100); dd.remove(); nc.classList.remove('new');
      add(q('#cms'), '<div class="cm3 reply"><span class="av3 o">a</span><div><b>atolyebal</b><span class="bt">Sien botu</span>@can_y Merhaba! Fiyat listemizi DM\'den gönderdik.<small>2 sn sonra · yoruma cevap</small></div></div>');
      q('#ccount').textContent = '3 yorum';
      await wait(900);
      await toast(IC.ok + 'can_y\'ye fiyat listesi DM olarak da gitti', 2400);
      step(3);
      tm.classList.add('day'); tm.firstElementChild.outerHTML = IC.sun; tmv.textContent = '09:00';
      await wait(600);
      note('<b>Günaydın</b>Gece 3 mesaja ve 2 yoruma cevap verildi. 1 soru seni bekliyor.');
      park(); cur.classList.remove('off');
      await wait(2800);
      unnote();
      await wait(600);
    };

    // 4) Etiket
    S.etiket = async () => {
      const sh = q('#sh'), fit = q('#fit');
      const draw = (w, h, roll) => {
        const c = roll ? 1 : Math.max(1, Math.floor(200 / w)), r = roll ? 5 : Math.max(1, Math.floor(287 / h));
        sh.style.setProperty('--c', c); sh.style.setProperty('--r', r);
        sh.classList.toggle('roll', !!roll);
        sh.innerHTML = '<div class="lbx"><span class="lt"><i></i><i></i><u></u></span><span class="qr3"></span></div>'.repeat(c * r);
        fit.textContent = roll ? 'Rulo' : c * r;
        return c * r;
      };
      draw(70, 37);
      step(0);
      await wait(700);
      const lw = q('#lw'), lh = q('#lh');
      await click(q('#lwb'));
      q('#lwb').classList.add('fx'); await type(lw, '62', 120); q('#lwb').classList.remove('fx');
      draw(62, 37); await wait(600);
      await click(q('#lhb'));
      q('#lhb').classList.add('fx'); await type(lh, '29', 120); q('#lhb').classList.remove('fx');
      const n = draw(62, 29);
      await wait(900);
      step(1);
      for (const b of sh.children) { b.classList.add('f'); await wait(Math.max(25, 900 / n)); }
      await wait(900);
      step(2);
      const pr = q('#pr'); await click(pr);
      pr.insertAdjacentHTML('beforeend', '<span class="bar3p"></span>');
      q('#prt').textContent = 'Yazdırılıyor…';
      const bar = pr.querySelector('.bar3p'); void bar.offsetWidth; bar.style.width = '100%';
      await wait(1700);
      pr.classList.add('ok3'); q('#prt').textContent = 'Yazıcıya gitti'; bar.remove();
      await toast(IC.ok + `${n} etiket yazıcıya gitti`);
      step(3);
      pr.classList.remove('ok3'); q('#prt').textContent = 'Yazdır';
      await click(q('#rulo'));
      q('#a4').classList.remove('on'); q('#rulo').classList.add('on');
      draw(62, 29, true);
      await wait(300);
      for (const b of sh.children) { b.classList.add('f'); await wait(140); }
      await wait(2000);
    };

    // 5) Stok
    S.stok = async () => {
      const r2 = q('#r2'), qv = r2.querySelector('.q'), bar = r2.querySelector('.bar3 i');
      step(0);
      await wait(800);
      for (const [v, w] of [[16, 50], [12, 38], [9, 28]]) { qv.textContent = v + ' m'; bar.style.setProperty('--w', w + '%'); await wait(900); }
      step(1);
      qv.textContent = '6 m'; bar.style.setProperty('--w', '18%'); r2.classList.add('low');
      badge('stok', 1);
      note('<b>Kurdele saten azaldı</b>6 m kaldı. Belirlediğin sınır 8 m.');
      await wait(2200); unnote();
      step(2);
      const lst = q('#lst'); lst.classList.add('on');
      await wait(400);
      await click(lst);
      lst.classList.add('ok3'); lst.classList.remove('ghost3'); lst.lastChild.textContent = 'Listede';
      await toast(IC.ok + 'Kurdele alışveriş listesine eklendi');
      step(3);
      await click(q('#add'));
      M.classList.add('dim'); q('#md').classList.add('on');
      await wait(500);
      await type(q('#mn'), 'Saten kurdele (kırmızı)');
      await type(q('#mq'), '50 m', 70);
      await type(q('#mm'), '10 m', 70);
      await click(q('#sv'));
      q('#md').classList.remove('on'); M.classList.remove('dim');
      add(q('#tb'), '<div class="sr3 hl"><div class="sn"><b>Saten kurdele (kırmızı)</b><small>En az 10 m</small></div><div class="bar3"><i style="--w:100%"></i></div><b class="q">50 m</b><span class="tg grn" style="justify-self:end">Yeni</span></div>', true);
      await toast(IC.ok + 'Yeni malzeme eklendi');
      await wait(1000);
    };

    // 6) Kazanç
    S.kazanc = async () => {
      step(0);
      await wait(700);
      const ara = q('#ara');
      await click(ara);
      q('#mo').querySelectorAll('span').forEach((s) => s.classList.toggle('on', s === ara));
      q('#ch').classList.add('on');
      await Promise.all([count(q('#v1'), 0, 11303, 1200), count(q('#v2'), 0, 2220, 1200), count(q('#v3'), 0, 9083, 1200)]);
      await wait(1000);
      step(1);
      for (const r of q('#gd').querySelectorAll('div')) { r.classList.add('on'); await wait(650); }
      await wait(800);
      step(2);
      q('#cn').classList.add('on');
      await wait(2000);
      step(3);
      await click(q('#rp'));
      await toast(IC.ok + 'Aralık raporu hazır');
      await wait(800);
    };

    // 7) Pazar yerleri
    S['pazar-yerleri'] = async () => {
      const ty = q('#ty'), ol = q('#ol'), syt = q('#syt');
      step(0);
      await wait(600);
      await to(ty, 0.7, 0.4);
      ty.classList.add('glow');
      await wait(1600);
      ty.classList.remove('glow');
      step(1);
      await click(q('#sync'));
      syt.innerHTML = '<span class="spin3"></span> Çekiliyor…';
      await wait(1400);
      syt.textContent = 'Siparişleri şimdi çek';
      const rows = [['TY-58231', 'Selin A.', 'Keten elbise · M'], ['TY-58236', 'Burak T.', 'Deri cüzdan'], ['TY-58240', 'Derya K.', 'Seramik kupa']];
      const els = [];
      for (const [no, who, what] of rows) {
        els.push(add(ol, `<div class="olr"><b>${no}</b><span>${who}</span><span>${what}</span><span class="tg org">Yeni</span></div>`));
        await wait(350);
      }
      badge('siparisler', 3);
      q('#ls').textContent = 'Son kontrol: şimdi';
      await toast(IC.ok + '3 Trendyol siparişi Siparişler\'e eklendi');
      step(2);
      await wait(500);
      const t = els[0].querySelector('.tg'); t.className = 'tg blue'; t.textContent = 'Kargoda'; els[0].classList.add('hl');
      note('<b>Trendyol · TY-58231</b>Trendyol\'da kargoya verildi, Sien\'de de güncellendi.');
      await wait(2500); unnote();
      step(3);
      q('#ls').textContent = 'Sonraki kontrol: 10 dk sonra';
      await to(q('#ls'), 0.5, 0.5);
      await wait(2200);
    };

    // 8) Ekip
    S.ekip = async () => {
      step(0);
      await wait(700);
      await click(q('#add'));
      M.classList.add('dim'); q('#md').classList.add('on');
      await wait(500);
      await click(q('#em'));
      q('#em').classList.add('fx'); await type(q('#em'), 'ali@dukkan.com'); q('#em').classList.remove('fx');
      await click(q('#rc'));
      q('#rc').classList.add('on');
      await click(q('#ek'));
      q('#md').classList.remove('on'); M.classList.remove('dim');
      add(q('#pl'), '<div class="pr3 hl"><span class="av3 b">A</span><div><b>Ali</b><small>ali@dukkan.com · Davet gönderildi</small></div><span class="tg">Çalışan</span></div>');
      q('#lim').textContent = '2 / 3 kişi';
      await toast(IC.mail + 'Ali\'ye davet maili gitti');
      step(1);
      q('#pm').classList.add('on');
      await wait(800);
      const kz = q('#kz .sw');
      await click(kz);
      kz.classList.remove('on');
      await toast(IC.ok + 'Ali kazancını göremez');
      step(2);
      await wait(400);
      note('<b>Ali · şimdi</b>Yeni sipariş ekledi: S-1013 · Keten elbise');
      badge('siparisler', 1);
      await wait(2600); unnote();
      await wait(600);
    };

    const run = S[scene];
    if (run) {
      if (still) { step(0); cur.classList.add('off'); }
      else (async () => {
        for (;;) {
          M.innerHTML = init; SIDE.innerHTML = sideInit; M.classList.remove('dim');
          T.classList.remove('on'); N.classList.remove('on');
          park();
          await wait(300);
          try { await run(); } catch (e) { console.error(e); await wait(2000); }
          chips.forEach((c) => { c.classList.remove('on'); c.classList.add('done'); });
          await wait(1600);
        }
      })();
    }
  }
}
