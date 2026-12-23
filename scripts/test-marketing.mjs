#!/usr/bin/env node
// Run with node scripts/test-marketing.mjs after generating the guide.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import sharp from 'sharp';

const root = new URL('../', import.meta.url);
const read = (file) => readFileSync(new URL(file, root), 'utf8');
const origin = 'https://songscribe.io';
const home = read('index.html');
const pages = ['index.html', 'about.html', 'features/index.html', 'go/index.html',
  'guide/index.html', 'guide/free-trial-lifetime/index.html'];

// Check the links people follow from the homepage, including deep links into the generated guide.
let links = 0;
for (const [, href] of home.matchAll(/<a\s[^>]*href="([^"]+)"/g)) {
  const { origin: host, pathname, hash } = new URL(href, origin);
  if (host !== origin) {
    if (host === 'https://apps.apple.com') assert.match(pathname, /\/id6756506993$/, href);
    continue;
  }
  const path = pathname.slice(1);
  const file = pathname.endsWith('/') ? path + 'index.html' : path.replace(/\.html$/, '') + '.html';
  assert.ok(existsSync(new URL(file, root)), href);
  if (hash) assert.ok(read(file).includes(`id="${hash.slice(1)}"`), href);
  links++;
}
assert.match(home, /id="features-all"[^>]+href="\/features\/"/, 'preserve existing bookmarks');
assert.match(home, /href="\/guide\/record-a-take\/#import-a-voice-memo"/, 'link directly to the steps');
assert.match(home, /class="hero-cta"[^>]*>\s*<a [^>]*href="https:\/\/apps\.apple\.com\/app\/id6756506993"/);
assert.match(home, /id="pricing"[\s\S]*?US\$\d+\.\d{2}/, 'qualify the Lifetime price');

// The guide summary and captions can reintroduce an unqualified price during a refresh.
for (const file of pages) {
  assert.doesNotMatch(read(file), /(?<![A-Z]{2})\$\d+\.\d{2}/, file);
}

// Social networks should show the correct app even if a picture is renamed.
function preview(file) {
  const html = read(file);
  const og = html.match(/property="og:image" content="([^"]+)"/)?.[1];
  const twitter = html.match(/name="twitter:image" content="([^"]+)"/)?.[1];
  assert.ok(og, file);
  if (file !== 'go/index.html') assert.equal(twitter, og, file);
  const url = new URL(og);
  assert.equal(url.origin, origin);
  return url.pathname;
}

const songbook = preview('index.html');
for (const file of pages) assert.equal(preview(file), songbook, file);
const tuner = preview('tuner/index.html');
assert.notEqual(tuner, songbook, 'Tuner needs its own share picture');
for (const image of [songbook, tuner]) {
  const { width, height } = await sharp(readFileSync(new URL('public' + image, root))).metadata();
  assert.deepEqual([width, height], [1200, 630], image);
}
console.log(`Marketing pages OK: ${links} internal homepage links, pricing, download and share previews`);
