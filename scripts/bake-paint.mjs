// Turns the paintings in scripts/paintings into light, see-through layers for the website.
// The paper becomes transparent, so no box shows and the browser has nothing to blend.
// Run it after changing a painting: node scripts/bake-paint.mjs
import { mkdirSync } from 'node:fs';
import sharp from 'sharp';

const SRC = 'scripts/paintings';
const OUT = 'public/assets/decor/paint';
const SIZE = 1080;
const PAPER = 0.96;
const GRAIN = 0.08; // the paper's grain and shadows are never darker than this
const BROWN = [44, 24, 16]; // --ink in decor.css, the dark theme's page
const NIGHT = [12, 26, 29]; // --night in features.css
const DARK_NIGHT = [12, 6, 4]; // --section-bg-dark in decor.css, dark theme

const clamp = (v) => Math.max(0, Math.min(1, v));

// How much pigment lies here, and its own colour with the white paper taken away.
function pigment(rgb) {
  const seen = rgb.map((v) => Math.min(1, v / 255 / PAPER));
  const depth = 1 - Math.min(...seen);
  const alpha = clamp((depth - GRAIN) / (1 - GRAIN));
  // Where the paint has all but gone its colour is only noise, and noise makes heavy files.
  const sure = clamp(alpha * 10);
  return { alpha, own: seen.map((v) => 1 - ((1 - v) / (depth || 1)) * sure) };
}

const onPaper = (rgb) => {
  const { alpha, own } = pigment(rgb);
  return { alpha, colour: own };
};

// Paint for the dark theme is painted on the page's own brown, so its colours are kept exactly as they are
// and only the bare brown around it goes. The flat brown wanders by up to 6 per channel.
const onBrown = (rgb) => {
  const away = Math.max(...rgb.map((v, i) => Math.abs(v - BROWN[i])));
  return { alpha: clamp((away - 6) / 8), colour: rgb.map((v) => v / 255) };
};

const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

async function bake(name, image, look, quality = 34) {
  const { data, info: { width, height } } = await image.removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const rgba = Buffer.alloc(width * height * 4);
  for (let i = 0, o = 0; i < data.length; i += 3, o += 4) {
    const { alpha, colour } = look([data[i], data[i + 1], data[i + 2]], o / 4 / width / height);
    rgba.set([...colour, alpha].map((v) => Math.round(v * 255)), o);
  }
  const { size } = await sharp(rgba, { raw: { width, height, channels: 4 } }).avif({ quality, effort: 4 }).toFile(`${OUT}/${name}.avif`);
  console.log(`${name}.avif ${width}x${height} ${Math.round(size / 1024)} KB`);
}

mkdirSync(OUT, { recursive: true });
for (const name of ['morning', 'afternoon', 'tide', 'dusk']) {
  const painting = (file) => sharp(`${SRC}/${file}.jpg`).resize({ width: SIZE, withoutEnlargement: true });
  await bake(name, painting(name), onPaper);
  await bake(`${name}-dark`, painting(`${name}-dark`), onBrown, 50);
}

// The wash that brings the night in. It settles into the flat night colour before its last row.
const edge = sharp(`${SRC}/nightfall.jpg`).extract({ left: 0, top: 250, width: 4096, height: 640 }).resize(2000);
const settle = (down) => clamp((down - 0.35) / 0.55);
await bake('nightfall', edge.clone(), (rgb, down) => {
  const { alpha, own } = pigment(rgb);
  const settled = settle(down);
  return { alpha: alpha + (1 - alpha) * settled, colour: mix(own, NIGHT.map((v) => v / 255), settled) };
});

// On the brown page the same wash is the last of a sunset, going down into a deeper brown.
const EMBER = [200, 92, 24].map((v) => v / 255);
await bake('nightfall-dark', edge.clone(), (rgb, down) => {
  const { alpha } = pigment(rgb);
  const settled = settle(down);
  return { alpha: alpha + (1 - alpha) * settled, colour: mix(EMBER, DARK_NIGHT.map((v) => v / 255), clamp(Math.max(alpha * 1.45, settled * 1.25))) };
});

// The last group's paint is an older painting, already cut out of its dark paper.
const clear = { r: 0, g: 0, b: 0, alpha: 0 };
const lamp = await sharp('public/assets/decor/washes/blob-cloud-orange-mood-b-dark.a.webp').trim({ background: clear }).toBuffer();
const margin = SIZE / 20;
await sharp(lamp).resize(SIZE - 2 * margin, SIZE - 2 * margin, { fit: 'contain', background: clear })
  .extend({ top: margin, right: margin, bottom: margin, left: margin, background: clear })
  .avif({ quality: 40 }).toFile(`${OUT}/night.avif`);

// The hero's paintings fill their box edge to edge, paper and all, so they only need lighter files.
const WASHES = 'public/assets/decor/washes';
const plate = (theme) => sharp(`${WASHES}/hero-plate-${theme}.raw.png`);
await plate('light').avif({ quality: 40 }).toFile(`${OUT}/hero.avif`);
await plate('dark').avif({ quality: 36 }).toFile(`${OUT}/hero-dark.avif`);

// The teal in the hero's lower left. In the dark it is the top-right quarter of an older, cut-out painting.
await sharp('public/assets/images/decor/wash-teal.webp').resize(900).avif({ quality: 40 }).toFile(`${OUT}/hero-teal.avif`);
await sharp(`${WASHES}/blob-cloud-teal-mood-a-dark.a.webp`).extract({ left: 1024, top: 0, width: 1024, height: 1024 })
  .avif({ quality: 45 }).toFile(`${OUT}/hero-teal-dark.avif`);
