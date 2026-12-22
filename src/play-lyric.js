// The big lyric on the homepage. Radio buttons and home.css move the chord by themselves;
// this only lights the line's words in time.
const lines = document.querySelectorAll('.play .line')

function play(line) {
  line.classList.remove('is-playing')
  void line.offsetWidth // without this the browser sees no change, and the animations don't start over
  line.classList.add('is-playing')
}

for (const line of lines) line.addEventListener('change', () => play(line))

// The first line plays once as it comes into view, to show that the words do something.
const inView = new IntersectionObserver(([entry]) => {
  if (!entry.isIntersecting) return
  inView.disconnect()
  play(lines[0])
}, { threshold: 0.8 })
inView.observe(lines[0])
