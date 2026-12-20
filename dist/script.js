'use strict';
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const portrait = matchMedia('(max-width: 640px)');

/* Header state + mobile menu */
const header = $('.site-header'), nav = $('#site-nav'), toggle = $('.menu-toggle');
const onScroll = () => header.classList.toggle('scrolled', scrollY > 24);
addEventListener('scroll', onScroll, { passive: true }); onScroll();
const setMenu = open => {
  nav.classList.toggle('open', open); header.classList.toggle('menu-open', open);
  toggle.setAttribute('aria-expanded', String(open)); toggle.textContent = open ? 'Close' : 'Menu';
};
toggle.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
$$('a', nav).forEach(a => a.addEventListener('click', () => setMenu(false)));
addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); toggle.focus(); } });

/* Active section in nav */
const links = new Map($$('a[href^="#"]', nav).map(a => [a.getAttribute('href').slice(1), a]));
const navMap = { chefonline: 'work', slick: 'work', logo: 'work', studies: 'films' };
const spy = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const id = navMap[entry.target.id] || entry.target.id;
    links.forEach((a, key) => a.classList.toggle('active', key === id));
  });
}, { rootMargin: '-45% 0px -50% 0px' });
$$('main section[id]').forEach(s => spy.observe(s));

/* Hero film: load only when motion is allowed; pick orientation.
   The film is driven by the scroll: it plays at a speed set by how hard the wheel
   (or finger, or keys) moves the page, eases off, and stops when the scrolling stops. */
const hero = $('.hero-film');
function loadHero() {
  if (reduced.matches) { hero.pause(); hero.removeAttribute('src'); hero.load(); return; }
  const src = portrait.matches ? hero.dataset.srcPortrait : hero.dataset.src;
  if (hero.getAttribute('src') !== src) {
    hero.preload = 'auto';
    hero.src = src; hero.poster = portrait.matches ? 'assets/materials/P01.jpg' : 'assets/materials/L01.jpg';
    hero.load();
  }
}
loadHero();
reduced.addEventListener('change', loadHero);
portrait.addEventListener('change', loadHero);
{
  let energy = 0, raf = 0, lastY = scrollY, playing = false;
  const MAX_RATE = 4, MIN_RATE = 0.12;
  const kick = amount => {
    if (reduced.matches || document.hidden) return;
    energy = Math.min(energy + amount, MAX_RATE);
    if (!raf) raf = requestAnimationFrame(tick);
  };
  function tick() {
    energy *= 0.9;                                   // friction: the film coasts to a halt
    if (energy < MIN_RATE || scrollY > innerHeight * 1.2) {
      energy = 0; raf = 0;
      if (playing) { hero.pause(); playing = false; }
      return;
    }
    hero.playbackRate = Math.max(0.25, energy);
    if (!playing) { playing = true; hero.play().catch(() => { playing = false; }); }
    raf = requestAnimationFrame(tick);
  }
  addEventListener('wheel', e => kick(Math.min(Math.abs(e.deltaY) + Math.abs(e.deltaX), 240) / 100), { passive: true });
  addEventListener('scroll', () => { const d = Math.abs(scrollY - lastY); lastY = scrollY; kick(Math.min(d, 200) / 140); }, { passive: true });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { hero.pause(); playing = false; energy = 0; } });
}

/* Reveal on scroll */
if (!reduced.matches && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('in'); io.unobserve(entry.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  $$('.index-list li, .rundown li, .service-list li, .about-copy p, .contact-mail').forEach(el => { el.classList.add('reveal'); io.observe(el); });
}

/* Scroll-driven motion: hero exit, projector-gate frames, converging titles, timecode */
{
  const heroEl = $('.hero'), reel = $('.reel'), tc = $('.reel-tc'), scene = $('.reel-scene');
  const tracked = $$('.frame, .doc-card, .section h2');
  const live = new Set();
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const ease = t => 1 - Math.pow(1 - t, 3);
  const watch = new IntersectionObserver(entries => entries.forEach(en => {
    if (en.isIntersecting) live.add(en.target);
    else { live.delete(en.target); en.target.style.setProperty('--p', en.boundingClientRect.top > 0 ? 0 : 1); }
    request();
  }), { rootMargin: '10% 0px' });
  const scenes = $$('main section[aria-labelledby]').map(s => ({ s, name: $('#' + s.getAttribute('aria-labelledby'))?.textContent.trim() || '' }));
  const pad = n => String(n).padStart(2, '0');
  let ticking = false, motion = false;

  function frame() {
    ticking = false;
    const vh = innerHeight, y = scrollY;
    if (motion) {
      heroEl.style.setProperty('--h', clamp(y / heroEl.offsetHeight).toFixed(3));
      live.forEach(el => {
        const top = el.getBoundingClientRect().top;
        const span = el.matches('h2') ? vh * .45 : vh * .55;
        el.style.setProperty('--p', ease(clamp((vh - top) / span)).toFixed(3));
      });
    }
    const max = document.documentElement.scrollHeight - vh;
    reel.style.setProperty('--reel', motion ? clamp(y / max).toFixed(4) : 0);
    reel.classList.toggle('on', y > heroEl.offsetHeight * .8);
    const f = Math.round(y), fr = f % 24, s = Math.floor(f / 24);   // one pixel scrolled = one frame at 24 fps
    tc.textContent = `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}:${pad(fr)}`;
    let cur = scenes[0];
    for (const sc of scenes) if (sc.s.getBoundingClientRect().top < vh * .5) cur = sc;
    if (cur && scene.textContent !== cur.name) scene.textContent = cur.name;
  }
  const request = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };

  function setMotion() {
    motion = !reduced.matches;
    if (motion) tracked.forEach(el => watch.observe(el));
    else { watch.disconnect(); live.clear(); tracked.forEach(el => el.style.removeProperty('--p')); heroEl.style.removeProperty('--h'); }
    request();
  }
  setMotion();
  reduced.addEventListener('change', setMotion);
  addEventListener('scroll', request, { passive: true });
  addEventListener('resize', request);
}

