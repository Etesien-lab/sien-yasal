// Sien sitesi v4: menü, mega menü, mobil menü, sekmeler, Siencan sohbeti, SSS, film, görünme efektleri
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Menü: kaydırınca alt çizgi
  const hdr = $('#hdr');
  const onScroll = () => hdr && hdr.classList.toggle('sc', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // Mega menü
  const dd = $('#dd'), ddb = dd && $('.ddb', dd);
  if (dd) {
    let t, hov = 0;
    const set = (o) => { dd.classList.toggle('open', o); ddb.setAttribute('aria-expanded', o); };
    ddb.addEventListener('click', () => set(Date.now() - hov < 600 ? true : !dd.classList.contains('open')));
    if (matchMedia('(hover: hover)').matches) {
      dd.addEventListener('mouseenter', () => { clearTimeout(t); if (!dd.classList.contains('open')) hov = Date.now(); set(true); });
      dd.addEventListener('mouseleave', () => { t = setTimeout(() => set(false), 160); });
    }
    document.addEventListener('click', (e) => { if (!dd.contains(e.target)) set(false); });
    dd.addEventListener('focusout', (e) => { if (!dd.contains(e.relatedTarget)) set(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && dd.classList.contains('open')) { set(false); ddb.focus(); } });
  }

  // Mobil menü
  const bg = $('#burger'), mm = $('#mm');
  if (bg && mm) {
    const set = (o) => {
      document.body.classList.toggle('mm-open', o);
      bg.setAttribute('aria-expanded', o);
      bg.setAttribute('aria-label', o ? 'Menüyü kapat' : 'Menüyü aç');
      mm.inert = !o;
      if (o) { const f = $('a', mm); f && f.focus(); }
    };
    mm.inert = true;
    bg.addEventListener('click', () => set(!document.body.classList.contains('mm-open')));
    mm.addEventListener('click', (e) => { if (e.target.closest('a') || e.target === mm) set(false); });
    document.addEventListener('click', (e) => { if (document.body.classList.contains('mm-open') && !mm.contains(e.target) && !bg.contains(e.target)) set(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.body.classList.contains('mm-open')) { set(false); bg.focus(); } });
    matchMedia('(min-width: 1021px)').addEventListener('change', (e) => { if (e.matches) set(false); });
  }

  // Menüde aktif bölüm
  const navs = $$('.nav a[data-sec]');
  const secs = navs.map((a) => document.getElementById(a.dataset.sec)).filter(Boolean);
  if (secs.length) {
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => {
        if (!e.isIntersecting) return;
        navs.forEach((a) => { const on = a.dataset.sec === e.target.id; a.classList.toggle('on', on); on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    secs.forEach((s) => io.observe(s));
  }

  // Görünme efekti
  const rv = $$('.rv');
  if (still || !('IntersectionObserver' in window)) rv.forEach((e) => e.classList.add('in'));
  else {
    // Üstte kalanlar da açılır: hızlı kaydırma ya da bağlantıyla atlamada boş alan kalmaz
    let pend = 0;
    const check = () => { pend = 0; const lim = innerHeight * 0.92; rv.forEach((e) => { if (!e.classList.contains('in') && e.getBoundingClientRect().top < lim) e.classList.add('in'); }); };
    addEventListener('scroll', () => { if (!pend) pend = requestAnimationFrame(check); }, { passive: true });
    addEventListener('resize', check); check();
  }

  // Hero: kartlar sırayla belirir, masaüstü ekran kaydırınca düzleşir
  const tags = $$('.hero .tag');
  tags.forEach((t, i) => setTimeout(() => t.classList.add('on'), still ? 0 : 900 + i * 700));
  const desk = $('.hero .desk');
  if (desk && !still) {
    let raf = 0;
    const tilt = () => { raf = 0; const p = Math.min(1, scrollY / 500); desk.style.transform = `rotateX(${9 - 9 * p}deg)`; };
    addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(tilt); }, { passive: true });
  }

  // Demo sekmeleri
  $$('[role=tablist].dtabs').forEach((tl) => {
    const tabs = $$('[role=tab]', tl);
    const sel = (t, focus) => {
      tabs.forEach((x) => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; document.getElementById(x.getAttribute('aria-controls')).hidden = !on; });
      if (focus) t.focus();
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => sel(t));
      t.addEventListener('keydown', (e) => {
        const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (k) { e.preventDefault(); sel(tabs[(i + k + tabs.length) % tabs.length], true); }
        if (e.key === 'Home') { e.preventDefault(); sel(tabs[0], true); }
        if (e.key === 'End') { e.preventDefault(); sel(tabs[tabs.length - 1], true); }
      });
    });
  });

  // Siencan örnek sohbet
  const cb = $('#cbody'), cd = $('#chatdata');
  if (cb && cd) {
    const data = JSON.parse(cd.textContent);
    const btns = $$('#chat .qs button');
    const extra = {
      rep: '<div class="rep"><div><small>Ciro</small><b>₺18.450</b></div><div><small>Gider</small><b>₺6.220</b></div><div class="net"><small>Net</small><b>₺12.230</b></div></div>',
      low: '<div class="rlist"><div><span>Kurdele saten</span><em>4 m kaldı · en az 8</em></div><div><span>Kutu (orta)</span><em>12 adet · en az 20</em></div></div>',
    };
    let busy = false, auto = true, idx = 0, timer;
    const msg = (cls, html) => { const d = document.createElement('div'); d.className = 'msg ' + cls; d.innerHTML = html; cb.appendChild(d); while (cb.children.length > 6) cb.firstChild.remove(); return d; };
    const pause = (ms) => new Promise((r) => setTimeout(r, still ? 0 : ms));
    const ask = async (i) => {
      if (busy) return; busy = true;
      btns.forEach((b, j) => b.setAttribute('aria-pressed', j === i));
      const it = data[i];
      msg('u', it.q);
      await pause(450);
      const ty = msg('a typing', '<i></i><i></i><i></i>');
      await pause(1000);
      ty.remove();
      msg('a', it.a + (extra[it.k] || ''));
      busy = false;
    };
    btns.forEach((b, i) => b.addEventListener('click', () => { auto = false; clearTimeout(timer); ask(i); }));
    let seen = false;
    const loop = async () => { if (!auto || document.hidden) return; await ask(idx % data.length); idx++; timer = setTimeout(loop, 5200); };
    new IntersectionObserver((es) => { if (es[0].isIntersecting && !seen) { seen = true; loop(); } }, { threshold: 0.4 }).observe(cb);
  }

  // SSS akordeonu
  $$('.fq button').forEach((b) => {
    const p = document.getElementById(b.getAttribute('aria-controls'));
    b.addEventListener('click', () => {
      const o = b.getAttribute('aria-expanded') !== 'true';
      b.setAttribute('aria-expanded', o);
      p.style.height = o ? p.firstElementChild.offsetHeight + 'px' : '0px';
    });
  });
  addEventListener('resize', () => $$('.fq button[aria-expanded=true]').forEach((b) => { const p = document.getElementById(b.getAttribute('aria-controls')); p.style.height = p.firstElementChild.offsetHeight + 'px'; }));

  // Tanıtım filmi: yalnızca basınca yüklenir, sesli otomatik oynatma yok
  const v = $('#film'), vp = $('#vplay'), vb = $('#vbox');
  if (v && vp) {
    vp.addEventListener('click', () => { v.controls = true; vb.classList.add('on'); v.play().catch(() => {}); });
    v.addEventListener('ended', () => { vb.classList.remove('on'); v.controls = false; v.load(); });
  }
})();
