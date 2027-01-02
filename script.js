const viewer = document.getElementById('viewer');
document.querySelectorAll('[data-img]').forEach(button => {
  button.addEventListener('click', () => {
    const image = viewer.querySelector('img');
    image.src = button.querySelector('img').src;
    image.alt = button.querySelector('strong').textContent + ' certificate';
    viewer.querySelector('a').href = button.dataset.pdf;
    viewer.showModal();
  });
});

document.getElementById('form').addEventListener('submit', event => {
  event.preventDefault();
  const { name, msg } = event.target.elements;
  const text = `Hi Om, I'm ${name.value.trim()}. ${msg.value.trim()}`;
  window.open(`https://wa.me/918758115051?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
});

// Content is visible without GSAP; motion is only added on top.
if (window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    gsap.timeline({ defaults: { ease: 'power4.out' } })
      .from('.line > span', { yPercent: 110, duration: 1.1, stagger: 0.12 })
      .from('.portrait', { autoAlpha: 0, y: 40, duration: 0.9 }, 0.2)
      .from('.intro', { autoAlpha: 0, duration: 0.6 }, '-=0.5');
    gsap.fromTo('.poster p', { yPercent: 25 }, {
      yPercent: -25, ease: 'none',
      scrollTrigger: { trigger: '.poster', start: 'top bottom', end: 'bottom top', scrub: true }
    });
  });
}
