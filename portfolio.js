const filters = document.querySelector('.filters');
const filterButtons = [...filters.querySelectorAll('button')];
const cards = [...document.querySelectorAll('.card[data-category]')];
const filterResult = document.querySelector('#filter-result');

filters.hidden = false;
filters.addEventListener('click', event => {
  const selected = event.target.closest('button[data-filter]');
  if (!selected) return;

  const category = selected.dataset.filter;
  for (const button of filterButtons) {
    button.setAttribute('aria-pressed', button === selected);
  }

  let count = 0;
  for (const card of cards) {
    card.hidden = category !== 'all' && !card.dataset.category.split(' ').includes(category);
    if (!card.hidden) count++;
  }
  filterResult.textContent = `Showing ${count} of ${cards.length} experiences.`;
});

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const intro = document.querySelector('.intro');
const introText = intro.querySelector('.intro-text');

if (!reducedMotion.matches) {
  const typed = document.createElement('span');
  typed.className = 'intro-typed';
  typed.setAttribute('aria-hidden', 'true');
  intro.append(typed);
  intro.classList.add('is-typing');

  const characters = Array.from(introText.textContent);
  const interval = 20;
  let start;
  let visibleCount = 0;

  function typeBio(now) {
    start ??= now;
    const nextCount = Math.floor((now - start) / interval) + 1;

    if (reducedMotion.matches || nextCount >= characters.length) {
      intro.classList.remove('is-typing');
      typed.remove();
      return;
    }
    if (nextCount !== visibleCount) {
      typed.textContent = characters.slice(0, nextCount).join('');
      visibleCount = nextCount;
    }
    requestAnimationFrame(typeBio);
  }

  requestAnimationFrame(typeBio);
}

if ('IntersectionObserver' in window && 'animate' in Element.prototype) {
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      if (!reducedMotion.matches) {
        entry.target.animate(
          [
            { opacity: 0.72, transform: 'translateY(9px)' },
            { opacity: 1, transform: 'translateY(0)' }
          ],
          { duration: 360, easing: 'ease-out' }
        );
      }
      reveal.unobserve(entry.target);
    }
  });
  for (const card of cards) reveal.observe(card);
}
