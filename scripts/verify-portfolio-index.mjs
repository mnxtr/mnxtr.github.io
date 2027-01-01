import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { resolve, sep } from 'node:path';

// A successful Vite build is not enough: the retriever fetches this exact public asset.
const dist = resolve('dist');
const source = readFileSync('public/data/portfolio-index.json', 'utf8');
const deployed = readFileSync(resolve(dist, 'data/portfolio-index.json'), 'utf8');
assert.equal(deployed, source, 'The deployed portfolio index must match its source');
const { documents } = JSON.parse(deployed);
assert.ok(Array.isArray(documents) && documents.length > 0, 'Portfolio index must contain documents');
const ids = new Set();
const origin = 'https://portfolio.invalid';
for (const entry of documents) {
  for (const field of ['id', 'title', 'description', 'content', 'sourceType', 'sourceLabel', 'url']) {
    assert.ok(typeof entry[field] === 'string' && entry[field].trim(), `Invalid document field: ${field}`);
  }
  assert.ok(!ids.has(entry.id), `Duplicate document ID: ${entry.id}`);
  ids.add(entry.id);
  assert.ok(Array.isArray(entry.tags) && entry.tags.every((tag) => typeof tag === 'string'), `Invalid tags: ${entry.id}`);
  const target = new URL(entry.url, `${origin}/`);
  assert.equal(target.origin, origin, `Non-local portfolio link: ${entry.id}`);
  const page = resolve(dist, `.${target.pathname}`);
  assert.ok(page.startsWith(`${dist}${sep}`) && statSync(page).isFile(), `Missing result page: ${entry.url}`);
}
console.log(`Portfolio search asset verified: ${documents.length} documents and local result pages.`);
