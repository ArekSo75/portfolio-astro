import { scroll, animate, stagger } from "motion";

const root = document.documentElement;
const live = root.classList.contains('js');
if (live) root.classList.add('js-on');

const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) {
      e.target.classList.add('in');
      io.unobserve(e.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

const EASE = [0.16, 1, 0.3, 1];
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const overlay = document.getElementById('menuOverlay');
const openBtn = document.getElementById('menuOpen');
const menuReduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const menuWide = matchMedia('(min-width: 801px)');

const menuWords = [];
if (overlay) {
  overlay.querySelectorAll('.menu-links a').forEach((a) => {
    const txt = a.textContent.trim();
    a.textContent = '';
    const mask = document.createElement('span'); mask.className = 'ml-mask';
    const word = document.createElement('span'); word.className = 'ml-word'; word.textContent = txt;
    mask.appendChild(word); a.appendChild(mask);
    menuWords.push(word);
  });
}

const isMenuOpen = () => !!overlay && overlay.classList.contains('open');
const setInert = (on) => document.querySelectorAll('main, footer').forEach((el) => { el.inert = on; });

function setToggle(open) {
  if (!openBtn) return;
  openBtn.classList.toggle('open', open);
  openBtn.setAttribute('aria-expanded', String(open));
  openBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}

function openMenu() {
  overlay.classList.add('open');
  setToggle(true);
  overlay.setAttribute('aria-hidden', 'false');
  document.body.classList.add('menu-open');
  document.body.style.overflow = 'hidden';
  setInert(true);
  if (!menuReduce && menuWords.length) {
    menuWords.forEach((w) => { w.style.transform = 'translateY(110%)'; });
    animate(menuWords, { y: ['110%', '0%'] }, { duration: 0.7, delay: stagger(0.06), ease: EASE });
  } else {
    menuWords.forEach((w) => { w.style.transform = 'none'; });
  }
  const first = overlay.querySelector('a');
  if (first) first.focus({ preventScroll: true });
}
function closeMenu(restoreFocus = false) {
  if (!isMenuOpen()) return;
  overlay.classList.remove('open');
  setToggle(false);
  overlay.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('menu-open');
  document.body.style.overflow = '';
  setInert(false);
  if (restoreFocus && openBtn) openBtn.focus({ preventScroll: true });
}
function toggleMenu() {
  if (isMenuOpen()) closeMenu(); else openMenu();
}

if (openBtn) openBtn.addEventListener('click', toggleMenu);
if (overlay) {
  overlay.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => closeMenu()));
}
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && isMenuOpen()) closeMenu(true); });
menuWide.addEventListener('change', (e) => { if (e.matches) closeMenu(); });

const reduceMotion = !live || matchMedia('(prefers-reduced-motion: reduce)').matches;

if (!reduceMotion) {
  document.querySelectorAll('.tile .shot').forEach((shot) => {
    scroll(
      animate(shot, { scale: [1.05, 1] }, { ease: 'linear' }),
      { target: shot.closest('.tile-media'), offset: ['start end', 'center center'] }
    );
  });
}

const heroMedia = document.querySelector('.hero-media');
const heroStack = document.querySelector('.hero-stack');
const heroShots = [...document.querySelectorAll('.hero-shot')];
const decoded = (img) => (img ? img.decode().catch(() => {}) : Promise.resolve());

let maskDone = Promise.resolve();
if (heroMedia) {
  if (reduceMotion) {
    heroMedia.style.clipPath = 'none';
    if (heroStack) heroStack.style.transform = 'none';
  } else {
    maskDone = Promise.all([Promise.race([decoded(heroShots[0]), wait(1200)]), wait(100)]).then(() => {
      animate(
        heroMedia,
        { clipPath: ['inset(100% 0 0 0 round 4px)', 'inset(0% 0 0 0 round 4px)'] },
        { duration: 1.0, ease: EASE }
      );
      if (heroStack) animate(heroStack, { y: ['10%', '0%'] }, { duration: 1.0, ease: EASE });
      return wait(1000);
    });
  }
}

let headlineDone = Promise.resolve();
const headline = document.querySelector('.hero-text h1');
if (headline) {
  const tokens = [];
  headline.childNodes.forEach((node) => {
    if (node.nodeType === 1 && node.tagName === 'BR') { tokens.push({ br: true }); return; }
    const mute = node.nodeType === 1 && node.classList && node.classList.contains('hl-mute');
    node.textContent.trim().split(/\s+/).filter(Boolean).forEach((w) => tokens.push({ w, mute }));
  });
  headline.textContent = '';
  const wordEls = [];
  tokens.forEach((tok, i) => {
    if (tok.br) { headline.appendChild(document.createElement('br')); return; }
    const parts = tok.w.split('-').map((p, j, arr) => (j < arr.length - 1 ? p + '-' : p)).filter(Boolean);
    parts.forEach((p, j) => {
      const mask = document.createElement('span');
      mask.className = 'mask';
      const inner = document.createElement('span');
      inner.className = 'word';
      if (tok.mute) inner.classList.add('word--mute');
      inner.textContent = p;
      mask.appendChild(inner);
      headline.appendChild(mask);
      if (j < parts.length - 1) headline.appendChild(document.createTextNode('\u200B'));
      wordEls.push(inner);
    });
    if (i < tokens.length - 1 && !tokens[i + 1].br) headline.appendChild(document.createTextNode(' '));
  });

  headline.classList.add('split');

  if (reduceMotion) {
    wordEls.forEach((el) => { el.style.transform = 'none'; });
  } else {
    const delay = heroMedia ? 450 : 100;
    setTimeout(() => {
      animate(
        wordEls,
        { y: ['115%', '0%'] },
        { duration: 0.9, delay: stagger(0.03), ease: EASE }
      );
    }, delay);
    headlineDone = wait(delay + 900 + 30 * wordEls.length);
  }
}

