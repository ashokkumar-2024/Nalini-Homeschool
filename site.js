/* Shared script for every page: header, menu, animations, sliders, video, accordions.
   Each feature only runs if its elements exist on the page. */
(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const reduce = false; // animations always on (site owner's choice)

  // sticky header state, scroll progress, back to top
  const hd = $('#hd'), up = $('#up'), prog = $('#prog');
  let ticking = false;
  const onScroll = () => {
    const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    // turn on past 40px, off only back near the top, so it can't flicker at the edge
    if (hd) { const on = hd.classList.contains('is-scrolled'); if (!on && y > 40) hd.classList.add('is-scrolled'); else if (on && y < 8) hd.classList.remove('is-scrolled'); }
    if (up) up.classList.toggle('show', y > 600);
    if (prog) prog.style.transform = 'scaleX(' + (max > 0 ? y / max : 0) + ')';
    ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();
  if (up) up.onclick = () => scrollTo({ top: 0, behavior: 'smooth' });

  // mobile drawer
  const burger = $('#burger'), drawer = $('#drawer');
  if (burger && drawer) {
    const setDrawer = open => {
      document.body.classList.toggle('dr-open', open);
      burger.setAttribute('aria-expanded', open);
      drawer.setAttribute('aria-hidden', !open);
      if (open) $('#drx').focus(); else burger.focus({ preventScroll: true });
    };
    burger.onclick = () => setDrawer(true);
    $('#drx').onclick = () => setDrawer(false);
    $('#drbg').onclick = () => setDrawer(false);
    $$('#drawer a').forEach(a => a.addEventListener('click', () => setDrawer(false)));
    addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('dr-open')) setDrawer(false); });
    matchMedia('(min-width: 1041px)').addEventListener('change', e => { if (e.matches) setDrawer(false); });
  }

  // reveal on scroll, with direction variants and sibling stagger
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target; el.classList.add('in'); io.unobserve(el);
    setTimeout(() => { el.classList.remove('rv', 'in', 'rv-l', 'rv-r', 'rv-z'); el.style.transitionDelay = ''; }, 1900);
  }), { threshold: .12 });
  $$('.mt-photo, .wy-copy, .ytcopy, .ab-copy, .cd-copy').forEach(el => el.classList.add('rv-l'));
  $$('.mt-copy, .laptop, .vid-card').forEach(el => el.classList.add('rv-r'));
  $$('.ftc, .course, .wy-card, .rs-card, .sc, .tl-item, .mv-card, .step, .ov-card, .offer').forEach(el => el.classList.add('rv-z'));
  $$('.rv').forEach(el => {
    const sibs = [...el.parentElement.children].filter(c => c.classList.contains('rv'));
    el.style.transitionDelay = Math.min(sibs.indexOf(el) % 6, 5) * 90 + 'ms';
    io.observe(el);
  });

  // hero photo swap: tap to switch on touch screens (hover does it on desktop)
  const hartEl = $('#hart');
  if (hartEl) hartEl.addEventListener('click', () => { if (hartEl.classList.contains('has-alt')) hartEl.classList.toggle('swap'); });

  // hero photo depth: the photo, blob and element tiles shift with the mouse by different amounts
  const heroEl = $('.hero');
  if (hartEl && heroEl && matchMedia('(pointer: fine)').matches) {
    heroEl.addEventListener('pointermove', e => {
      const r = heroEl.getBoundingClientRect();
      hartEl.style.setProperty('--mx', (((e.clientX - r.left) / r.width - .5) * 2).toFixed(3));
      hartEl.style.setProperty('--my', (((e.clientY - r.top) / r.height - .5) * 2).toFixed(3));
    });
    heroEl.addEventListener('pointerleave', () => { hartEl.style.setProperty('--mx', 0); hartEl.style.setProperty('--my', 0); });
  }

  // contact page: the arch photo tilts towards the mouse
  const cxArt = $('.cx-art'), cxArch = $('.cx-arch');
  if (cxArt && cxArch && matchMedia('(pointer: fine)').matches) {
    cxArt.addEventListener('pointermove', e => {
      const r = cxArt.getBoundingClientRect();
      cxArch.style.setProperty('--ry', (((e.clientX - r.left) / r.width - .5) * 12).toFixed(2) + 'deg');
      cxArch.style.setProperty('--rx', (-((e.clientY - r.top) / r.height - .5) * 10).toFixed(2) + 'deg');
    });
    cxArt.addEventListener('pointerleave', () => { cxArch.style.setProperty('--rx', '0deg'); cxArch.style.setProperty('--ry', '0deg'); });
  }

  // gentle parallax in the hero
  const hart = $('.hart'), mol = $('.hero .mol, .pg-hero .mol');
  if (!reduce && (hart || mol)) {
    let pTick = false;
    const para = () => {
      const y = Math.min(scrollY, 900);
      if (hart) hart.style.transform = 'translate3d(0,' + (y * 0.12).toFixed(1) + 'px,0)';
      if (mol) mol.style.translate = '0 ' + (y * 0.3).toFixed(1) + 'px';
      pTick = false;
    };
    addEventListener('scroll', () => { if (!pTick) { pTick = true; requestAnimationFrame(para); } }, { passive: true });
  }

  // course cards: subtle 3D tilt that follows the pointer (mouse only)
  if (!reduce && matchMedia('(pointer: fine)').matches) {
    $$('.course').forEach(c => {
      c.addEventListener('pointermove', e => {
        const r = c.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        c.style.setProperty('--ry', (x * 6).toFixed(2) + 'deg');
        c.style.setProperty('--rx', (-y * 6).toFixed(2) + 'deg');
      });
      c.addEventListener('pointerleave', () => { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); });
    });
  }

  // count numbers up when they come into view
  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target, end = +el.dataset.count, t0 = performance.now(), dur = 1400;
    cio.unobserve(el);
    const step = t => { const p = Math.min((t - t0) / dur, 1); el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); };
    el.textContent = '0'; requestAnimationFrame(step);
  }), { threshold: .6 });
  $$('[data-count]').forEach(el => cio.observe(el));

  // course filter tabs (home page)
  $$('.tabs button[data-f]').forEach(b => b.onclick = () => {
    $$('.tabs button[data-f]').forEach(x => x.classList.toggle('on', x === b));
    const f = b.dataset.f;
    $$('.course[data-c]').forEach(c => { const show = f === 'all' || c.dataset.c.split(' ').includes(f); c.classList.toggle('hide', !show); if (show) c.classList.add('in'); });
  });

  // resource library filter tabs (resources page)
  $$('.rs-tabs button[data-rf]').forEach(b => b.onclick = () => {
    $$('.rs-tabs button').forEach(x => x.classList.toggle('on', x === b));
    const f = b.dataset.rf;
    $$('.rc[data-k]').forEach(c => { const show = f === 'all' || c.dataset.k === f; c.classList.toggle('hide', !show); if (show) c.classList.remove('rv'); });
  });

  // video grid: load muted autoplay players when near the screen
  const vgrid = $('#vgrid');
  if (vgrid) {
    const vio = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      vgrid.querySelectorAll('iframe[data-src]').forEach(fr => { fr.src = fr.dataset.src; fr.removeAttribute('data-src'); });
      vio.disconnect();
    }), { rootMargin: '300px' });
    vio.observe(vgrid);
  }

  // click-to-play video cards: <button class="vid-card" data-yt="VIDEO_ID">
  $$('.vid-card[data-yt]').forEach(card => card.addEventListener('click', () => {
    const id = card.dataset.yt;
    const fr = document.createElement('iframe');
    fr.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0&modestbranding=1&playsinline=1';
    fr.title = card.getAttribute('aria-label') || 'Video';
    fr.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    card.classList.add('playing');
    card.replaceChildren(fr);
  }, { once: true }));

  // course pages: tall YouTube-style card plays the lesson muted; tap opens the full video with sound
  const ytd = $('#ytd');
  if (ytd) {
    ytd.querySelector('.ytd-x').onclick = () => ytd.close();
    ytd.addEventListener('click', e => { if (e.target === ytd) ytd.close(); });
    ytd.addEventListener('close', () => { ytd.querySelector('.ytd-frame').innerHTML = ''; });
  }
  $$('.yshort').forEach((ys, k) => {
    const id = ys.dataset.yt, base = 'https://www.youtube-nocookie.com/embed/' + id;
    const fr = ys.querySelector('.ys-frame iframe');
    ys.querySelector('.ys-frame').style.backgroundImage = 'url(https://i.ytimg.com/vi/' + id + '/hqdefault.jpg)';
    fr.addEventListener('load', () => setTimeout(() => fr.classList.add('on'), 600));
    setTimeout(() => { fr.src = base + '?autoplay=1&mute=1&loop=1&playlist=' + id + '&controls=0&playsinline=1&rel=0&modestbranding=1&iv_load_policy=3&disablekb=1'; }, 800 + k * 400);
    if (ytd) ys.querySelector('.ys-hit').addEventListener('click', () => {
      ytd.querySelector('.ytd-frame').innerHTML = '<iframe src="' + base + '?autoplay=1&rel=0&modestbranding=1&playsinline=1" title="Course video" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>';
      ytd.showModal();
    });
  });

  // testimonials slider (home page)
  const track = $('#ttrack'), dots = $('#dots');
  if (track && dots) {
    const cards = $$('#ttrack .tcard');
    let idx = 0, timer;
    const go = i => { idx = (i + cards.length) % cards.length; track.style.transform = `translateX(${-idx * 100}%)`; [...dots.children].forEach((d, j) => d.classList.toggle('on', j === idx)); };
    const restart = () => { clearInterval(timer); timer = setInterval(() => go(idx + 1), 5000); };
    cards.forEach((_, i) => { const b = document.createElement('button'); b.setAttribute('aria-label', 'Show testimonial ' + (i + 1)); b.onclick = () => { go(i); restart(); }; dots.appendChild(b); });
    $('#tprev').onclick = () => { go(idx - 1); restart(); };
    $('#tnext').onclick = () => { go(idx + 1); restart(); };
    go(0); restart();
  }

  // real reviews lightbox with previous / next
  const lb = $('#lb');
  if (lb) {
    const lbImg = lb.querySelector('img'), shots = $$('.rv2-o');
    let li = 0;
    const show = i => {
      li = (i + shots.length) % shots.length;
      const c = shots[li];
      lbImg.src = c.querySelector('img').src;
      lbImg.alt = c.querySelector('img').alt;
      $('#lbcap').textContent = c.querySelector('b').textContent;
      $('#lbnum').textContent = (li + 1) + ' / ' + shots.length;
    };
    $$('.rv2').forEach(b => b.onclick = () => { show(+b.dataset.i); lb.showModal(); });
    lb.querySelector('.lb-prev').onclick = () => show(li - 1);
    lb.querySelector('.lb-next').onclick = () => show(li + 1);
    lb.querySelector('.lbx').onclick = () => lb.close();
    lb.addEventListener('click', e => { if (e.target === lb) lb.close(); });
    lb.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') show(li - 1); if (e.key === 'ArrowRight') show(li + 1); });
  }

  // accordions: one open at a time within each group (.faq, .acc)
  $$('.qa > button').forEach(b => b.onclick = () => {
    const qa = b.parentElement, group = qa.closest('.faq, .acc, .fqgrid') || document, open = qa.classList.contains('open');
    group.querySelectorAll('.qa').forEach(x => { x.classList.remove('open'); x.querySelector('button').setAttribute('aria-expanded', 'false'); });
    if (!open) { qa.classList.add('open'); b.setAttribute('aria-expanded', 'true'); }
  });

  // contact / webinar forms: open WhatsApp with the details filled in
  $$('form[data-wa]').forEach(f => f.addEventListener('submit', e => {
    e.preventDefault();
    const lines = [...new FormData(f)].filter(([, v]) => String(v).trim()).map(([k, v]) => k + ': ' + v);
    open('https://wa.me/918618692052?text=' + encodeURIComponent(f.dataset.wa + '\n' + lines.join('\n')), '_blank', 'noopener');
  }));

  // legal pages: highlight the table-of-contents entry for the section in view
  const toc = $$('.toc a[href^="#"]');
  if (toc.length) {
    const tio = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      toc.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
    }), { rootMargin: '-30% 0px -60% 0px' });
    toc.forEach(a => { const t = document.getElementById(a.getAttribute('href').slice(1)); if (t) tio.observe(t); });
  }
})();

