/**
 * Main JavaScript for Portfolio
 * Handles theme toggle, typewriter effect, mobile menu, scroll reveal,
 * command palette, and progressive visual enhancement.
 */

import '../styles.css';
import '../taste.css';
import '../theme.css';
import '../features.css';

import { initTheme } from './theme.js';
import { initMobileMenu } from './menu.js';
import { initScrollNavigation, initScrollProgress, initScrollReveal } from './scroll-reveal.js';
import { initTypewriter } from './typewriter.js';
import { initThreeScenes } from './three-scene.js';
import { createPortfolioRetriever } from './rag-search.js';
import { readRecentSearches, rememberSearch } from './recent-searches.js';
import { initBackToTop, initImageSkeletons, initProjectFilters } from './portfolio-features.js';

// Command Palette
const commandItems = [
  { title: 'Home', description: 'Return to the top of the homepage', url: 'index.html' },
  {
    title: 'Expertise',
    description: 'Frontend, backend, data, and practical AI capabilities',
    url: '#expertise-heading',
  },
  {
    title: 'Selected Work',
    description: 'Open the three featured project case studies',
    url: '#work-heading',
  },
  {
    title: 'Core Stack',
    description: 'See the tools used to ship end-to-end web products',
    url: '#stack-heading',
  },
  {
    title: 'Engineering Focus',
    description: 'See the current architecture, backend, and AI focus areas',
    url: '#current-heading',
  },
  {
    title: 'Start a Project',
    description: 'Jump to the next-step collaboration call to action',
    url: '#articles-heading',
  },
  { title: 'Projects', description: 'Browse the full project archive', url: 'project.html' },
  { title: 'Security Radar', description: 'Track vulnerability advisories and exploited CVEs', url: '/security/' },
  { title: 'Resume', description: 'View experience, skills, and credentials', url: 'resume.html' },
  {
    title: 'Public Service Portfolio',
    description: 'Bangladesh public-sector technology, cybersecurity research, and responsible AI',
    url: 'public-service.html',
  },
  {
    title: 'Resume PDF',
    description: 'Open the one-page ATS-friendly resume',
    url: 'mohammad-mansib-newaz-resume.pdf',
  },
  {
    title: 'Contact',
    description: 'Start a collaboration or hiring conversation',
    url: 'contact.html',
  },
  {
    title: 'Deploying ML Models with FastAPI',
    description: 'Article · AI/ML · 15 min read',
    url: '/blog/posts/fastapi-ml-deployment.html',
  },
  {
    title: 'Building Secure FastAPI Applications',
    description: 'Article · Backend security · 12 min read',
    url: '/blog/posts/secure-fastapi.html',
  },
  {
    title: 'Full-Stack AI Integration',
    description: 'Article · Web product with an AI feature',
    url: '/blog/posts/full-stack-ai.html',
  },
];

