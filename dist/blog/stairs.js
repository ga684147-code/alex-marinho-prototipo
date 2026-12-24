// Scroll-driven adaptation of the stairs interaction referenced by Skiper UI.
const hero = document.querySelector('.edition-hero');
const steps = [...hero.querySelectorAll('.hero-stairs i')];
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let frame = 0;
function draw() {
  frame = 0;
  if (motion.matches) return;
  const bounds = hero.getBoundingClientRect();
  const progress = Math.max(0, Math.min(1, -bounds.top / bounds.height));
  steps.forEach((step, index) => {
    const phase = Math.max(0, Math.min(1, (progress - index * .075) / .7));
    const eased = phase * phase * (3 - 2 * phase);
    step.style.transform = 'scaleY(' + eased + ')';
  });
}
function schedule() {
  if (!frame) frame = requestAnimationFrame(draw);
}
window.addEventListener('scroll', schedule, {passive:true});
new ResizeObserver(schedule).observe(hero);
motion.addEventListener('change', schedule);
schedule();
