/* RougaTech Academy — interactions plateforme (vanilla JS, aucune dépendance) */
{
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const body = document.body;
  const WA = '22791340905';
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  const user = store.get('rta_user', null);
  const ROOT = body.dataset.root || '';
  const COURSES = window.RTA_COURSES || [];
  const byslug = s => COURSES.find(c => c.slug === s);
  const qs = new URLSearchParams(location.search);
  const ICO = {
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13a1 1 0 0 0 1.5.9l10.4-6.5a1 1 0 0 0 0-1.8L9.5 4.6A1 1 0 0 0 8 5.5z"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 5l7 7-7 7"/></svg>'
  };
  const wa = msg => `https://wa.me/${WA}?text=` + encodeURIComponent(msg);

  /* header state, scroll */
  const hdr = $('.hdr'), fab = $('.wa-fab'), sticky = $('.sticky-buy');
  const onScroll = () => {
    const y = scrollY;
    hdr && hdr.classList.toggle('scrolled', y > 8);
    fab && fab.classList.toggle('show', y > 400);
    sticky && sticky.classList.toggle('show', y > 520);
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  if (sticky) body.classList.add('has-sticky');

  if (user && user.nom) {
    body.classList.add('logged');
    $$('[data-user-initial]').forEach(el => el.textContent = user.nom.trim().charAt(0).toUpperCase());
    $$('[data-user-name]').forEach(el => el.textContent = user.nom.trim().split(' ')[0]);
    const last = user.last || (user.courses && user.courses[0]);
    $$('[data-my-learning]').forEach(a => { if (last) a.href = `${ROOT}apprendre/?f=${encodeURIComponent(last)}`; });
  }

  const burger = $('.burger');
  if (burger) {
    burger.addEventListener('click', () => { const o = body.classList.toggle('menu-open'); burger.setAttribute('aria-expanded', o); });
    $$('.nav a').forEach(a => a.addEventListener('click', () => { body.classList.remove('menu-open'); burger.setAttribute('aria-expanded', 'false'); }));
  }

  /* reveal */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
  $$('.rv').forEach(el => io.observe(el));

  /* counters */
  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target; cio.unobserve(el);
    const end = parseFloat(el.dataset.count), pre = el.dataset.pre || '', suf = el.dataset.suf || '', raw = 'raw' in el.dataset;
    const fmt = v => raw ? String(v) : v.toLocaleString('fr-FR');
    if (reduce) { el.textContent = pre + fmt(end) + suf; return; }
    const t0 = performance.now();
    const tick = t => { const p = Math.min(1, (t - t0) / 1400); el.textContent = pre + fmt(Math.round(end * (1 - Math.pow(1 - p, 3)))) + suf; if (p < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }), { threshold: 0.5 });
  $$('[data-count]').forEach(el => cio.observe(el));

  /* catalogue: categories + search */
  const cards = $$('.cc');
  let cat = 'all', q = '';
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const apply = () => {
    let n = 0;
    cards.forEach(c => {
      const ok = (cat === 'all' || c.dataset.cat === cat) && (!q || norm(c.dataset.search).includes(norm(q)));
      c.classList.toggle('hide', !ok); if (ok) n++;
    });
    const em = $('.empty'); em && em.classList.toggle('show', n === 0);
  };
  $$('.cats button').forEach(b => b.addEventListener('click', () => {
    $$('.cats button').forEach(x => x.setAttribute('aria-pressed', x === b)); cat = b.dataset.f; apply();
  }));
  $$('[data-search]').forEach(f => f.addEventListener('submit', e => {
    const v = f.querySelector('input').value.trim();
    if (!cards.length) return; // pages sans catalogue: envoi normal vers l'accueil
    e.preventDefault(); q = v; $$('[data-search] input').forEach(i => i.value = v); apply();
    $('#formations') && $('#formations').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  }));
  $$('[data-search] input').forEach(i => i.addEventListener('input', () => { if (!cards.length) return; q = i.value.trim(); apply(); }));
  if (cards.length && qs.get('q')) { q = qs.get('q'); $$('[data-search] input').forEach(i => i.value = q); apply(); }

  /* preview video sound toggle (course page) */
  $$('[data-snd]').forEach(b => {
    const v = b.closest('.pv, .pvid').querySelector('video');
    b.addEventListener('click', e => {
      e.preventDefault();
      if (v.muted) { v.muted = false; v.currentTime = 0; v.play().catch(() => {}); b.textContent = 'Couper le son'; }
      else { v.muted = true; b.textContent = 'Activer le son'; }
    });
  });

  /* ===== inscription ===== */
  const form = $('#signup');
  if (form) {
    const slug = qs.get('f') || (COURSES[0] && COURSES[0].slug);
    const c = byslug(slug) || COURSES[0];
    const sel = $('#f-course');
    if (sel) { sel.value = c.slug; sel.addEventListener('change', () => paintSel(byslug(sel.value))); }
    const paintSel = co => {
      const box = $('#sel-course'); if (!box || !co) return;
      box.querySelector('.thumb').innerHTML = co.art;
      box.querySelector('h3').textContent = co.name;
      box.querySelector('p').textContent = co.short;
      box.querySelector('.chip').textContent = co.catl;
    };
    paintSel(c);
    if (user) { form.nom.value = user.nom || ''; form.tel.value = user.tel || ''; }
    form.addEventListener('submit', e => {
      e.preventDefault();
      const nom = form.nom.value.trim(), tel = form.tel.value.replace(/[^\d+]/g, '');
      const err = $('.err');
      if (nom.length < 2 || tel.replace(/\D/g, '').length < 8) { err.classList.add('show'); return; }
      err.classList.remove('show');
      const s = sel ? sel.value : c.slug;
      const u = store.get('rta_user', {}) || {};
      u.nom = nom; u.tel = tel; u.courses = [...new Set([...(u.courses || []), s])]; u.last = s; u.since = u.since || new Date().toISOString();
      store.set('rta_user', u);
      location.href = `${ROOT}apprendre/?f=${encodeURIComponent(s)}`;
    });
  }

  /* ===== lecteur de leçons ===== */
  const lp = $('#player');
  if (lp) {
    const c = byslug(qs.get('f')) || COURSES[0];
    if (!user) { location.replace(`${ROOT}inscription/?f=${encodeURIComponent(c.slug)}`); }
    else {
      const u = store.get('rta_user', {}); u.last = c.slug; u.courses = [...new Set([...(u.courses || []), c.slug])]; store.set('rta_user', u);
      document.title = `${c.name} — Leçons | RougaTech Academy`;
      const key = 'rta_done_' + c.slug;
      let done = store.get(key, []);
      let cur = 0;
      const L = c.lessons;
      const modal = $('#paywall');

      const openPay = () => {
        $('#pw-title').textContent = `Débloquez « ${c.name} »`;
        $('#pw-list').innerHTML = `<li>${ICO.check}Les ${L.length - 1} leçons suivantes de la formation</li>` + c.includes.map(x => `<li>${ICO.check}${esc(x)}</li>`).join('');
        $('#pw-price').innerHTML = c.price ? `<div class="old">Prix normal : ${esc(c.price.old)}</div><div class="price">${esc(c.price.now)} <small>${esc(c.price.unit)}</small></div><p class="mute" style="font-size:13px;margin-bottom:14px">${esc(c.price.rest)}</p>` : `<p class="mute" style="font-size:14px;margin-bottom:14px">Le tarif et les dates de la prochaine session vous sont envoyés sur WhatsApp.</p>`;
        $('#pw-wa').href = wa(`Bonjour RougaTech Academy, je suis ${u.nom} (${u.tel}). J'ai terminé la leçon gratuite et je veux débloquer la formation « ${c.name} ». Comment payer ?`);
        modal.classList.add('open'); $('#pw-wa').focus();
      };
      const closePay = () => modal.classList.remove('open');
      $$('[data-close]', modal).forEach(b => b.addEventListener('click', closePay));
      modal.addEventListener('click', e => { if (e.target === modal) closePay(); });
      addEventListener('keydown', e => { if (e.key === 'Escape') closePay(); });

      const render = () => {
        const l = L[cur];
        const locked = !l.free;
        $('#crumb-course').textContent = c.name;
        $('#crumb-course').href = `${ROOT}${c.slug}/`;
        $('#side-title').textContent = c.name;
        const pct = Math.round((done.length / L.length) * 100);
        $('#pg-txt').textContent = `${done.length} / ${L.length} leçons terminées`;
        $('#pg-pct').textContent = pct + ' %';
        $('#pg-bar').style.width = pct + '%';
        $('#lessons').innerHTML = L.map((x, i) => {
          const st = !x.free ? 'locked' : done.includes(i) ? 'done' : '';
          const ic = done.includes(i) ? ICO.check : (x.free ? (i + 1) : ICO.lock);
          return `<button class="lb ${st} ${i === cur ? 'cur' : ''}" data-i="${i}"><span class="ic">${ic}</span><span><b>${esc(x.t)}</b><small>${x.free ? 'Leçon gratuite' : 'Bloquée — formation complète'}</small></span><span class="lk">${x.free ? '' : ICO.lock}</span></button>`;
        }).join('');
        $$('#lessons .lb').forEach(b => b.addEventListener('click', () => {
          const i = +b.dataset.i;
          if (!L[i].free) { openPay(); return; }
          cur = i; render(); scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
        }));
        const stage = $('#stage');
        stage.classList.toggle('locked', locked);
        if (l.video) {
          stage.innerHTML = `<video src="${ROOT}${esc(l.video)}" ${l.poster ? `poster="${ROOT}${esc(l.poster)}"` : ''} controls playsinline preload="metadata"></video>`;
        } else {
          stage.innerHTML = `<div class="intro">${c.art}<div><small>Leçon ${cur + 1} · Gratuite</small><h2>${esc(l.t)}</h2><p>${esc(l.d)}</p></div></div>`;
        }
        $('#l-num').textContent = `Leçon ${cur + 1} sur ${L.length}`;
        $('#l-title').textContent = l.t;
        $('#l-body').innerHTML = `<p>${esc(c.lead)}</p>` +
          (c.learn.length ? `<h3>Ce que vous allez apprendre dans cette formation</h3><ul>${c.learn.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '') +
          `<h3>Comment se passe la suite ?</h3><p>Cette première leçon est offerte. Les ${L.length - 1} leçons suivantes se débloquent dès votre inscription à la formation complète.</p>`;
        const db = $('#done-btn');
        const isDone = done.includes(cur);
        db.setAttribute('aria-pressed', isDone);
        db.innerHTML = isDone ? `${ICO.check} Leçon terminée` : 'Marquer comme terminée';
        const nx = L[cur + 1];
        $('#next-title').textContent = nx ? nx.t : 'Formation complète';
        $('#next-btn').innerHTML = nx && !nx.free ? `${ICO.lock} Débloquer la suite` : `Leçon suivante ${ICO.arrow}`;
      };
      $('#done-btn').addEventListener('click', () => {
        done = done.includes(cur) ? done.filter(x => x !== cur) : [...done, cur];
        store.set(key, done); render();
        if (done.includes(cur) && L[cur + 1] && !L[cur + 1].free) setTimeout(openPay, reduce ? 0 : 500);
      });
      $('#next-btn').addEventListener('click', () => {
        const nx = L[cur + 1];
        if (!nx || !nx.free) { openPay(); return; }
        cur++; render();
      });
      $('#unlock-btn').addEventListener('click', openPay);
      render();
    }
  }

  /* contact form → WhatsApp */
  const cf = $('#contact-form');
  if (cf) cf.addEventListener('submit', e => {
    e.preventDefault();
    const d = new FormData(cf);
    const url = wa(`Bonjour RougaTech Academy\n\nNom : ${d.get('nom')}\nWhatsApp : ${d.get('tel')}\nFormation : ${d.get('formation')}\n\n${d.get('message') || ''}`);
    const out = $('#form-out'); if (out) { out.hidden = false; out.querySelector('a').href = url; }
    location.href = url;
  });

  /* logout */
  $$('[data-logout]').forEach(b => b.addEventListener('click', e => {
    e.preventDefault(); try { localStorage.removeItem('rta_user'); } catch (x) {} location.href = ROOT || './';
  }));

  $$('[data-year]').forEach(el => el.textContent = new Date().getFullYear());
}
