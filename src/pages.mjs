import { discs, imageUrl } from './catalogue.mjs';

/** @param {string} title @param {string} content */
function layout(title, content) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="theme-color" content="#f5f3ec">
  <meta name="description" content="Browse and flip the DVDs in the Fieldlight gallery.">
  <title>${title} — Fieldlight</title>
  <link rel="icon" href="/favicon.png">
  <link rel="stylesheet" href="/assets/styles.css">
  <script type="module" src="/assets/app.mjs"></script>
</head>
<body>
  <a class="skip" href="#main">Skip to gallery</a>
  <header class="masthead">
    <a class="brand" href="/"><i aria-hidden="true"></i>Fieldlight</a>
    <button type="button" class="replay" data-replay hidden>Replay intro <span aria-hidden="true">↺</span></button>
  </header>
  ${content}
</body>
</html>`;
}

export function gallery() {
  const previews = [-2, -1, 0, 1, 2].map(offset => {
    const disc = discs[(offset + discs.length) % discs.length];
    return `<div class="flat-disc" data-offset="${offset}" style="--stock:${disc.color};--label-ink:${disc.labelInk}"><img src="${imageUrl(disc)}" alt="" draggable="false"><b>${disc.title}</b></div>`;
  }).join('');
  const index = discs.map((disc, i) => `<li><button type="button" data-pick="${i}"><img src="${imageUrl(disc)}" alt="" loading="lazy"><span>${disc.title}</span></button></li>`).join('');
  return layout('DVD gallery', `<main id="main" class="gallery" data-gallery>
  <div class="headline">
    <h1>DVD Gallery</h1>
    <p class="disc-number">DVD <b data-current>01</b> / ${discs.length} <span class="face" data-face>Front</span></p>
  </div>
  <div class="opening" aria-hidden="true"><span></span><p>Opening the gallery</p></div>
  <section class="stage" data-stage aria-label="3D DVD carousel">
    <div class="stage-view" data-stage-area role="group" aria-keyshortcuts="ArrowLeft ArrowRight Home End Enter Space" tabindex="0" aria-label="Browse with the arrow keys. Press Enter or Space to flip the selected DVD.">
      <canvas aria-hidden="true"></canvas>
      <span class="disc-cue" data-disc-cue aria-hidden="true" hidden></span>
      <div class="flat-row" aria-hidden="true">${previews}</div>
    </div>
  </section>
  <div class="gallery-foot">
    <button type="button" class="gallery-index" data-index hidden>All DVDs <span aria-hidden="true">↗</span></button>
    <div class="gallery-arrows" hidden data-arrows><button type="button" data-prev aria-label="Previous DVD">←</button><button type="button" data-next aria-label="Next DVD">→</button></div>
    <div class="gallery-actions">
      <button type="button" data-cycle aria-pressed="false" hidden>Auto browse</button>
      <button type="button" data-flip aria-pressed="false" hidden>Flip disc</button>
    </div>
  </div>
  <dialog class="disc-index" data-index-dialog aria-labelledby="index-title">
    <div class="index-heading"><h2 id="index-title">All DVDs</h2><button type="button" data-index-close aria-label="Close DVD index">×</button></div>
    <ol>${index}</ol>
  </dialog>
  <p class="sr" role="status" data-status></p>
</main>`);
}

export function missing() {
  return layout('Page not found', '<main id="main" class="missing"><h1>Page not found</h1><p><a href="/">Back to the DVD gallery</a></p></main>');
}
