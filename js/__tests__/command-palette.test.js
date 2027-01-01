import { readFileSync } from 'node:fs';

jest.mock('../../styles.css', () => ({}));
jest.mock('../../taste.css', () => ({}));
jest.mock('../../theme.css', () => ({}));
jest.mock('../../features.css', () => ({}));
jest.mock('../three-scene.js', () => ({ initThreeScenes: jest.fn() }));
jest.mock('../theme.js', () => ({ initTheme: jest.fn() }));
jest.mock('../menu.js', () => ({ initMobileMenu: jest.fn() }));
jest.mock('../scroll-reveal.js', () => ({
  initScrollReveal: jest.fn(),
  initScrollProgress: jest.fn(),
  initScrollNavigation: jest.fn(),
}));
jest.mock('../rag-search.js', () => ({
  createPortfolioRetriever: () => ({
    status: 'ready',
    search: () => [],
    ready: Promise.resolve([]),
  }),
}));

test('palette retains HTML keyboard hints and lets keyboard users repeat recent searches', async () => {
  localStorage.clear();
  window.matchMedia = jest.fn(() => ({ matches: true }));
  window.requestAnimationFrame = jest.fn((callback) => callback());
  const { initCommandPalette } = await import('../main.js');
  document.documentElement.innerHTML = readFileSync('index.html', 'utf8');
  initCommandPalette();
  const palette = document.getElementById('commandPalette');
  const input = document.getElementById('commandSearch');
  const keys = () => [...palette.querySelectorAll('kbd')].map((key) => key.textContent);
  document.querySelector('[data-command-open]').click();
  expect(keys()).toEqual(['Ctrl+K', '⌘K', '↑↓', 'Enter', 'Esc']);
  input.value = 'Expertise';
  input.dispatchEvent(new window.Event('input'));
  document.querySelector('.command-item').click();
  expect(palette.classList.contains('open')).toBe(false);
  document.querySelector('[data-command-open]').click();
  expect(document.querySelector('[data-result-type="recent"] strong').textContent).toBe(
    'Expertise',
  );
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
  expect(input.value).toBe('Expertise');
  expect(palette.classList.contains('open')).toBe(true);
  expect(document.querySelectorAll('[data-result-type="recent"]')).toHaveLength(0);
  expect(keys()).toEqual(['Ctrl+K', '⌘K', '↑↓', 'Enter', 'Esc']);
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  expect(palette.getAttribute('aria-hidden')).toBe('true');
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', metaKey: true, bubbles: true }));
  expect(palette.classList.contains('open')).toBe(true);
  document.querySelector('[data-command-close]').click();
});
