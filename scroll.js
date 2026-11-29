const journey = document.querySelector('.journey')
const backdrop = document.querySelector('.journey-film')
const film = document.querySelector('#film')
const header = document.querySelector('.site-header')
const scenes = [...document.querySelectorAll('.scene')]
const themes = [...document.querySelectorAll('[data-theme]')]
const layers = [...document.querySelectorAll('[data-parallax]')].map(element => ({
  element,
  amount: Number(element.dataset.parallax),
  scene: element.closest('.scene'),
  photo: element.querySelector('[data-photo]'),
  offset: 0
}))
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
const frameDuration = 1 / 48
let animationFrame = null
let previousTime = null
let filmProgress = null
let filmTarget = 0

function clamp(value, min = 0, max = 1) {
  return Math.min(max, Math.max(min, value))
}

function smoothstep(value) {
  const t = clamp(value)
  return t * t * (3 - 2 * t)
}

function seekFilm() {
  if (reducedMotion.matches || film.error || film.seeking || !Number.isFinite(film.duration)) return
  if (Math.abs(film.currentTime - filmTarget) >= frameDuration / 2) {
    film.currentTime = filmTarget
  }
}

function render(time) {
  const delta = previousTime === null ? 16 : clamp(time - previousTime, 1, 48)
  previousTime = time
  animationFrame = null
  const height = window.innerHeight
  const themeProbe = header.offsetHeight + 2
  const active = themes.find(section => section.getBoundingClientRect().bottom > themeProbe)
  header.classList.toggle('is-light', active?.dataset.theme === 'light')
  if (reducedMotion.matches) return

  const journeyBounds = journey.getBoundingClientRect()
  const viewport = backdrop.offsetHeight
  const travel = Math.max(1, journeyBounds.height - viewport)
  const scrollProgress = clamp(-journeyBounds.top / travel)
  filmProgress ??= scrollProgress
  const remaining = scrollProgress - filmProgress

  // Follow the scrollbar with a short ease, regardless of direction or refresh rate.
  filmProgress = Math.abs(remaining) < .00065
    ? scrollProgress
    : filmProgress + remaining * (1 - Math.exp(-delta / 78))

  const sceneBounds = new Map(scenes.map(scene => [scene, scene.getBoundingClientRect()]))
  const detail = sceneBounds.get(scenes[1])
  const detailWeight = smoothstep((.8 * viewport - detail.top) / (.66 * viewport))
  backdrop.style.setProperty('--detail', detailWeight.toFixed(3))
  backdrop.style.setProperty('--progress', scrollProgress.toFixed(4))
  backdrop.style.setProperty('--film-y', `${6 - scrollProgress * 12}px`)

  for (const [scene, bounds] of sceneBounds) {
    const entering = smoothstep((viewport * .91 - bounds.top) / (viewport * .33))
    const leaving = smoothstep((bounds.bottom - viewport * .21) / (viewport * .43))
    scene.style.setProperty('--copy-alpha', Math.min(entering, leaving).toFixed(3))
  }

  if (Number.isFinite(film.duration)) {
    const end = Math.max(0, film.duration - frameDuration * 1.5)
    filmTarget = Math.round(filmProgress * end / frameDuration) * frameDuration
    seekFilm()
    if (film.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) film.classList.add('is-ready')
  }

  for (const layer of layers) {
    const { element, scene, amount, photo, offset } = layer
    const rect = element.getBoundingClientRect()
    const center = rect.top - offset + rect.height / 2
    const relative = clamp((center - height / 2) / height, -.7, .7)
    const sceneTravel = scene ? clamp(-sceneBounds.get(scene).top / viewport) : 0
    layer.offset = scene ? -amount * (sceneTravel * .59 + relative * .26) : -amount * relative
    element.style.setProperty('--offset', `${layer.offset.toFixed(2)}px`)
    if (photo) photo.style.setProperty('--photo-offset', `${(relative * 23).toFixed(2)}px`)
  }

  if (filmProgress !== scrollProgress && journeyBounds.bottom > 0) scheduleRender()
  else previousTime = null
}

function scheduleRender() {
  if (animationFrame === null) animationFrame = requestAnimationFrame(render)
}

function updateMotion() {
  document.documentElement.classList.toggle('motion', !reducedMotion.matches)
  filmProgress = null
  if (!reducedMotion.matches && !film.hasAttribute('src')) {
    film.preload = 'auto'
    film.src = film.dataset.src
  }
  scheduleRender()
}

window.addEventListener('scroll', scheduleRender, { passive: true })
window.addEventListener('resize', scheduleRender)
window.addEventListener('pageshow', scheduleRender)
reducedMotion.addEventListener('change', updateMotion)
film.addEventListener('loadeddata', scheduleRender)
film.addEventListener('seeked', seekFilm)
film.addEventListener('error', () => film.classList.remove('is-ready'))
updateMotion()
