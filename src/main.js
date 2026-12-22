import { initTheme, bindToggleButton } from './theme-toggle.js';
import { initLightbox } from './lightbox.js';
import { initClips } from './clips.js';
initTheme();
function bindTheme() {
  bindToggleButton(document.getElementById('themeToggle'));
}
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bindTheme);
} else {
  bindTheme();
}

initMobileNav()
initLightbox()
initClips()

// On an iPhone held sideways, Safari widens the page just after loading it, without a resize event.
// Everything below moves, so if a link led to a place on the page, go there again.
if (location.hash) {
  const page = document.documentElement
  const width = page.clientWidth
  const widened = new ResizeObserver(() => {
    if (page.clientWidth === width) return
    widened.disconnect()
    document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' })
  })
  widened.observe(page)
  setTimeout(() => widened.disconnect(), 3000)
}

function initMobileNav() {
  const toggle = document.getElementById('mobile-menu-toggle')
  const menu = document.getElementById('nav-menu')

  if (!toggle || !menu) return

  const setOpen = (open) => {
    toggle.classList.toggle('active', open)
    menu.classList.toggle('active', open)
    toggle.setAttribute('aria-expanded', String(open))
  }

  toggle.addEventListener('click', () => setOpen(!menu.classList.contains('active')))
  menu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => setOpen(false))
  })
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !menu.classList.contains('active')) return
    setOpen(false)
    toggle.focus()
  })
}
