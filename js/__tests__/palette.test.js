import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { cwd } from 'node:process';

const read = (file) => readFileSync(join(cwd(), file), 'utf8');
const css = read('theme.css');

function tokens(selector) {
  const block = css.slice(css.indexOf(`${selector} {`)).split('}')[0];
  return Object.fromEntries(
    [...block.matchAll(/--([\w-]+):\s*(#[\da-f]{6});/gi)].map(([, name, value]) => [name, value]),
  );
}

function luminance(hex) {
  const channels = hex
    .slice(1)
    .match(/../g)
    .map((channel) => {
      const value = parseInt(channel, 16) / 255;
      return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
    });
  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
}

function contrast(first, second) {
  const values = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (values[0] + 0.05) / (values[1] + 0.05);
}

describe('Graphite & Champagne palette', () => {
  test('changes appearance only, not typography, layout, or motion', () => {
    const allowed = new Set([
      'color-scheme',
      'background',
      'background-color',
      'background-image',
      'background-size',
      'color',
      'border-color',
      'box-shadow',
      'text-shadow',
      'opacity',
      'mix-blend-mode',
    ]);
    const properties = [...css.matchAll(/^[ \t]+([\w-]+):[ \t]/gm)].map(([, name]) => name);
    expect(properties.filter((name) => !name.startsWith('--') && !allowed.has(name))).toEqual([]);
  });

  test.each([':root', 'body.light'])('%s reading and accent colors meet WCAG AA', (selector) => {
    const palette = tokens(selector);
    for (const background of ['dark-bg', 'dark-surface', 'dark-elevated']) {
      for (const foreground of [
        'dark-text',
        'dark-text-muted',
        'dark-text-subtle',
        'primary',
        'primary-light',
      ]) {
        expect(contrast(palette[foreground], palette[background])).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  test('button labels contrast against both ends of the champagne gradient', () => {
    for (const color of ['#ead8b7', '#d8bd8a']) {
      expect(contrast('#191713', color)).toBeGreaterThanOrEqual(4.5);
    }
  });

  test('all shared portfolio pages load the theme', () => {
    expect(read('js/main.js')).toContain("import '../theme.css'");
    const pages = [
      'about.html',
      'contact.html',
      'project.html',
      'resume.html',
      'blog/index.html',
      'blog/posts/fastapi-ml-deployment.html',
      'blog/posts/full-stack-ai.html',
      'blog/posts/postgres-optimization.html',
      'blog/posts/secure-fastapi.html',
      'blog/posts/technical-documentation.html',
    ];
    for (const page of pages) {
      expect(read(page)).toMatch(/<link rel="stylesheet" href="\/?theme\.css"\s*\/>/);
    }
  });
});
