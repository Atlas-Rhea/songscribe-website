import { initTheme, bindToggleButton } from './theme-toggle.js';
import { initLightbox } from './lightbox.js';
import { initClips } from './clips.js';
import { initSetlistDrum } from './setlist-drum.js';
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
initFeaturesAccordion()
initLightbox()
initClips()
initSetlistDrum()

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

function initFeaturesAccordion() {
  const items = document.querySelectorAll('.features-all-item')
  if (!items.length) return

  items.forEach(item => {
    const trigger = item.querySelector('.features-all-item__trigger')
    const body = item.querySelector('.features-all-item__body')
    if (!trigger || !body) return

    trigger.addEventListener('click', () => {
      const isOpen = item.classList.contains('is-open')
      if (isOpen) {
        item.classList.remove('is-open')
        trigger.setAttribute('aria-expanded', 'false')
        body.style.maxHeight = '0'
      } else {
        item.classList.add('is-open')
        trigger.setAttribute('aria-expanded', 'true')
        body.style.maxHeight = body.scrollHeight + 'px'
      }
    })
  })

  // Keep open panels correctly sized when the window resizes (e.g. mobile
  // rotation or viewport narrowing re-wraps the long body copy).
  let resizeTimer
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer)
    resizeTimer = setTimeout(() => {
      items.forEach(item => {
        if (!item.classList.contains('is-open')) return
        const body = item.querySelector('.features-all-item__body')
        if (body) body.style.maxHeight = body.scrollHeight + 'px'
      })
    }, 120)
  })
}
