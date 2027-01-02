const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// menu
const burger = $('.burger'), menu = $('#menu');
const setMenu = open => { menu.hidden = !open; burger.setAttribute('aria-expanded', open); };
burger.addEventListener('click', () => setMenu(menu.hidden));
menu.addEventListener('click', e => e.target.closest('a') && setMenu(false));
addEventListener('keydown', e => e.key === 'Escape' && setMenu(false));

// certificate viewer
const viewer = $('#viewer');
$$('.cert').forEach(b => b.addEventListener('click', () => {
  const img = viewer.querySelector('img');
  img.src = b.querySelector('img').src;
  img.alt = b.dataset.title + ' certificate';
  viewer.querySelector('a').href = b.dataset.pdf;
  viewer.showModal();
}));

$('#form').addEventListener('submit', e => {
  e.preventDefault();
  const { name, msg } = e.target.elements;
  window.open('https://wa.me/918758115051?text=' + encodeURIComponent(`Hi Om, I'm ${name.value.trim()}. ${msg.value.trim()}`), '_blank', 'noopener');
});

// letters settle from symbols into the real text
function scramble(el, text = el.dataset.text || el.textContent) {
  el.dataset.text = text;
  if (calm) { el.textContent = text; return; }
  const chars = '#$%&*+=<>_/01@';
  let step = 0;
  clearInterval(el.timer);
  el.timer = setInterval(() => {
    el.textContent = [...text].map((c, i) => i < step || c === ' ' ? c : chars[Math.random() * chars.length | 0]).join('');
    step += Math.max(1, text.length / 20);
    if (step >= text.length + 1) { clearInterval(el.timer); el.textContent = text; }
  }, 35);
}

// status line in the floating bar changes with the section
const lines = { home: 'Nice to see you', work: 'Real work only', do: 'What I can do', about: 'No half measures', contact: 'Make the first move' };
const spy = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting && lines[e.target.id]) scramble($('.status'), lines[e.target.id]);
}), { rootMargin: '-45% 0px -45% 0px' });
$$('section[id]').forEach(s => spy.observe(s));

// moving dot field behind the hero (own shader-like pattern on a 2D canvas)
const canvas = $('#field'), ctx = canvas.getContext('2d');
let w, h, visible = true, px = -999, py = -999, last = 0;
function size() { w = canvas.width = canvas.clientWidth; h = canvas.height = canvas.clientHeight; draw(0); }
function draw(t) {
  ctx.clearRect(0, 0, w, h);
  const gap = w < 600 ? 8 : 10, s = t / 2600;
  for (let y = 0; y < h; y += gap) for (let x = 0; x < w; x += gap) {
    const v = Math.sin(x / 85 + s) + Math.sin(y / 70 - s * 1.3) + Math.sin((x + y) / 120 + s * .7);
    const near = Math.max(0, 1 - Math.hypot(x - px, y - py) / 140);
    if (v < .35 && !near) continue;
    ctx.fillStyle = near ? `rgba(247,242,232,${near})` : `rgba(247,242,232,${Math.min(.24, (v - .35) / 6)})`;
    ctx.fillRect(x, y, gap / 2.4, gap / 2.4);
  }
}
new ResizeObserver(size).observe(canvas);
if (!calm) {
  new IntersectionObserver(e => visible = e[0].isIntersecting).observe(canvas);
  canvas.parentElement.addEventListener('pointermove', e => { const r = canvas.getBoundingClientRect(); px = e.clientX - r.left; py = e.clientY - r.top; });
  requestAnimationFrame(function tick(t) { if (visible && t - last > 50) { draw(t); last = t; } requestAnimationFrame(tick); });
}

// loader, pixel wipe and scroll reveals. Everything stays readable without GSAP.
if (!calm && window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);

  $$('[data-lines]').forEach(el => {
    el.setAttribute('aria-label', el.textContent);
    el.innerHTML = el.textContent.split(' ').map(word => `<span class="w" aria-hidden="true"><span>${word}</span></span>`).join(' ');
    gsap.set(el.querySelectorAll('.w>span'), { yPercent: 110 });
  });
  // headings carry the words, so keep paragraphs out of aria-label
  $$('p[data-lines]').forEach(p => { p.removeAttribute('aria-label'); p.querySelectorAll('[aria-hidden]').forEach(n => n.removeAttribute('aria-hidden')); });

  const reveal = () => {
    $$('[data-lines]').forEach(el => gsap.to(el.querySelectorAll('.w>span'), {
      yPercent: 0, duration: .8, ease: 'power4.out', stagger: .04,
      scrollTrigger: { trigger: el, start: 'top 92%', once: true }
    }));
    $$('[data-scramble]').forEach(el => ScrollTrigger.create({ trigger: el, start: 'top 95%', once: true, onEnter: () => scramble(el) }));
    gsap.fromTo('.cover>img', { scale: 1.2 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.cover', start: 'top bottom', end: 'bottom top', scrub: true } });
    ScrollTrigger.refresh();
  };

  const loader = document.body.appendChild(Object.assign(document.createElement('div'), { id: 'loader', className: 'mono' }));
  loader.setAttribute('aria-hidden', 'true');
  const count = { n: 0 };
  gsap.to(count, { n: 100, duration: 1.3, ease: 'power1.inOut', onUpdate: () => loader.textContent = Math.round(count.n) + '%', onComplete: () => {
    const cols = 8, cell = innerWidth / cols, rows = Math.ceil(innerHeight / cell);
    const grid = document.body.appendChild(Object.assign(document.createElement('div'), { id: 'pixels' }));
    grid.setAttribute('aria-hidden', 'true');
    grid.style.cssText = `grid-template-columns:repeat(${cols},1fr);grid-auto-rows:${cell + 1}px`;
    grid.innerHTML = '<i></i>'.repeat(cols * rows);
    loader.remove();
    reveal();
    gsap.to(grid.children, { autoAlpha: 0, duration: .05, stagger: { amount: .7, from: 'random' }, onComplete: () => grid.remove() });
  } });
}
