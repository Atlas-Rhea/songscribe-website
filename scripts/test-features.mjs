#!/usr/bin/env node
// Self-check for the Features page: everything it names must exist. Run: node scripts/test-features.mjs
// The guide's pictures and headings are regenerated with each app version, which is when this can break.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const exists = (path) => existsSync(new URL(path, root));
const all = (text, pattern) => [...text.matchAll(pattern)].map((match) => match[1]);

const page = read('features/index.html');
const css = read('public/assets/css/features.css');

// #given every picture, clip, poster and painting #then its file is in public/
const files = [
  ...all(page, /(?:src|poster)="(\/assets\/[^"]+)"/g),
  ...all(page, /srcset="([^"]+)"/g).flatMap((set) => set.split(',').map((part) => part.trim().split(' ')[0])),
  ...all(css, /url\((\/assets\/[^)]+)\)/g),
];
assert.ok(files.length > 100);
assert.deepEqual(files.filter((file) => !exists(`public${file}`)), [], 'missing files');

// #given every "How to" link #then the guide has that article and that step
const steps = all(page, /href="\/guide\/([^"]+)"/g);
const broken = steps.filter((step) => {
  const [article, id] = step.split('#');
  const file = `guide/${article}index.html`;
  return !exists(file) || (id && !read(file).includes(`id="${id}"`));
});
assert.deepEqual(broken, [], 'missing guide steps');

// #given the rows #then each has one picture and one guide link, and one row per group starts open
const rows = page.match(/<details[\s\S]*?<\/details>/g);
for (const row of rows) {
  const id = row.match(/id="([^"]+)"/)[1];
  assert.equal(row.match(/class="(?:phone-frame|guide-enlarge)[ "]/g)?.length, 1, `${id}: one picture`);
  assert.equal(row.match(/class="how"/g)?.length, 1, `${id}: one guide link`);
}
const groups = all(page, /<details name="([^"]+)"/g);
const open = all(page, /<details name="([^"]+)" id="[^"]+" open>/g);
assert.deepEqual(open, [...new Set(groups)]);

// All five topic links land on groups. The final invitation leads straight to the first lesson.
const topics = all(page, /href="#([^"]+)"/g).filter((id) => id !== 'main-content');
assert.deepEqual(topics, [...new Set(groups)]);
for (const topic of topics) assert.ok(page.includes(`<section id="${topic}"`));
const close = page.match(/<section class="features-end[\s\S]*?<\/section>/)[0];
assert.match(close, /href="\/guide\/quick-start\/"/);
assert.match(close, /href="https:\/\/apps\.apple\.com\/app\/id6756506993"/);

console.log(`Features page OK: ${rows.length} rows, ${new Set(files).size} files, ${steps.length} guide links`);
