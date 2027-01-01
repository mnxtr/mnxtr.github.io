/** Filter existing cards without moving them or changing their content. */
export function initProjectFilters() {
  const cards = [...document.querySelectorAll('[data-tech]')];
  if (!cards.length) {
    return;
  }

  const stacks = new Map();
  const cardStacks = new Map(
    cards.map((card) => {
      const tags = card.dataset.tech.split(/[\s,]+/).filter(Boolean);
      tags.forEach((tag) => stacks.set(tag.toLowerCase(), tag));
      return [card, tags.map((tag) => tag.toLowerCase())];
    }),
  );
  let filters = document.querySelector('[data-project-filters]');
  if (!filters) {
    filters = document.createElement('div');
    filters.dataset.projectFilters = '';
    filters.className = 'project-filters';
    const labels = { react: 'React', fastapi: 'FastAPI', ai: 'AI', postgresql: 'PostgreSQL' };
    [['all', 'All'], ...[...stacks].map(([key, label]) => [key, labels[key] || label])].forEach(
      ([value, label]) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.dataset.projectFilter = value;
        button.textContent = label;
        filters.appendChild(button);
      },
    );
    cards[0].parentElement.before(filters);
  }
  if (filters.dataset.initialized) {
    return;
  }
  filters.dataset.initialized = 'true';
  filters.setAttribute('role', 'group');
  filters.setAttribute('aria-label', 'Filter projects by technology');
  const buttons = [...filters.querySelectorAll('[data-project-filter]')];
  const apply = (value) => {
    const selected = value.toLowerCase();
    cardStacks.forEach((tags, card) => {
      card.hidden = selected !== 'all' && !tags.includes(selected);
    });
    buttons.forEach((button) => {
      const active = button.dataset.projectFilter.toLowerCase() === selected;
      button.setAttribute('aria-pressed', String(active));
      button.classList.toggle('active', active);
    });
  };
  buttons.forEach((button) => {
    button.addEventListener('click', () => apply(button.dataset.projectFilter));
  });
  apply('all');
}

export function initBackToTop() {
  let button = document.getElementById('backToTop');
  if (!button) {
    button = document.createElement('button');
    button.id = 'backToTop';
    button.type = 'button';
    button.className = 'back-to-top';
    button.textContent = '↑';
    button.setAttribute('aria-label', 'Back to top');
    button.title = 'Back to top';
    document.body.appendChild(button);
  }
  if (button.dataset.initialized) {
    return;
  }
  button.dataset.initialized = 'true';
  const hero = document.querySelector('[data-hero], #hero, .hero, main > section');
  const update = () => {
    const pastHero = hero
      ? hero.getBoundingClientRect().bottom <= 0
      : window.scrollY > window.innerHeight;
    button.hidden = !pastHero;
  };
  let scheduled = false;
  const requestUpdate = () => {
    if (scheduled) {
      return;
    }
    scheduled = true;
    window.requestAnimationFrame(() => {
      scheduled = false;
      update();
    });
  };
  button.addEventListener('click', () => {
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'instant' : 'smooth' });
  });
  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate);
  update();
}

/** Enhance existing image containers; cached and broken images never shimmer forever. */
export function initImageSkeletons() {
  const containers = new Map();
  document.querySelectorAll('img[loading="lazy"]').forEach((image) => {
    const container = image.parentElement;
    if (!container || container === document.body) {
      return;
    }
    if (!containers.has(container)) {
      containers.set(container, []);
    }
    containers.get(container).push(image);
  });
  containers.forEach((images, container) => {
    const pending = new Set(images.filter((image) => !image.complete));
    container.classList.toggle('skeleton', pending.size > 0);
    pending.forEach((image) => {
      const settle = () => {
        image.removeEventListener('load', settle);
        image.removeEventListener('error', settle);
        pending.delete(image);
        if (!pending.size) {
          container.classList.remove('skeleton');
        }
      };
      image.addEventListener('load', settle);
      image.addEventListener('error', settle);
    });
  });
}
