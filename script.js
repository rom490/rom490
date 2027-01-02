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

// scroll reveals. Everything stays readable without GSAP.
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

  // rows draw their line and settle as they arrive
  $$('.roles li').forEach(li => ScrollTrigger.create({ trigger: li, start: 'top 94%', once: true, onEnter: () => {
    li.classList.add('in'); li.querySelectorAll('span').forEach(n => scramble(n));
  } }));
  // headings and media tear for a moment as they come into view
  $$('h1,h2,h3,.shot').forEach(el => ScrollTrigger.create({ trigger: el, start: 'top 88%', once: true, onEnter: () => {
    el.classList.add('glitch'); setTimeout(() => el.classList.remove('glitch'), 600);
  } }));

  window.intro ? intro(reveal) : reveal();
}
