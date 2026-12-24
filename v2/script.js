'use strict';
{
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const root = document.documentElement;
  const bar = $('.bar'), tl = $('.tl'), head = $('.head'), headTc = $('.head .tc'), liveTc = $('.screen .tc');
  const lanes = Object.fromEntries($$('.trk').map(t => [t.dataset.t, $('.lane', t)]));
  const blocks = $$('[data-track]');
  const sections = $$('main section[id]');
  const navLinks = $$('.bar nav a');
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const pad = n => String(n).padStart(2, '0');
  const timecode = px => { const f = Math.max(0, Math.round(px)), s = Math.floor(f / 24); return `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}:${pad(f % 24)}`; };

  // One segment per block, on its track. Positions are worked out from the page itself.
  const segs = blocks.map(b => {
    const s = document.createElement('div');
    s.className = 'seg'; s.textContent = b.dataset.name;
    s.addEventListener('click', () => b.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }));
    lanes[b.dataset.track].append(s);
    return { b, s, a: 0, z: 0 };
  });

  let max = 1, mark = 0, laneW = 0, ticking = false;
  function layout() {
    root.style.setProperty('--bar', bar.offsetHeight + 'px');
    tl.style.top = bar.offsetHeight - 1 + 'px';
    max = Math.max(1, root.scrollHeight - innerHeight);
    mark = innerHeight * .4;
    laneW = lanes.V1.clientWidth;
    for (const g of segs) {
      const r = g.b.getBoundingClientRect(), top = r.top + scrollY;
      g.a = clamp((top - mark) / max); g.z = clamp((top + r.height - mark) / max);
      const w = Math.max(.012, g.z - g.a);
      g.s.style.width = w * 100 + '%';
      g.s.style.left = Math.min(g.a, 1 - w) * 100 + '%';
    }
    draw();
  }
  function draw() {
    ticking = false;
    const p = clamp(scrollY / max);
    head.style.setProperty('--x', (p * laneW).toFixed(1));
    head.classList.toggle('flip', p > .82);
    const tc = timecode(scrollY);
    headTc.textContent = tc; liveTc.textContent = tc;
    for (const g of segs) g.s.classList.toggle('on', p >= g.a && p < g.z);
    let cur = '';
    for (const s of sections) if (s.getBoundingClientRect().top < innerHeight * .45) cur = s.id;
    navLinks.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + cur));
  }
  const request = () => { if (!ticking) { ticking = true; requestAnimationFrame(draw); } };
  addEventListener('scroll', request, { passive: true });
  const sizes = new ResizeObserver(() => layout());
  sizes.observe(document.body);
  addEventListener('load', layout);
  layout();

  // Player: embed in page where the browser allows it; inside a sandboxed preview, the link opens instead.
  const player = $('#player'), stage = $('#pstage'), ptitle = $('#ptitle'), pext = $('#pext');
  const framed = (() => { try { return self !== top; } catch { return true; } })();
  let last = null;
  document.addEventListener('click', e => {
    const a = e.target.closest('a[data-embed]');
    if (!a || framed || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0 || typeof player.showModal !== 'function') return;
    e.preventDefault(); last = a;
    const f = document.createElement('iframe');
    f.src = a.dataset.embed; f.allow = 'autoplay; fullscreen; encrypted-media; picture-in-picture'; f.allowFullscreen = true;
    const t = $('.ct', a)?.textContent || $('b', a.closest('figure') || a)?.textContent || $('span:nth-child(2)', a)?.textContent || 'Film';
    f.title = t; ptitle.textContent = t; pext.href = a.href;
    stage.replaceChildren(f); player.showModal();
  });
  $('#pclose').addEventListener('click', () => player.close());
  player.addEventListener('click', e => { if (e.target === player) player.close(); });
  player.addEventListener('close', () => { stage.replaceChildren(); last?.focus(); });

  // Copy the email address
  $$('.copy').forEach(btn => btn.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(btn.dataset.copy); btn.textContent = 'Copied'; }
    catch { btn.textContent = 'Select and copy the address'; }
    setTimeout(() => { btn.textContent = 'Copy address'; }, 2200);
  }));
}

/* Previews: hovering a film (or, on touch screens, scrolling it to the middle of the
   screen) plays its first 12 seconds, muted and looping, over the still. */
(() => {
  const SECONDS = 12;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const framed = (() => { try { return self !== top; } catch { return true; } })();
  if (framed) return;                                   // sandboxed previews block YouTube
  const canHover = matchMedia('(hover: hover)');
  const cards = [...document.querySelectorAll('a[data-embed]')].filter(a => a.querySelector('.thumb, img'));
  let current = null, timer;
  const box = a => a.querySelector('.thumb') || a;
  function start(a) {
    if (reduced.matches || current === a) return;
    const id = (a.dataset.embed.match(/embed\/([\w-]{11})/) || [])[1];
    if (!id) return;
    stop();
    const f = document.createElement('iframe');
    f.className = 'peek'; f.setAttribute('aria-hidden', 'true'); f.tabIndex = -1; f.title = '';
    f.allow = 'autoplay; encrypted-media';
    f.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&controls=0&playsinline=1&rel=0&modestbranding=1&disablekb=1&iv_load_policy=3&start=0&end=${SECONDS}&loop=1&playlist=${id}`;
    f.addEventListener('load', () => setTimeout(() => f.classList.add('on'), 3000), { once: true });
    const b = box(a), img = b.querySelector('img');
    img ? img.after(f) : b.prepend(f);
    current = a;
  }
  function stop() { if (current) { current.querySelector('.peek')?.remove(); current = null; } }
  cards.forEach(a => {
    a.addEventListener('pointerenter', () => { if (!canHover.matches) return; clearTimeout(timer); timer = setTimeout(() => start(a), 180); });
    a.addEventListener('pointerleave', () => { clearTimeout(timer); if (current === a) stop(); });
    a.addEventListener('click', stop);
  });
  if ('IntersectionObserver' in window) {
    const mid = new IntersectionObserver(es => { if (canHover.matches) return; es.forEach(en => en.isIntersecting ? start(en.target) : current === en.target && stop()); }, { rootMargin: '-42% 0px -42% 0px' });
    cards.forEach(a => mid.observe(a));
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
})();