/* study links page: search + board filter */
(() => {
  const q = document.getElementById('slq'); if (!q) return;
  const cards = [...document.querySelectorAll('.sl-page .sl-card')], empty = document.getElementById('slempty');
  const tabs = [...document.querySelectorAll('.sl-tabs button')];
  let board = 'all';
  const norm = t => t.toLowerCase().replace(/\s+/g, ' ').trim();
  function run() {
    const term = norm(q.value); let any = false;
    cards.forEach(c => {
      const inBoard = board === 'all' || c.classList.contains('sl-' + board);
      let cardHit = false;
      c.querySelectorAll('.sl-item').forEach(d => {
        let hits = 0;
        const subj = norm(d.querySelector('summary').textContent);
        d.querySelectorAll('.sl-list li').forEach(li => {
          const ok = !term || subj.includes(term) || norm(li.textContent).includes(term);
          li.hidden = !ok; if (ok) hits++;
        });
        d.hidden = !hits;
        if (term && hits) { d.removeAttribute('name'); d.open = true; }
        else if (!term) { d.setAttribute('name', d.dataset.n || d.getAttribute('name')); }
        if (hits) cardHit = true;
      });
      const show = inBoard && cardHit;
      c.hidden = !show; if (show) any = true;
    });
    empty.hidden = any;
  }
  document.querySelectorAll('.sl-page .sl-item').forEach(d => d.dataset.n = d.getAttribute('name'));
  q.addEventListener('input', run);
  tabs.forEach(b => b.addEventListener('click', () => { tabs.forEach(x => x.classList.toggle('on', x === b)); board = b.dataset.sf; run(); }));
})();