/* Player dialog: embeds YouTube / Drive films and local studies */
const player = $('#player'), stage = $('#player-stage'), titleEl = $('#player-title'), external = $('#player-external');
let lastTrigger = null;
// Inside a sandboxed preview frame, third-party embeds are blocked: open films as plain links instead.
const framed = (() => { try { return window.self !== window.top; } catch { return true; } })();
function openPlayer({ title, ratio, iframe, video, href }) {
  stage.replaceChildren();
  stage.style.setProperty('--ratio', ratio.replace('/', ' / '));
  player.classList.toggle('portrait', ratio === '9/16');
  titleEl.textContent = title;
  if (href) { external.href = href; external.hidden = false; } else external.hidden = true;
  if (iframe) {
    const f = document.createElement('iframe');
    f.src = iframe; f.title = title; f.allow = 'autoplay; fullscreen; encrypted-media; picture-in-picture'; f.allowFullscreen = true;
    stage.append(f);
  } else {
    const v = document.createElement('video');
    v.src = video; v.controls = true; v.playsInline = true; v.autoplay = !reduced.matches; v.setAttribute('aria-label', title);
    stage.append(v);
  }
  player.showModal();
}
function closePlayer() { if (player.open) player.close(); }
player.addEventListener('close', () => { stage.replaceChildren(); lastTrigger?.focus(); });
player.addEventListener('click', e => { if (e.target === player) closePlayer(); });
$('#player-close').addEventListener('click', closePlayer);

$$('.film[data-embed]').forEach(card => card.addEventListener('click', e => {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0 || framed || typeof player.showModal !== 'function') return;
  e.preventDefault(); lastTrigger = card;
  openPlayer({ title: card.dataset.title, ratio: card.dataset.ratio, iframe: card.dataset.embed, href: card.href });
}));
$$('.study').forEach(card => card.addEventListener('click', () => {
  lastTrigger = card;
  const tall = portrait.matches;
  if (typeof player.showModal !== 'function') { location.href = tall ? card.dataset.videoPortrait : card.dataset.video; return; }
  openPlayer({ title: card.dataset.title, ratio: card.dataset.ratio || (tall ? '9/16' : '16/9'), video: tall ? card.dataset.videoPortrait : card.dataset.video });
}));

/* Previews: every film shows its first 12 seconds, muted and looping, while hovered
   (or, on touch screens, while it sits in the middle of the screen). */
{
  const SECONDS = 12;
  const ytId = url => (url.match(/embed\/([\w-]{11})/) || [])[1];
  let current = null;
  function start(card) {
    if (reduced.matches || current === card) return;
    stop();
    const frame = card.querySelector('.frame');
    if (!frame) return;
    let el;
    if (card.classList.contains('study')) {
      el = document.createElement('video');
      el.src = portrait.matches ? card.dataset.videoPortrait : card.dataset.video;
      el.muted = true; el.playsInline = true; el.autoplay = true; el.preload = 'auto';
      el.addEventListener('timeupdate', () => { if (el.currentTime >= SECONDS) el.currentTime = 0; });
      el.addEventListener('playing', () => el.classList.add('on'), { once: true });
    } else {
      const id = ytId(card.dataset.embed || '');
      if (!id || framed) return;                       // Drive films and sandboxed previews keep the still
      el = document.createElement('iframe');
      el.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&controls=0&playsinline=1&rel=0&modestbranding=1&disablekb=1&iv_load_policy=3&start=0&end=${SECONDS}&loop=1&playlist=${id}`;
      el.allow = 'autoplay; encrypted-media'; el.tabIndex = -1; el.title = '';
      el.addEventListener('load', () => setTimeout(() => el.classList.add('on'), 3000), { once: true });
    }
    el.className = 'peek'; el.setAttribute('aria-hidden', 'true');
    frame.insertBefore(el, frame.querySelector('.play'));
    current = card;
  }
  function stop() {
    if (!current) return;
    current.querySelector('.peek')?.remove();
    current = null;
  }
  const cards = $$('.film, .study').filter(c => c.querySelector('.frame'));
  const canHover = matchMedia('(hover: hover)');
  let timer;
  cards.forEach(card => {
    card.addEventListener('pointerenter', () => { if (!canHover.matches) return; clearTimeout(timer); timer = setTimeout(() => start(card), 180); });
    card.addEventListener('pointerleave', () => { clearTimeout(timer); if (current === card) stop(); });
    card.addEventListener('click', stop);
  });
  if ('IntersectionObserver' in window) {
    const mid = new IntersectionObserver(entries => {
      if (canHover.matches) return;
      entries.forEach(en => {
        if (en.isIntersecting) start(en.target);
        else if (current === en.target) stop();
      });
    }, { rootMargin: '-42% 0px -42% 0px' });
    cards.forEach(c => mid.observe(c));
  }
  player.addEventListener('close', stop);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
}
