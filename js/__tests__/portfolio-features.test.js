import { readFileSync } from 'node:fs';
import { initBackToTop, initImageSkeletons, initProjectFilters } from '../portfolio-features.js';
import { readRecentSearches, rememberSearch } from '../recent-searches.js';

const page = (name) => readFileSync(`${name}.html`, 'utf8');

describe('Portfolio enhancements', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    localStorage.clear();
  });

  test('recent searches are unique, newest first, and capped at five', () => {
    ['React', 'FastAPI', 'AI', 'PostgreSQL', 'Docker', 'Python', ' react '].forEach(rememberSearch);
    expect(readRecentSearches()).toEqual(['react', 'Python', 'Docker', 'PostgreSQL', 'AI']);
    rememberSearch('');
    expect(readRecentSearches()).toHaveLength(5);
  });

  test('malformed or unavailable storage does not prevent searching', () => {
    localStorage.setItem('portfolio-recent-searches', 'not json');
    expect(readRecentSearches()).toEqual([]);
    localStorage.setItem(
      'portfolio-recent-searches',
      JSON.stringify([null, 4, 'React', 'react', '']),
    );
    expect(readRecentSearches()).toEqual(['React']);
    const blocked = jest.spyOn(window.Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Storage blocked');
    });
    expect(() => rememberSearch('FastAPI')).not.toThrow();
    blocked.mockRestore();
  });

  test('filters match entire tech tags and All restores cards in place', () => {
    document.body.innerHTML = `<main><div class="project-grid">
      <article data-tech="React AI">First</article>
      <article data-tech="FastAPI,PostgreSQL">Second</article>
      <article data-tech="Preact">Third</article>
    </div></main>`;
    const original = document.querySelector('.project-grid').innerHTML;
    initProjectFilters();
    document.querySelector('[data-project-filter="react"]').click();
    const cards = [...document.querySelectorAll('[data-tech]')];
    expect(cards.map((card) => card.hidden)).toEqual([false, true, true]);
    expect(
      document.querySelector('[data-project-filter="react"]').getAttribute('aria-pressed'),
    ).toBe('true');
    document.querySelector('[data-project-filter="all"]').click();
    expect(cards.every((card) => !card.hidden)).toBe(true);
    expect(document.querySelector('.project-grid').innerHTML).toBe(original);
    initProjectFilters();
    expect(document.querySelectorAll('[data-project-filters]')).toHaveLength(1);
  });

  test('project page wires existing buttons to actual card technologies', () => {
    document.documentElement.innerHTML = page('project');
    expect(document.querySelector('link[href="features.css"]')).not.toBeNull();
    expect(page('project')).toContain("from './js/portfolio-features.js'");
    const cards = [...document.querySelectorAll('.project-card')];
    expect(cards).toHaveLength(4);
    expect(cards.every((card) => card.dataset.tech)).toBe(true);
    initProjectFilters();
    document.querySelector('[data-project-filter="fastapi"]').click();
    expect(
      cards
        .filter((card) => !card.hidden)
        .map((card) => card.querySelector('h3').textContent.trim()),
    ).toEqual(['Customer Relationship Management']);
    document.querySelector('[data-project-filter="postgresql"]').click();
    expect(cards.filter((card) => !card.hidden)).toHaveLength(2);
    document.querySelector('[data-project-filter="all"]').click();
    expect(cards.every((card) => !card.hidden)).toBe(true);
  });

  test.each(['index', 'project'])(
    '%s has back-to-top markup and skeletons for every lazy image',
    (name) => {
      document.documentElement.innerHTML = page(name);
      const button = document.getElementById('backToTop');
      expect(button.getAttribute('aria-label')).toBe('Back to top');
      expect(button.hidden).toBe(true);
      const images = [...document.querySelectorAll('img[loading="lazy"]')];
      expect(images.length).toBeGreaterThan(0);
      expect(images.every((image) => image.parentElement.classList.contains('skeleton'))).toBe(
        true,
      );
    },
  );

  test('back-to-top only appears past the hero and respects reduced motion', () => {
    document.body.innerHTML = '<section id="hero"></section>';
    const rect = jest.spyOn(document.querySelector('#hero'), 'getBoundingClientRect');
    rect.mockReturnValue({ bottom: 100 });
    const raf = jest
      .spyOn(window, 'requestAnimationFrame')
      .mockImplementation((callback) => callback());
    window.scrollTo = jest.fn();
    window.matchMedia = jest.fn(() => ({ matches: false }));
    initBackToTop();
    const button = document.getElementById('backToTop');
    expect(button.hidden).toBe(true);
    rect.mockReturnValue({ bottom: -1 });
    window.dispatchEvent(new window.Event('scroll'));
    expect(button.hidden).toBe(false);
    button.click();
    expect(window.scrollTo).toHaveBeenLastCalledWith({ top: 0, behavior: 'smooth' });
    window.matchMedia.mockReturnValue({ matches: true });
    button.click();
    expect(window.scrollTo).toHaveBeenLastCalledWith({ top: 0, behavior: 'instant' });
    rect.mockReturnValue({ bottom: 100 });
    window.dispatchEvent(new window.Event('scroll'));
    expect(button.hidden).toBe(true);
    raf.mockRestore();
  });

  test('skeletons clear after load, cached completion, or error', () => {
    document.body.innerHTML = '<div><img loading="lazy" src="test.png"></div>';
    const image = document.querySelector('img');
    Object.defineProperty(image, 'complete', { configurable: true, value: false });
    initImageSkeletons();
    expect(image.parentElement.classList.contains('skeleton')).toBe(true);
    image.dispatchEvent(new window.Event('load'));
    expect(image.parentElement.classList.contains('skeleton')).toBe(false);
    initImageSkeletons();
    image.dispatchEvent(new window.Event('error'));
    expect(image.parentElement.classList.contains('skeleton')).toBe(false);
    Object.defineProperty(image, 'complete', { value: true });
    image.parentElement.classList.add('skeleton');
    initImageSkeletons();
    expect(image.parentElement.classList.contains('skeleton')).toBe(false);
  });
});
