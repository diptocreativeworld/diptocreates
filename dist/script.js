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

/* Hero film: load only when motion is allowed; pick orientation */
const hero = $('.hero-film');
function loadHero() {
  if (reduced.matches) { hero.pause(); hero.removeAttribute('src'); hero.load(); return; }
  const src = portrait.matches ? hero.dataset.srcPortrait : hero.dataset.src;
  if (hero.getAttribute('src') !== src) { hero.src = src; hero.poster = portrait.matches ? 'assets/materials/P01.jpg' : 'assets/materials/L01.jpg'; }
  hero.play().catch(() => {});
}
loadHero();
reduced.addEventListener('change', loadHero);
portrait.addEventListener('change', loadHero);
document.addEventListener('visibilitychange', () => { if (document.hidden) hero.pause(); else if (!reduced.matches) hero.play().catch(() => {}); });

/* Reveal on scroll */
if (!reduced.matches && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('in'); io.unobserve(entry.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  $$('.section-head, .case-head, .doc-card, .index-list li, .film:not(.ep), .rundown li, .study, .service-list li, .about-copy, .contact-mail').forEach(el => { el.classList.add('reveal'); io.observe(el); });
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
