# Share pictures

Both previews are 1200 × 630. The site, guide and download page use `og-songbook-offline.jpg`. The standalone Tuner page uses `og-tuner.jpg`. Keep `og-image.png` and `og-songbook.jpg` available for older links.

## Render the cards

1. Run `npm run dev`. Open [SongScribe](http://localhost:5174/assets/images/og-image-generator.html) and [Tuner](http://localhost:5174/assets/images/og-image-generator.html#tuner) in Chrome.
2. Set the viewport to 1200 × 630 with a device pixel ratio of 2. Wait for the fonts and phone to load. Capture the viewport of each page to `/tmp/card-songbook-2x.png` and `/tmp/card-tuner-2x.png`. The captures should each be 2400 × 1260.
3. From the project root, run the following command.

```sh
node --input-type=module <<'NODE'
import sharp from 'sharp'
for (const [id, name] of [['songbook', 'og-songbook-offline'], ['tuner', 'og-tuner']]) {
  const card = sharp('/tmp/card-' + id + '-2x.png').resize(1200, 630)
  await card.clone().jpeg({quality: 86, mozjpeg: true}).toFile('public/assets/images/' + name + '.jpg')
  if (id === 'songbook') await card.clone().png({palette: true, quality: 90, effort: 10}).toFile('public/assets/images/og-image.png')
}
NODE
```

When the art changes, use a fresh JPEG filename to avoid stale previews. Update the site's Open Graph and Twitter tags, including both guide templates, then run `npm run build:guide`.

The Tuner screen comes from the shared media folder at `app-screenshots/tuner/01-hero-songscribe.png`. The screenshot pipeline encodes it at 1080 px wide, WebP quality 88, with no corner mask.