const sendLinks = document.querySelectorAll('.send');
if (sendLinks.length) {
  if (reduceMotion) sendLinks.forEach((l) => { l.style.opacity = '1'; });
  else setTimeout(() => animate(sendLinks, { opacity: [0, 1], y: [24, 0] }, { duration: 0.6, delay: stagger(0.08), ease: EASE }), 1150);
}

if (heroShots.length > 1 && !reduceMotion) {
  let cur = 0, z = 1, timer = 0, visible = true, ready = false;
  const HOLD = 700;
  const FADE = 0.25;
  heroShots.forEach((s, i) => { s.style.opacity = i === 0 ? '1' : '0'; s.style.zIndex = i === 0 ? '1' : '0'; });
  const tick = () => {
    cur = (cur + 1) % heroShots.length;
    const el = heroShots[cur];
    el.style.opacity = '0';
    el.style.zIndex = String(++z + 1);
    animate(el, { opacity: 1 }, { duration: FADE, ease: 'easeOut' });
  };
  const sync = () => {
    const run = ready && visible && !document.hidden;
    if (run && !timer) timer = setInterval(tick, HOLD);
    else if (!run && timer) { clearInterval(timer); timer = 0; }
  };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); }).observe(heroMedia || heroShots[0]);
  document.addEventListener('visibilitychange', sync);
  Promise.all([maskDone, headlineDone, ...heroShots.map(decoded)]).then(() => { ready = true; sync(); });
}

const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

const tileMedia = document.querySelectorAll('.tile-media');

if (finePointer && tileMedia.length) {
  document.body.classList.add('cursor-badge-on');

  const badge = document.createElement('div');
  badge.className = 'cursor-badge';
  badge.setAttribute('aria-hidden', 'true');
  badge.innerHTML = '<div class="cursor-badge-ball"><span></span></div>';
  document.body.appendChild(badge);
  const label = badge.querySelector('span');

  let px = -1;
  let py = -1;
  let queued = false;
  let tile = null;

  const sync = () => {
    queued = false;
    const el = px < 0 ? null : document.elementFromPoint(px, py);
    const media = el ? el.closest('.tile-media') : null;
    const next = media ? media.closest('.tile') : null;
    if (next && next !== tile) label.textContent = next.dataset.badge || 'See Case';
    tile = next;
    badge.classList.toggle('is-on', !!media);
    if (!media) badge.classList.remove('is-down');
  };
  const queue = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(sync);
  };

  addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    px = e.clientX;
    py = e.clientY;
    badge.style.transform = `translate(${px}px, ${py}px)`;
    queue();
  }, { passive: true });
  addEventListener('scroll', queue, { passive: true, capture: true });
  document.addEventListener('pointerout', (e) => {
    if (e.relatedTarget) return;
    px = -1;
    queue();
  });
  addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    px = -1;
    sync();
  });
  tileMedia.forEach((media) => {
    media.addEventListener('pointerdown', () => badge.classList.add('is-down'));
    media.addEventListener('pointerup', () => badge.classList.remove('is-down'));
  });
}

const clips = document.querySelectorAll('video[data-autoplay]');
if (clips.length) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clipIo = new IntersectionObserver((entries) => {
    entries.forEach(({ target: v, isIntersecting }) => {
      if (!isIntersecting) { v.pause(); return; }
      if (still) return;
      if (v.preload === 'none') v.preload = 'auto';
      v.play().catch(() => {});
    });
  }, { rootMargin: '200px 0px' });
  clips.forEach((v) => {
    if (still) { v.removeAttribute('autoplay'); v.pause(); }
    clipIo.observe(v);
  });
}

const plxCover = document.querySelector('[data-cover-plx]');
if (plxCover && !CSS.supports('animation-timeline: view()') && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  let plxRaf = 0;
  const plxTick = () => {
    plxRaf = 0;
    const vh = window.innerHeight;
    const r = plxCover.getBoundingClientRect();
    if (r.bottom < 0 || r.top > vh) return;
    const p = Math.max(-1, Math.min(1, (vh / 2 - (r.top + r.height / 2)) / (vh / 2 + r.height / 2)));
    plxCover.style.setProperty('--plx-y', `${(p * 8).toFixed(2)}%`);
  };
  const plxQueue = () => { if (!plxRaf) plxRaf = requestAnimationFrame(plxTick); };
  addEventListener('scroll', plxQueue, { passive: true });
  addEventListener('resize', plxQueue);
  plxTick();
}
