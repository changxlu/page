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
if (!reducedMotion.matches) {
  const lines = [...document.querySelectorAll('.intro-line')].map(line => {
    const text = line.querySelector('.intro-text').textContent.trim();
    const typed = document.createElement('span');
    typed.className = 'intro-typed';
    typed.setAttribute('aria-hidden', 'true');
    line.append(typed);
    line.classList.add('is-typing');
    return { line, typed, characters: Array.from(text) };
  });
  const interval = 8;
  let activeLine = 0;
  let start;

  function finishLine({ line, typed }) {
    line.classList.remove('is-typing');
    typed.remove();
  }

  function typeBio(now) {
    if (reducedMotion.matches) {
      lines.slice(activeLine).forEach(finishLine);
      return;
    }

    start ??= now;
    const { typed, characters } = lines[activeLine];
    const count = Math.floor((now - start) / interval) + 1;
    if (count >= characters.length) {
      finishLine(lines[activeLine]);
      activeLine++;
      start = now;
    } else {
      typed.textContent = characters.slice(0, count).join('');
    }
    if (activeLine < lines.length) requestAnimationFrame(typeBio);
  }

  requestAnimationFrame(typeBio);
}

const snoopy = document.querySelector('.snoopy-walk');
const walkingLayout = matchMedia('(min-width: 68rem) and (prefers-reduced-motion: no-preference)');
let walkFrame;

function positionSnoopy() {
  walkFrame = undefined;
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const progress = Math.min(1, Math.max(0, window.scrollY / Math.max(1, scrollable)));
  const distance = Math.max(0, window.innerHeight - 176);
  const travel = progress * distance;
  const bob = Math.sin(window.scrollY / 21) * 1.5;
  snoopy.style.setProperty('--walk-offset', `${travel + bob}px`);
  snoopy.style.setProperty('--trail-length', `${Math.min(travel, 84)}px`);
}

function scheduleSnoopy() {
  if (walkingLayout.matches && walkFrame === undefined) {
    walkFrame = requestAnimationFrame(positionSnoopy);
  }
}

window.addEventListener('scroll', scheduleSnoopy, { passive: true });
window.addEventListener('resize', scheduleSnoopy);
walkingLayout.addEventListener('change', scheduleSnoopy);
scheduleSnoopy();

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
