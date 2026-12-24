const rail = document.querySelector('.rail-window');
const previous = document.querySelector('[data-step="-1"]');
const next = document.querySelector('[data-step="1"]');
function updateControls() {
  previous.disabled = rail.scrollLeft < 2;
  next.disabled = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 2;
}
for (const button of [previous, next]) {
  button.addEventListener('click', () => {
    const distance = rail.children[1].offsetLeft - rail.children[0].offsetLeft;
    rail.scrollBy({left: Number(button.dataset.step) * distance, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
  });
}
rail.addEventListener('scroll', updateControls, {passive:true});
new ResizeObserver(updateControls).observe(rail);
updateControls();