/* CTA + lead tracking (fires only if GA4 gtag / Meta fbq are installed on the page) */
(() => {
  const ev = (name, p) => { try { window.gtag && gtag('event', name, p); } catch (e) {} };
  const px = (name, p, custom) => { try { window.fbq && fbq(custom ? 'trackCustom' : 'track', name, p); } catch (e) {} };
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-track]'); if (!a) return;
    ev('cta_click', { cta: a.dataset.track, page: location.pathname });
    px('CTAClick', { cta: a.dataset.track }, true);
  });
  document.querySelectorAll('form[data-lead]').forEach(f => f.addEventListener('submit', () => {
    ev('generate_lead', { form: f.dataset.lead }); px('Lead', { content_name: f.dataset.lead });
  }));
})();

/* landing page: highlight the nav link for the section in view */
(() => {
  const links = [...document.querySelectorAll('.ng-nav a[href^="#"]')]; if (!links.length) return;
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-40% 0px -55% 0px' });
  links.forEach(a => { const t = document.querySelector(a.getAttribute('href')); if (t) io.observe(t); });
})();

/* tabbed module explorer (NextGen "What will you learn?") */
(() => {
  document.querySelectorAll('[data-tabs]').forEach(box => {
    const tabs = [...box.querySelectorAll('[role="tab"]')];
    const panels = tabs.map(t => document.getElementById(t.getAttribute('aria-controls')));
    const show = (i, focus) => {
      tabs.forEach((t, k) => { const on = k === i; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; panels[k].hidden = !on; });
      panels[i].classList.remove('nl-in'); void panels[i].offsetWidth; panels[i].classList.add('nl-in');
      if (focus) tabs[i].focus();
      tabs[i].scrollIntoView({ block: 'nearest', inline: 'nearest' });
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => show(i));
      t.addEventListener('keydown', e => {
        const k = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
        if (k) { e.preventDefault(); show((i + k + tabs.length) % tabs.length, true); }
        else if (e.key === 'Home') { e.preventDefault(); show(0, true); }
        else if (e.key === 'End') { e.preventDefault(); show(tabs.length - 1, true); }
      });
    });
    panels.forEach((p, k) => { p.hidden = k !== 0; });
    box.classList.add('is-tabs');
  });
})();