function initCommandPalette() {
  const palette = document.getElementById('commandPalette');
  const input = document.getElementById('commandSearch');
  const results = document.getElementById('commandResults');
  const title = palette?.querySelector('.command-title');
  const hint = palette?.querySelector('.command-hint');
  const openers = document.querySelectorAll('[data-command-open]');
  const closers = document.querySelectorAll('[data-command-close]');
  if (!palette || !input || !results) {
    return;
  }

  // Keep live search status separate so updates never erase the keyboard hints.
  let status = hint?.querySelector('[data-command-status]');
  if (hint && !status) {
    status = document.createElement('span');
    status.dataset.commandStatus = '';
    const shortcuts = document.createElement('span');
    shortcuts.className = 'command-shortcuts';
    [['Ctrl+K / ⌘K', 'Open'], ['↑↓', 'Navigate'], ['Enter', 'Select'], ['Esc', 'Close']]
      .forEach(([label, description]) => {
        const key = document.createElement('kbd');
        key.textContent = label;
        key.title = description;
        shortcuts.appendChild(key);
      });
    hint.replaceChildren(status, shortcuts);
  }

  const portfolioRetriever = createPortfolioRetriever();
  let filteredItems = commandItems.map((item) => ({ ...item, kind: 'navigation' }));
  let activeIndex = 0;
  let currentQuery = '';

  results.setAttribute('aria-live', 'polite');

  const navigateToCommand = (item) => {
    if (item.kind === 'recent') {
      input.value = item.title;
      filter();
      input.focus();
      return;
    }
    rememberSearch(currentQuery);
    close();
    window.location.href = item.url;
  };

  const updateStatusText = () => {
    if (!currentQuery) {
      if (title) {
        title.textContent = 'Navigate';
      }
      if (status) {
        status.textContent = 'Search the portfolio or use arrow keys and Enter.';
      }
      return;
    }

    if (title) {
      title.textContent = 'Portfolio retrieval';
    }

    if (portfolioRetriever.status === 'loading') {
      if (status) {
        status.textContent = 'Loading the portfolio knowledge index…';
      }
    } else if (portfolioRetriever.status === 'error') {
      if (status) {
        status.textContent = 'Knowledge search is unavailable; navigation search still works.';
      }
    } else if (status) {
      status.textContent = `${filteredItems.length} relevant result${filteredItems.length === 1 ? '' : 's'} found.`;
    }
  };

  const render = () => {
    results.replaceChildren();
    updateStatusText();

    if (!filteredItems.length) {
      const empty = document.createElement('p');
      empty.className = 'command-item';
      empty.textContent = 'No supported portfolio evidence matched this search.';
      results.appendChild(empty);
      return;
    }

    filteredItems.forEach((item, index) => {
      const button = document.createElement('button');
      const itemTitle = document.createElement('strong');
      const itemDescription = document.createElement('span');

      button.type = 'button';
      button.className = `command-item${index === activeIndex ? ' active' : ''}`;
      button.setAttribute('role', 'option');
      button.setAttribute('aria-selected', String(index === activeIndex));
      button.dataset.resultType = item.kind;

      itemTitle.textContent = item.title;
      itemDescription.textContent =
        item.kind === 'knowledge'
          ? `${item.sourceLabel} · ${item.confidence} · ${item.description}`
          : item.description;

      button.append(itemTitle, itemDescription);
      button.addEventListener('click', () => navigateToCommand(item));
      results.appendChild(button);
    });
  };

  const filter = () => {
    currentQuery = input.value.trim();
    const normalizedQuery = currentQuery.toLowerCase();

    if (!currentQuery) {
      filteredItems = [
        ...readRecentSearches().map((query) => ({
          title: query, description: 'Recent search · Search again', kind: 'recent',
        })),
        ...commandItems.map((item) => ({ ...item, kind: 'navigation' })),
      ];
      activeIndex = 0;
      render();
      return;
    }

    const navigationResults = commandItems
      .filter((item) => `${item.title} ${item.description}`.toLowerCase().includes(normalizedQuery))
      .map((item) => ({ ...item, kind: 'navigation' }));

    const knowledgeResults =
      portfolioRetriever.status === 'ready'
        ? portfolioRetriever.search(currentQuery).map((item) => ({
          ...item,
          kind: 'knowledge',
        }))
        : [];

    const knowledgeUrls = new Set(knowledgeResults.map((item) => item.url));
    filteredItems = [
      ...knowledgeResults,
      ...navigationResults.filter((item) => !knowledgeUrls.has(item.url)),
    ];

    activeIndex = 0;
    render();
  };

  function open() {
    palette.classList.add('open');
    palette.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    input.value = '';
    currentQuery = '';
    filter();
    requestAnimationFrame(() => input.focus());
  }

  function close() {
    palette.classList.remove('open');
    palette.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  openers.forEach((opener) => opener.addEventListener('click', open));
  closers.forEach((closer) => closer.addEventListener('click', close));
  input.addEventListener('input', filter);

  portfolioRetriever.ready
    .then(() => {
      if (currentQuery) {
        filter();
      }
    })
    .catch((error) => {
      console.warn('Portfolio retrieval index could not be loaded:', error);
      if (currentQuery) {
        render();
      }
    });

  document.addEventListener('keydown', (event) => {
    const isShortcut = (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k';
    if (isShortcut) {
      event.preventDefault();
      open();
      return;
    }

    if (!palette.classList.contains('open')) {
      return;
    }

    if (event.key === 'Escape') {
      event.preventDefault();
      close();
      return;
    }

    if (event.key === 'ArrowDown' && filteredItems.length) {
      event.preventDefault();
      activeIndex = Math.min(activeIndex + 1, filteredItems.length - 1);
      render();
      return;
    }

    if (event.key === 'ArrowUp' && filteredItems.length) {
      event.preventDefault();
      activeIndex = Math.max(activeIndex - 1, 0);
      render();
      return;
    }

    if (event.key === 'Enter' && filteredItems[activeIndex]) {
      event.preventDefault();
      navigateToCommand(filteredItems[activeIndex]);
    }
  });

  filter();
}

function shouldEnableThreeScenes() {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const compactViewport = window.matchMedia('(max-width: 620px)').matches;
  return !prefersReducedMotion && !compactViewport;
}

/**
 * Initialize all portfolio features
 */
function initPortfolio() {
  try {
    // Initialize theme
    initTheme();

    // Initialize mobile menu
    initMobileMenu();

    // Initialize scroll reveal animations
    initScrollReveal();
    initScrollProgress();
    initScrollNavigation();

    // Initialize command palette and portfolio retrieval
    initCommandPalette();
    if (/\/project\.html$/.test(window.location.pathname) || document.querySelector('[data-project-filters]')) {
      initProjectFilters();
    }
    initBackToTop();
    initImageSkeletons();

    // Treat Three.js as progressive enhancement, not required content.
    if (shouldEnableThreeScenes()) {
      initThreeScenes();
    }
  } catch (error) {
    console.error('Error initializing portfolio:', error);
  }
}

// Initialize on DOM ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initPortfolio);
} else {
  initPortfolio();
}

// Start typewriter after full page load
window.addEventListener('load', () => {
  try {
    const typewriterEl = document.getElementById('typewriter');
    if (!typewriterEl) {
      return;
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      typewriterEl.textContent = 'React · FastAPI · PostgreSQL · Practical AI.';
      return;
    }

    const typeWriter = initTypewriter(
      typewriterEl,
      window.typewriterPhrases || [
        'Building Complete Web Products.',
        'React · JavaScript · Responsive UI.',
        'FastAPI · PostgreSQL · Secure APIs.',
        'Practical AI Integration.',
      ],
    );

    if (typeWriter) {
      setTimeout(typeWriter, 500);
    }
  } catch (error) {
    console.error('Error starting typewriter:', error);
  }
});

// Export for testing
export { initPortfolio, initCommandPalette, shouldEnableThreeScenes };
