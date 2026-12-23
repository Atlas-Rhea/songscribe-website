const screenSelector = 'img.phone-frame__screen, img.guide-panel';
let dialog, image, opener;

// Built on first open: main.css loads async, so markup created at page load
// could show unstyled until its styles arrive.
function ensureDialog() {
  if (dialog) return;
  dialog = document.createElement('dialog');
  dialog.className = 'lightbox';
  dialog.setAttribute('aria-label', 'Enlarged screenshot');
  dialog.innerHTML =
    '<button type="button" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button><img alt="">';
  image = dialog.querySelector('img');
  dialog.addEventListener('click', (e) => {
    dialog.close();
    // Safari shows the keyboard ring when focus returns, even after a tap, and only a
    // fresh focus can hide it. A keyboard click has detail 0 and keeps its ring.
    if (!e.detail) return;
    opener.blur();
    opener.focus({ preventScroll: true, focusVisible: false });
  });
  document.body.append(dialog);
}

function visibleScreen(frame) {
  return [...frame.querySelectorAll(screenSelector)].find(
    (img) => getComputedStyle(img).display !== 'none'
  );
}

function largestSource(img) {
  const srcset = img.getAttribute('srcset');
  if (!srcset) return img.src;
  return srcset.split(',').map((s) => s.trim()).pop().split(/\s+/)[0];
}

function open(frame) {
  const screen = visibleScreen(frame);
  if (!screen) return;
  ensureDialog();
  opener = frame;
  image.src = largestSource(screen);
  image.alt = screen.alt;
  dialog.showModal();
}

export function initLightbox() {
  for (const frame of document.querySelectorAll('.phone-frame, .guide-enlarge')) {
    const screen = frame.querySelector(screenSelector);
    if (!screen) continue;
    frame.addEventListener('click', () => open(frame));
    if (frame.tagName === 'BUTTON') continue;
    frame.tabIndex = 0;
    frame.setAttribute('role', 'button');
    if (screen.alt && !frame.hasAttribute('aria-label')) {
      frame.setAttribute('aria-label', `Enlarge screenshot: ${screen.alt}`);
    }
    frame.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      open(frame);
    });
  }
}
